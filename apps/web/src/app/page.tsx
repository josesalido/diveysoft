import AuthShell from "@/components/auth/AuthShell";
import SignInForm from "@/components/auth/SignInForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Divey | Acceso",
  description: "Acceso privado a Divey para centros de buceo.",
};

export default function Home() {
  return (
    <AuthShell>
      <SignInForm />
    </AuthShell>
  );
}
