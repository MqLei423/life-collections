import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function requireUserId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");
  return session.user.id;
}

// Throws unless the given collection belongs to the current user.
export async function requireOwnedCollection(
  collectionId: string
): Promise<string> {
  const userId = await requireUserId();
  const owned = await prisma.collection.findFirst({
    where: { id: collectionId, userId },
    select: { id: true },
  });
  if (!owned) throw new Error("Not found or not authorized");
  return userId;
}