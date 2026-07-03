"use client";

import Button from "@/components/ui/button/Button";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function RegistrationContinue() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";

  return (
    <div className="flex w-full flex-1 flex-col lg:w-1/2">
      <div className="mx-auto mb-5 w-full max-w-md sm:pt-10">
        <Link
          href="/"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          Volver al login
        </Link>
      </div>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <div className="mb-5 sm:mb-8">
          <h1 className="mb-2 text-title-sm font-semibold text-gray-800 dark:text-white/90 sm:text-title-md">
            Email verificado
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            El enlace de registro ha validado {email || "tu email"}. El
            siguiente paso será completar responsable, centro y contraseña.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Esta pantalla queda como punto de entrada real para el enlace que
            enviará la landing por email. De momento mantiene el flujo simulado.
          </p>
          <Button className="mt-5 w-full" size="sm">
            Continuar registro
          </Button>
        </div>
      </div>
    </div>
  );
}
