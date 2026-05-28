"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import {
  CategorySlug,
  isCategorySlug,
  validateItemId,
} from "@/lib/categories";
import { createMinifig, deleteMinifig } from "@/lib/minifigs";

export type PostState = { error?: string; success?: boolean };

export async function postMinifig(
  category: CategorySlug,
  _prev: PostState,
  formData: FormData,
): Promise<PostState> {
  const session = await auth();
  if (!session?.user?.email) {
    return { error: "You must be signed in to post." };
  }
  if (!isCategorySlug(category)) {
    return { error: "Unknown category." };
  }

  const rawItemId = String(formData.get("itemId") ?? "");
  const result = validateItemId(category, rawItemId);
  if (!result.ok) {
    return { error: result.error };
  }

  await createMinifig({
    category,
    itemId: result.itemId,
    ownerEmail: session.user.email,
    ownerName: session.user.name ?? null,
  });

  revalidatePath(`/category/${category}`);
  return { success: true };
}

export async function removeMinifig(formData: FormData): Promise<void> {
  const session = await auth();
  if (!session?.user?.email) {
    return;
  }

  const id = String(formData.get("id") ?? "");
  const category = String(formData.get("category") ?? "");
  if (!id) return;

  // deleteMinifig only removes the row if this user owns it.
  await deleteMinifig(id, session.user.email);

  if (isCategorySlug(category)) {
    revalidatePath(`/category/${category}`);
  }
}
