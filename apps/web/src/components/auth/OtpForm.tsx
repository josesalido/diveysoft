"use client";

import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";

export default function OtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const expectedCode = searchParams.get("code") ?? "482913";
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const maskedEmail = useMemo(() => {
    if (!email.includes("@")) return "tu email";
    const [name, domain] = email.split("@");
    return `${name.slice(0, 2)}***@${domain}`;
  }, [email]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (code.trim() !== expectedCode) {
      setError("El código no coincide con el código simulado.");
      return;
    }

    sessionStorage.setItem("divey-auth-email", email);
    sessionStorage.setItem("divey-auth-method", "otp-dev");
    router.push("/dashboard");
  };

  return (
    <section className="divey-login-left">
      <div className="flex w-full max-w-md flex-col items-center">
        <Link
          href="/"
          className="mb-10 inline-flex items-center text-sm font-bold text-[#3F98A8] transition-colors hover:text-[#2F7F89]"
        >
          Volver al login
        </Link>

        <div className="fixed right-6 top-6 z-99999 max-w-sm rounded-xl border border-brand-200 bg-brand-50 p-4 shadow-theme-lg dark:border-brand-500/30 dark:bg-brand-500/10">
          <p className="text-sm font-medium text-brand-700 dark:text-brand-300">
            Código OTP simulado
          </p>
          <p className="mt-1 text-2xl font-semibold tracking-normal text-brand-900 dark:text-white">
            {expectedCode}
          </p>
        </div>

        <div className="mb-8 text-center">
          <h1 className="mb-3 text-title-sm font-extrabold text-[#254D56] sm:text-title-md">
            Código de acceso
          </h1>
          <p className="text-sm font-semibold leading-6 text-[#426D74]">
            Introduce el código que hemos simulado para {maskedEmail}.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="w-full">
          <div className="space-y-6">
            <div>
              <Label>
                Código OTP <span className="text-error-500">*</span>
              </Label>
              <Input
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="Introduce el código"
                inputMode="numeric"
                error={Boolean(error)}
                hint={error}
              />
            </div>
            <Button className="w-full" size="sm" type="submit">
              Validar y entrar
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
