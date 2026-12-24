/** @jsxImportSource react */
import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SetupBox, StorageBox } from "@/components/admin/Gatehouse";
import { isSetUp, setupKeyMissing, setupNeedsKey } from "@/server/auth";
import { storageStatus } from "@/server/store";

export const metadata: Metadata = { title: "Set up" };

async function In() {
  await connection();
  const { problem } = await storageStatus(); // a missing DATA_KEY too: better now than at the first client
  if (problem) return <StorageBox problem={problem} />;
  if (await isSetUp()) redirect("/admin/login");
  return <SetupBox needsKey={setupNeedsKey()} missing={setupKeyMissing()} />;
}
export default function Page() {
  return <Suspense fallback={<div className="min-h-dvh" />}><In /></Suspense>;
}
