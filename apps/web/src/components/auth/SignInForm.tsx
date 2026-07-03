"use client";

import Checkbox from "@/components/form/input/Checkbox";
import Label from "@/components/form/Label";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import {
  ArrowRightIcon,
  EnvelopeIcon,
  EyeCloseIcon,
  EyeIcon,
  LockIcon,
  UserIcon,
} from "@/icons";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { FormEvent, useMemo, useState } from "react";

const DEV_OTP_CODE = "482913";

function buildRegistrationLink(email: string) {
  const params = new URLSearchParams({
    email,
    token: "dev-email-verification",
  });
  return `/register/continue?${params.toString()}`;
}

export default function SignInForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberSession, setRememberSession] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerError, setRegisterError] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");

  const canRequestAccess = useMemo(
    () => registerEmail.trim().includes("@"),
    [registerEmail]
  );

  const handlePasswordLogin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setLoginError("Introduce email y contraseña para continuar.");
      return;
    }

    sessionStorage.setItem("divey-auth-email", email);
    sessionStorage.setItem("divey-auth-method", "password-dev");
    sessionStorage.setItem("divey-auth-remember", String(rememberSession));
    router.push("/dashboard");
  };

  const handleOtpLogin = () => {
    if (!email.trim() || !email.includes("@")) {
      setLoginError("Introduce tu email para enviarte un código OTP.");
      return;
    }

    const params = new URLSearchParams({
      email,
      code: DEV_OTP_CODE,
    });
    router.push(`/otp?${params.toString()}`);
  };

  const handleRegistrationRequest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedEmail = registerEmail.trim().toLowerCase();
    if (!normalizedEmail.includes("@")) {
      setRegisterError("Introduce un email válido.");
      return;
    }

    setRegisterError("");
    setGeneratedLink(buildRegistrationLink(normalizedEmail));
  };

  return (
    <section className="divey-login-left">
      <div className="divey-form-wrap">
        <Link href="/" aria-label="Divey">
          <Image
            src="/assets/divey/LogotipoDiveyTransparent.png"
            alt="Divey"
            width={154}
            height={55}
            className="divey-login-logo"
            style={{ height: "auto" }}
            priority
          />
        </Link>
        <div>
          <div>
            <h1 className="divey-login-title">Accede a tu centro</h1>
            <p className="divey-login-subtitle">
              Entra con tu email y contraseña, o solicita un código de acceso
              temporal.
            </p>
          </div>

          <form onSubmit={handlePasswordLogin}>
            <div>
              <div className="divey-field mt-0">
                <Label className="divey-label">
                  Email <span className="divey-required">*</span>
                </Label>
                <div className="divey-input-wrap">
                  <span className="divey-input-icon" aria-hidden="true">
                    <EnvelopeIcon className="h-5 w-5 fill-current" />
                  </span>
                  <input
                    className="divey-input"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setLoginError("");
                    }}
                    placeholder="escribe@tuemail.com"
                    type="email"
                  />
                  <span className="divey-error-dot" aria-hidden="true">
                    !
                  </span>
                </div>
              </div>

              <div className="divey-field">
                <Label className="divey-label">
                  Contraseña <span className="divey-required">*</span>
                </Label>
                <div className="divey-input-wrap">
                  <span className="divey-input-icon" aria-hidden="true">
                    <LockIcon className="h-5 w-5 fill-current" />
                  </span>
                  <input
                    className="divey-input"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setLoginError("");
                    }}
                    type={showPassword ? "text" : "password"}
                    placeholder="Introduce tu contraseña"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="divey-input-action"
                    aria-label={
                      showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                    }
                  >
                    {showPassword ? (
                      <EyeIcon className="h-5 w-5 fill-current" />
                    ) : (
                      <EyeCloseIcon className="h-5 w-5 fill-current" />
                    )}
                  </button>
                </div>
              </div>

              <div className="divey-form-row">
                <label className="divey-remember">
                  <Checkbox
                    checked={rememberSession}
                    onChange={setRememberSession}
                    className="divey-checkbox"
                  />
                  <span>Recordar sesión</span>
                </label>
                <Link
                  href="/forgot-password"
                  className="divey-forgot-link"
                >
                  Recordar contraseña
                </Link>
              </div>

              {loginError && (
                <p className="mb-4 rounded-2xl border border-[#f0c4bb] bg-[#fff3ef] p-3 text-sm font-semibold text-[#a64b3f]">
                  {loginError}
                </p>
              )}

              <div>
                <button className="divey-btn-primary" type="submit">
                  <span>Entrar</span>
                  <ArrowRightIcon className="h-5 w-5 fill-current" />
                </button>
                <button
                  className="divey-btn-secondary"
                  type="button"
                  onClick={handleOtpLogin}
                >
                  <LockIcon className="h-4 w-4 fill-current" />
                  Usar código OTP
                </button>
              </div>
            </div>
          </form>

          <div className="divey-register-card">
            <Image
              src="/assets/divey/CirculoCoralTransparent.png"
              alt=""
              width={66}
              height={54}
              className="divey-register-icon"
              style={{ height: "auto" }}
            />
            <div>
              <p className="divey-register-title">¿Todavía no tienes cuenta?</p>
              <button
                className="divey-btn-register"
                type="button"
                onClick={() => {
                  setGeneratedLink("");
                  setRegisterError("");
                  setIsRegisterOpen(true);
                }}
              >
                <UserIcon className="h-4 w-4 fill-current" />
                Registrarme con mi email
              </button>
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        className="divey-modal-card max-w-[560px] p-6 lg:p-8"
      >
        <div className="pr-10">
          <h2 className="text-xl font-extrabold text-[#254D56]">
            Crear acceso a Divey
          </h2>
          <p className="mt-2 text-sm font-medium leading-6 text-[#426D74]">
            En producción enviaremos un enlace al email. En local lo simulamos
            y mostramos aquí el mismo enlace para continuar el registro.
          </p>
        </div>

        <form onSubmit={handleRegistrationRequest} className="mt-6 space-y-5">
          <div>
            <Label className="divey-label">Email del responsable</Label>
            <div className="divey-input-wrap">
              <span className="divey-input-icon" aria-hidden="true">
                <EnvelopeIcon className="h-5 w-5 fill-current" />
              </span>
              <input
                className="divey-input"
                value={registerEmail}
                onChange={(event) => {
                  setRegisterEmail(event.target.value);
                  setRegisterError("");
                  setGeneratedLink("");
                }}
                type="email"
                placeholder="hola@centro.com"
              />
            </div>
            {registerError && (
              <p className="mt-2 text-sm font-semibold text-[#a64b3f]">
                {registerError}
              </p>
            )}
          </div>

          <Button
            className="h-[58px] w-full rounded-2xl bg-[#3F98A8] text-[15px] font-extrabold hover:bg-[#2F7F89]"
            size="sm"
            type="submit"
            disabled={!canRequestAccess}
          >
            Simular envío de email
          </Button>
        </form>

        {generatedLink && (
          <div className="mt-5 rounded-2xl border border-[#bfd6d2] bg-[#eef8f6] p-4">
            <p className="text-sm font-extrabold text-[#254D56]">
              Email simulado generado
            </p>
            <Link
              href={generatedLink}
              className="mt-2 block break-all text-sm font-bold text-[#2F7F89] hover:text-[#3F98A8]"
            >
              {generatedLink}
            </Link>
          </div>
        )}
      </Modal>
    </section>
  );
}
