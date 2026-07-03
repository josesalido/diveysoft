import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Divey | Recuperar contraseña",
  description: "Recuperación de contraseña de Divey.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
