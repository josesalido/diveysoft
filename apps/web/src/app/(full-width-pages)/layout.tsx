"use client";

import { ToastProvider } from "@/components/ui/toast/ToastProvider";

export default function FullWidthPageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ToastProvider>{children}</ToastProvider>;
}
