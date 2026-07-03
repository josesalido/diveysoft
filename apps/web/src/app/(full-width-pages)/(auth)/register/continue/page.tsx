import RegistrationContinue from "@/components/auth/RegistrationContinue";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Divey | Continuar registro",
  description: "Continuación del registro privado en Divey.",
};

export default function RegisterContinuePage() {
  return (
    <Suspense>
      <RegistrationContinue />
    </Suspense>
  );
}
