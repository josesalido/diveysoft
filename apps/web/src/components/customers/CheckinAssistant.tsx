"use client";

import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Label from "@/components/form/Label";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { es } from "@/i18n/es";
import Image from "next/image";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  CustomerCheckinSession,
  DocumentInstance,
  fetchJson,
  interpolateTemplate,
  OtpChannel,
} from "./customer-types";

type IdentifyForm = {
  firstVisit: boolean;
  documentNumber: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  otpChannel: OtpChannel;
  selfieUrl: string;
};

const emptyIdentifyForm: IdentifyForm = {
  firstVisit: true,
  documentNumber: "",
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  otpChannel: "sms",
  selfieUrl: "",
};

function currentPendingDocument(checkin: CustomerCheckinSession | null) {
  return checkin?.documents.find((document) => !["signed", "needs_review"].includes(document.status)) ?? null;
}

function DocumentPreview({
  document,
  checkin,
}: {
  document: DocumentInstance;
  checkin: CustomerCheckinSession;
}) {
  return (
    <div className="rounded-2xl border border-[#DDE9EC] bg-white p-5 shadow-[0_12px_28px_rgba(20,75,90,0.05)]">
      <h3 className="text-lg font-bold text-[var(--app-text-primary)]">{document.templateName}</h3>
      <p className="mt-4 whitespace-pre-line text-sm leading-6 text-[var(--app-text-secondary)]">
        {interpolateTemplate(
          document.templateVersion?.bodyTemplate ?? "",
          checkin.customer,
          checkin.customer?.centerId ? "Divey Demo Center" : "Divey Demo Center",
        )}
      </p>
      <div className="mt-5 rounded-xl border border-dashed border-[#B6E7E2] bg-[#F8FCFD] p-4 text-xs leading-5 text-[var(--app-text-secondary)]">
        Firmado mediante proceso de verificación OTP enviado por la aplicación DiveySoft. El timbrado final se incorporará al pie del PDF generado.
      </div>
    </div>
  );
}

