import OtpForm from "@/components/auth/OtpForm";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Divey | Código OTP",
  description: "Validación de acceso por código OTP.",
};

export default function OtpPage() {
  return (
    <Suspense>
      <OtpForm />
    </Suspense>
  );
}
