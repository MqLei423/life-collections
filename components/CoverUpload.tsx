"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getCoverUploadUrl,
  setCoverImage,
  removeCoverImage,
} from "@/app/actions/upload";

export default function CoverUpload({
  collectionId,
  coverImageUrl,
}: {
  collectionId: string;
  coverImageUrl: string | null;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be under 5MB");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setError("");
    setBusy(true);
    try {
      // 1) Ask our server for a presigned URL
      const res = await getCoverUploadUrl({
        collectionId,
        contentType: file.type,
      });
      if ("error" in res && res.error) {
        setError(res.error);
        return;
      }
      const { uploadUrl, publicUrl } = res as {
        uploadUrl: string;
        publicUrl: string;
      };

      // 2) Upload the file straight to S3 (not through our server)
      const put = await fetch(uploadUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });
      if (!put.ok) {
        setError("Upload failed. Please try again.");
        return;
      }

      // 3) Save the public URL on the collection
      await setCoverImage({ collectionId, url: publicUrl });
      router.refresh();
    } catch {
      setError("Something went wrong during upload.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleRemove() {
    setBusy(true);
    await removeCoverImage({ collectionId });
    router.refresh();
    setBusy(false);
  }

  return (
    <div className="flex items-center gap-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />
      <button
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className="text-sm rounded-lg px-4 py-2 cursor-pointer disabled:opacity-50 transition-colors"
        style={{ border: "1px solid var(--border)" }}
      >
        {busy ? "Uploading…" : coverImageUrl ? "Change cover" : "Upload cover"}
      </button>
      {coverImageUrl && !busy && (
        <button
          onClick={handleRemove}
          className="text-sm cursor-pointer text-gray-400 hover:text-red-600 transition-colors"
        >
          Remove
        </button>
      )}
      {error && (
        <span className="text-xs" style={{ color: "#dc2626" }}>
          {error}
        </span>
      )}
    </div>
  );
}