/** @jsxImportSource react */
import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginBox, StorageBox } from "@/components/admin/Gatehouse";
import { getMe, isSetUp } from "@/server/auth";
import { storageProblem } from "@/server/store";

export const metadata: Metadata = { title: "Sign in" };

async function In() {
  await connection();
  const problem = await storageProblem();
  if (problem) return <StorageBox problem={problem} />;
  if (!(await isSetUp())) redirect("/admin/setup");
  if (await getMe()) redirect("/admin");
  return <LoginBox />;
}
export default function Page() {
  return <Suspense fallback={<div className="min-h-dvh" />}><In /></Suspense>;
}
