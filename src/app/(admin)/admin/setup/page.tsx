/** @jsxImportSource react */
import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SetupBox } from "@/components/admin/Gatehouse";
import { isSetUp, setupKeyMissing, setupNeedsKey } from "@/server/auth";

export const metadata: Metadata = { title: "Set up" };

async function In() {
  await connection();
  if (await isSetUp()) redirect("/admin/login");
  return <SetupBox needsKey={setupNeedsKey()} missing={setupKeyMissing()} />;
}
export default function Page() {
  return <Suspense fallback={<div className="min-h-dvh" />}><In /></Suspense>;
}
