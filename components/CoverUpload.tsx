"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getCoverUploadUrl,
  setCoverImage,
  removeCoverImage,
} from "@/app/actions/upload";
import { gradientFor } from "@/lib/gradient";

const OPTIMIZATION_WAIT_MS = 3000;

export default function CoverUpload({
  collectionId,
  collectionName,
  coverImageUrl,
}: {
  collectionId: string;
  collectionName: string;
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
      // Ask server for a presigned URL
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

      // Upload the file straight to S3 (not through server)
      const put = await fetch(uploadUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });
      if (!put.ok) {
        setError("Upload failed. Please try again.");
        return;
      }

      // wait for lambda to generate optimized image, if not broken image icon will be displayed
      await new Promise((resolve) => setTimeout(resolve, OPTIMIZATION_WAIT_MS));

      // Save the public URL on the collection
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
    <div className="flex items-center gap-4">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />

      {/* Preview — mirrors how the cover renders on the collections page */}
      {coverImageUrl ? (
        <div
          className="w-16 h-16 rounded-xl overflow-hidden shrink-0"
          style={{ border: "1px solid var(--border)" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={coverImageUrl}
            alt={collectionName}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div
          className={`w-16 h-16 rounded-xl bg-gradient-to-br ${gradientFor(
            collectionName
          )} flex items-center justify-center shrink-0`}
        >
          <span className="text-xl text-white font-bold drop-shadow">
            {collectionName.charAt(0).toUpperCase()}
          </span>
        </div>
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="btn-ghost disabled:opacity-50"
        >
          {busy ? "Uploading…" : coverImageUrl ? "Change cover" : "Upload cover"}
        </button>
        {coverImageUrl && !busy && (
          <button
            onClick={handleRemove}
            className="text-sm cursor-pointer text-red-500 hover:text-red-700 transition-colors"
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
    </div>
  );
}
