import SignInForm from "@/components/auth/SignInForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Divey | Acceso",
  description: "Acceso privado a Divey para centros de buceo.",
};

export default function SignIn() {
  return <SignInForm />;
}