export default function CheckinAssistant({ token }: { token: string }) {
  const { showToast } = useToast();
  const [checkin, setCheckin] = useState<CustomerCheckinSession | null>(null);
  const [identifyForm, setIdentifyForm] = useState<IdentifyForm>(emptyIdentifyForm);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [otpCode, setOtpCode] = useState("");
  const [localOtp, setLocalOtp] = useState("");
  const [signatureName, setSignatureName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const document = currentPendingDocument(checkin);
  const isFinished = checkin?.status === "completed" || (checkin && !document);
  const questions = useMemo(
    () => document?.templateVersion?.questions ?? [],
    [document],
  );

  const loadData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const payload = await fetchJson<{ checkin: CustomerCheckinSession }>(
        `/api/checkins/${token}`,
      );
      setCheckin(payload.checkin);
      setSignatureName(payload.checkin.customer ? `${payload.checkin.customer.firstName} ${payload.checkin.customer.lastName ?? ""}`.trim() : "");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : es.checkin.errors.loadFailed);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    void loadData();
    /* eslint-enable react-hooks/set-state-in-effect */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const identify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);

    try {
      const payload = await fetchJson<{ checkin: CustomerCheckinSession }>(
        `/api/checkins/${token}/identify`,
        {
          method: "POST",
          body: JSON.stringify({
            ...identifyForm,
            documentType: "dni",
          }),
        },
      );
      setCheckin(payload.checkin);
      setSignatureName(
        payload.checkin.customer
          ? `${payload.checkin.customer.firstName} ${payload.checkin.customer.lastName ?? ""}`.trim()
          : "",
      );
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.checkin.notifications.identified,
      });
    } catch (identifyError) {
      const message =
        identifyError instanceof Error ? identifyError.message : es.checkin.errors.identifyFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsSaving(false);
    }
  };

  const submitAnswers = async () => {
    if (!document) return;
    setIsSaving(true);

    try {
      const payload = await fetchJson<{ checkin: CustomerCheckinSession }>(
        `/api/checkins/${token}/documents/${document.id}/answers`,
        {
          method: "POST",
          body: JSON.stringify({
            answers: Object.entries(answers).map(([questionId, value]) => ({
              questionId,
              value,
            })),
          }),
        },
      );
      setCheckin(payload.checkin);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.checkin.notifications.answersSaved,
      });
    } catch (answersError) {
      const message =
        answersError instanceof Error ? answersError.message : es.checkin.errors.answersFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsSaving(false);
    }
  };

  const sendOtp = async () => {
    if (!document) return;
    setIsSaving(true);

    try {
      const payload = await fetchJson<{
        otp: { code: string; destinationMasked: string };
      }>(`/api/checkins/${token}/documents/${document.id}/otp`, {
        method: "POST",
      });
      setLocalOtp(payload.otp.code);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.checkin.notifications.otpSent,
      });
    } catch (otpError) {
      const message = otpError instanceof Error ? otpError.message : es.checkin.errors.otpFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsSaving(false);
    }
  };

  const sign = async () => {
    if (!document) return;
    setIsSaving(true);

    try {
      const payload = await fetchJson<{ checkin: CustomerCheckinSession }>(
        `/api/checkins/${token}/documents/${document.id}/sign`,
        {
          method: "POST",
          body: JSON.stringify({
            otpCode,
            signatureName,
            signatureDataUrl: null,
          }),
        },
      );
      setCheckin(payload.checkin);
      setAnswers({});
      setOtpCode("");
      setLocalOtp("");
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.checkin.notifications.documentSigned,
      });
    } catch (signError) {
      const message = signError instanceof Error ? signError.message : es.checkin.errors.signFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="mx-auto max-w-3xl p-6">{es.checkin.loading}</div>;
  }

  if (error || !checkin) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <div className="rounded-xl border border-[#F5BDB4] bg-[#FFE7E3] px-4 py-3 text-sm font-medium text-[#D64535]">
          {error ?? es.checkin.errors.loadFailed}
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#F8FCFD_0%,#F3FAFB_45%,#EEF7FA_100%)] px-4 py-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex justify-center">
          <Image
            src="/assets/divey/LogotipoDiveyTransparent.png"
            alt="Divey"
            width={150}
            height={62}
            className="h-auto w-[150px]"
            priority
          />
        </div>

        {!checkin.customer ? (
          <section className="rounded-[24px] border border-[#DDE9EC] bg-white p-6 shadow-[0_22px_50px_rgba(20,75,90,0.07)]">
            <h1 className="text-2xl font-bold text-[var(--app-text-primary)]">
              {es.checkin.startTitle}
            </h1>
            <p className="mt-2 text-sm leading-6 text-[var(--app-text-secondary)]">
              {es.checkin.startDescription}
            </p>

            <form onSubmit={identify} className="mt-6 space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setIdentifyForm((current) => ({ ...current, firstVisit: true }))}
                  className={`rounded-2xl border px-4 py-3 text-left text-sm font-semibold ${
                    identifyForm.firstVisit
                      ? "border-[#1B8A96] bg-[#DDF5F1] text-[#0E6672]"
                      : "border-[#DDE9EC] text-[var(--app-text-secondary)]"
                  }`}
                >
                  {es.checkin.firstVisitLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setIdentifyForm((current) => ({ ...current, firstVisit: false }))}
                  className={`rounded-2xl border px-4 py-3 text-left text-sm font-semibold ${
                    !identifyForm.firstVisit
                      ? "border-[#1B8A96] bg-[#DDF5F1] text-[#0E6672]"
                      : "border-[#DDE9EC] text-[var(--app-text-secondary)]"
                  }`}
                >
                  {es.checkin.returningVisitLabel}
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="checkin-document">{es.checkin.documentNumberLabel}</Label>
                  <Input id="checkin-document" value={identifyForm.documentNumber} onChange={(event) => setIdentifyForm((current) => ({ ...current, documentNumber: event.target.value }))} />
                </div>
                <div>
                  <Label htmlFor="checkin-first-name">{es.checkin.firstNameLabel}</Label>
                  <Input id="checkin-first-name" value={identifyForm.firstName} onChange={(event) => setIdentifyForm((current) => ({ ...current, firstName: event.target.value }))} />
                </div>
                <div>
                  <Label htmlFor="checkin-last-name">{es.checkin.lastNameLabel}</Label>
                  <Input id="checkin-last-name" value={identifyForm.lastName} onChange={(event) => setIdentifyForm((current) => ({ ...current, lastName: event.target.value }))} />
                </div>
                <div>
                  <Label htmlFor="checkin-phone">{es.checkin.phoneLabel}</Label>
                  <Input id="checkin-phone" value={identifyForm.phone} onChange={(event) => setIdentifyForm((current) => ({ ...current, phone: event.target.value }))} />
                </div>
                <div>
                  <Label htmlFor="checkin-email">{es.checkin.emailLabel}</Label>
                  <Input id="checkin-email" type="email" value={identifyForm.email} onChange={(event) => setIdentifyForm((current) => ({ ...current, email: event.target.value }))} />
                </div>
                <div>
                  <Label htmlFor="checkin-selfie">{es.checkin.selfieLabel}</Label>
                  <Input id="checkin-selfie" value={identifyForm.selfieUrl} onChange={(event) => setIdentifyForm((current) => ({ ...current, selfieUrl: event.target.value }))} />
                  <p className="mt-1 text-theme-xs text-[var(--app-text-muted)]">{es.checkin.selfieHelp}</p>
                </div>
              </div>

              <div>
                <Label>{es.checkin.otpChannelLabel}</Label>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  {(["sms", "email"] as OtpChannel[]).map((channel) => (
                    <button
                      key={channel}
                      type="button"
                      onClick={() => setIdentifyForm((current) => ({ ...current, otpChannel: channel }))}
                      className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${
                        identifyForm.otpChannel === channel
                          ? "border-[#1B8A96] bg-[#DDF5F1] text-[#0E6672]"
                          : "border-[#DDE9EC] text-[var(--app-text-secondary)]"
                      }`}
                    >
                      {channel === "sms" ? es.checkin.otpSms : es.checkin.otpEmail}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={isSaving}>
                  {es.checkin.continue}
                </Button>
              </div>
            </form>
          </section>
        ) : isFinished ? (
          <section className="rounded-[24px] border border-[#DDE9EC] bg-white p-8 text-center shadow-[0_22px_50px_rgba(20,75,90,0.07)]">
            <h1 className="text-3xl font-bold text-[var(--app-text-primary)]">
              {es.checkin.finishedTitle}
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[var(--app-text-secondary)]">
              {es.checkin.finishedDescription}
            </p>
          </section>
        ) : document ? (
          <section className="rounded-[24px] border border-[#DDE9EC] bg-white p-6 shadow-[0_22px_50px_rgba(20,75,90,0.07)]">
            <p className="text-sm font-semibold uppercase tracking-[0.08em] text-[var(--app-divey-teal-dark)]">
              {es.checkin.documentIntro}
            </p>
            <h1 className="mt-2 text-2xl font-bold text-[var(--app-text-primary)]">
              {document.templateName}
            </h1>

            <div className="mt-6">
              <DocumentPreview document={document} checkin={checkin} />
            </div>

            {questions.length > 0 && (
              <div className="mt-6 rounded-2xl border border-[#DDE9EC] p-5">
                <h2 className="font-semibold text-[var(--app-text-primary)]">
                  {es.checkin.answerQuestions}
                </h2>
                <div className="mt-4 space-y-5">
                  {questions.map((question) => (
                    <div key={question.id}>
                      <Label>{question.questionText}</Label>
                      {question.questionType === "yes_no" ? (
                        <div className="mt-2 grid grid-cols-2 gap-3">
                          {(["yes", "no"] as const).map((value) => (
                            <button
                              key={value}
                              type="button"
                              onClick={() => setAnswers((current) => ({ ...current, [question.id]: value }))}
                              className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${
                                answers[question.id] === value
                                  ? "border-[#1B8A96] bg-[#DDF5F1] text-[#0E6672]"
                                  : "border-[#DDE9EC] text-[var(--app-text-secondary)]"
                              }`}
                            >
                              {value === "yes" ? es.checkin.yes : es.checkin.no}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="mt-2">
                          <TextArea
                            rows={3}
                            value={String(answers[question.id] ?? "")}
                            onChange={(value) => setAnswers((current) => ({ ...current, [question.id]: value }))}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex justify-end">
                  <Button type="button" onClick={submitAnswers} disabled={isSaving}>
                    {es.checkin.continue}
                  </Button>
                </div>
              </div>
            )}

            <div className="mt-6 rounded-2xl border border-[#DDE9EC] p-5">
              <h2 className="font-semibold text-[var(--app-text-primary)]">
                {es.checkin.sign}
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto]">
                <div>
                  <Label htmlFor="signature-name">{es.checkin.signatureNameLabel}</Label>
                  <Input id="signature-name" value={signatureName} onChange={(event) => setSignatureName(event.target.value)} />
                </div>
                <div className="flex items-end">
                  <Button type="button" onClick={sendOtp} disabled={isSaving}>
                    {es.checkin.sendOtp}
                  </Button>
                </div>
              </div>
              {localOtp && (
                <p className="mt-3 rounded-xl border border-[#B6E7E2] bg-[#DDF5F1] px-4 py-3 text-sm font-semibold text-[#0E6672]">
                  {es.checkin.localOtpHelp} {localOtp}
                </p>
              )}
              <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto]">
                <div>
                  <Label htmlFor="otp-code">{es.checkin.otpCodeLabel}</Label>
                  <Input id="otp-code" value={otpCode} onChange={(event) => setOtpCode(event.target.value)} />
                </div>
                <div className="flex items-end">
                  <Button type="button" onClick={sign} disabled={isSaving || !otpCode}>
                    {es.checkin.sign}
                  </Button>
                </div>
              </div>
              {document.status === "needs_review" && (
                <p className="mt-3 text-sm font-semibold text-[#C77400]">
                  {es.checkin.needsReview}
                </p>
              )}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
