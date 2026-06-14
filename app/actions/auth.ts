"use server";

import { signIn, signOut } from "@/auth";

export async function loginWithGoogle() {
  await signIn("google", { redirectTo: "/collections" });
}

export async function loginWithGitHub() {
  await signIn("github", { redirectTo: "/collections" });
}

export async function logout() {
  await signOut({ redirectTo: "/login" });
}