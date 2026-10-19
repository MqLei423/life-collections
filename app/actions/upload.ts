"use server";

import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";
import { s3, S3_BUCKET } from "@/lib/s3";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireOwnedCollection } from "@/lib/owner";
import { getT } from "@/lib/i18n/server";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

// 1) Hand out a presigned URL the browser can PUT to
export async function getCoverUploadUrl(input: {
  collectionId: string;
  contentType: string;
}) {
  await requireOwnedCollection(input.collectionId);

  if (!ALLOWED.includes(input.contentType)) {
    return { error: (await getT())("errors.imageType") };
  }

  // const key = `covers/${input.collectionId}/${randomUUID()}.${EXT[input.contentType]}`;
  const id = randomUUID();
  const ext = EXT[input.contentType];
  const uploadKey = `uploads/${input.collectionId}/${id}.${ext}`;
  const optimizedKey = `optimized/${input.collectionId}/${id}.webp`;

  const command = new PutObjectCommand({
    Bucket: S3_BUCKET,
    Key: uploadKey,
    ContentType: input.contentType,
  });

  // Valid for 60s — just long enough to start the upload
  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 60 });

  // Point the collection at the optimized version Lambda will produce
  const publicUrl = `https://${S3_BUCKET}.s3.${process.env.S3_REGION}.amazonaws.com/${optimizedKey}`;

  return { uploadUrl, publicUrl };
}

// 2) After the browser finishes uploading, save the public URL
export async function setCoverImage(input: {
  collectionId: string;
  url: string;
}) {
  await requireOwnedCollection(input.collectionId);
  await prisma.collection.update({
    where: { id: input.collectionId },
    data: { coverImageUrl: input.url },
  });
  revalidatePath("/collections");
  revalidatePath(`/collections/${input.collectionId}`);
  return { ok: true };
}

export async function removeCoverImage(input: { collectionId: string }) {
  await requireOwnedCollection(input.collectionId);
  await prisma.collection.update({
    where: { id: input.collectionId },
    data: { coverImageUrl: null },
  });
  revalidatePath("/collections");
  revalidatePath(`/collections/${input.collectionId}`);
  return { ok: true };
}