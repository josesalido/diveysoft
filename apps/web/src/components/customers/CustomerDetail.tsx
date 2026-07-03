"use client";

import PersonAvatar from "@/components/common/PersonAvatar";
import DatePicker from "@/components/form/date-picker";
import Checkbox from "@/components/form/input/Checkbox";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Label from "@/components/form/Label";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { es } from "@/i18n/es";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import {
  centerId,
  customerName,
  Customer,
  CustomerStatus,
  ExperienceType,
  fetchJson,
  formatDate,
  formatMoney,
} from "./customer-types";

type CustomerForm = {
  firstName: string;
  lastName: string;
  documentType: string;
  documentNumber: string;
  birthDate: string;
  nationality: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  province: string;
  country: string;
  postalCode: string;
  avatarUrl: string;
  certificationAgency: string;
  certificationLevel: string;
  loggedDives: string;
  lastDiveAt: string;
  insuranceProvider: string;
  insuranceNumber: string;
  wetsuitSize: string;
  bcdSize: string;
  bootSize: string;
  finSize: string;
  usualWeightKg: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  marketingConsent: boolean;
  status: CustomerStatus;
  notes: string;
};

function toForm(customer: Customer): CustomerForm {
  return {
    firstName: customer.firstName,
    lastName: customer.lastName ?? "",
    documentType: customer.documentType,
    documentNumber: customer.documentNumber ?? "",
    birthDate: customer.birthDate ?? "",
    nationality: customer.nationality ?? "",
    phone: customer.phone ?? "",
    email: customer.email ?? "",
    address: customer.address ?? "",
    city: customer.city ?? "",
    province: customer.province ?? "",
    country: customer.country ?? "",
    postalCode: customer.postalCode ?? "",
    avatarUrl: customer.avatarUrl ?? "",
    certificationAgency: customer.certificationAgency ?? "",
    certificationLevel: customer.certificationLevel ?? "",
    loggedDives: customer.loggedDives?.toString() ?? "",
    lastDiveAt: customer.lastDiveAt ?? "",
    insuranceProvider: customer.insuranceProvider ?? "",
    insuranceNumber: customer.insuranceNumber ?? "",
    wetsuitSize: customer.wetsuitSize ?? "",
    bcdSize: customer.bcdSize ?? "",
    bootSize: customer.bootSize ?? "",
    finSize: customer.finSize ?? "",
    usualWeightKg: customer.usualWeightKg?.toString() ?? "",
    emergencyContactName: customer.emergencyContactName ?? "",
    emergencyContactPhone: customer.emergencyContactPhone ?? "",
    marketingConsent: customer.marketingConsent,
    status: customer.status,
    notes: customer.notes,
  };
}

function statusBadgeColor(status: CustomerStatus) {
  if (status === "active") return "success";
  if (status === "review_required") return "warning";
  return "light";
}

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="divey-component-card">
      <div className="divey-component-card-header px-6 py-5">
        <h3 className="divey-component-card-title text-base">{title}</h3>
      </div>
      <div className="divey-component-card-body p-6">{children}</div>
    </section>
  );
}

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-full appearance-none rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 pr-11 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[var(--app-text-muted)]">
          ▾
        </span>
      </div>
    </div>
  );
}

export default function CustomerDetail({ customerId }: { customerId: string }) {
  const { showToast } = useToast();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [form, setForm] = useState<CustomerForm | null>(null);
  const [experienceTypes, setExperienceTypes] = useState<ExperienceType[]>([]);
  const [selectedExperienceId, setSelectedExperienceId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isCheckinOpen, setIsCheckinOpen] = useState(false);
  const [createdCheckinUrl, setCreatedCheckinUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [customerPayload, experiencesPayload] = await Promise.all([
        fetchJson<{ customer: Customer }>(`/api/customers/${customerId}?centerId=${centerId}`),
        fetchJson<{ experienceTypes: ExperienceType[] }>(
          `/api/experience-types?centerId=${centerId}`,
        ),
      ]);
      setCustomer(customerPayload.customer);
      setForm(toForm(customerPayload.customer));
      setExperienceTypes(experiencesPayload.experienceTypes);
      setSelectedExperienceId(experiencesPayload.experienceTypes[0]?.id ?? "");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : es.customers.errors.detailLoadFailed);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    void loadData();
    /* eslint-enable react-hooks/set-state-in-effect */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerId]);

  const setField = <K extends keyof CustomerForm>(key: K, value: CustomerForm[K]) => {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form) return;
    setIsSaving(true);

    try {
      const payload = await fetchJson<{ customer: Customer }>(
        `/api/customers/${customerId}`,
        {
          method: "PUT",
          body: JSON.stringify({
            centerId,
            ...form,
            loggedDives: form.loggedDives,
            usualWeightKg: form.usualWeightKg,
          }),
        },
      );
      setCustomer(payload.customer);
      setForm(toForm(payload.customer));
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.customers.notifications.updated,
      });
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.customers.errors.saveFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsSaving(false);
    }
  };

  const createCheckin = async () => {
    try {
      const payload = await fetchJson<{
        checkin: { token: string };
      }>(`/api/customers/${customerId}/checkins`, {
        method: "POST",
        body: JSON.stringify({ centerId, experienceTypeId: selectedExperienceId }),
      });
      setCreatedCheckinUrl(`${window.location.origin}/checkin/${payload.checkin.token}`);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.customers.notifications.checkinCreated,
      });
    } catch (checkinError) {
      const message =
        checkinError instanceof Error ? checkinError.message : es.customers.errors.checkinFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    }
  };

  if (isLoading) {
    return <div className="divey-component-card p-6">{es.customers.loading}</div>;
  }

  if (error || !customer || !form) {
    return (
      <div className="rounded-xl border border-[#F5BDB4] bg-[#FFE7E3] px-4 py-3 text-sm font-medium text-[#D64535]">
        {error ?? es.customers.errors.detailLoadFailed}
      </div>
    );
  }

  const signedDocuments = customer.documents.filter((document) => document.status === "signed");
  const pendingTotal = customer.pendingItems.reduce(
    (total, item) => total + Number(item.amount ?? 0),
    0,
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Link
          href="/customers"
          className="text-sm font-semibold text-[var(--app-divey-teal-dark)] hover:underline"
        >
          {es.customers.backToList}
        </Link>
      </div>

      <section className="divey-component-card overflow-hidden">
        <div className="flex flex-col gap-6 p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <PersonAvatar
              firstName={customer.firstName}
              lastName={customer.lastName ?? undefined}
              imageUrl={customer.avatarUrl ?? undefined}
              size={76}
            />
            <div>
              <h1 className="text-2xl font-bold text-[var(--app-text-primary)]">
                {es.customers.detailTitlePrefix} {customerName(customer)}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge color={statusBadgeColor(customer.status)}>
                  {es.customers.statuses[customer.status]}
                </Badge>
                <span className="text-sm text-[var(--app-text-secondary)]">
                  {customer.documentNumber ?? "—"} · {customer.phone ?? "—"} · {customer.email ?? "—"}
                </span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
            <div className="rounded-2xl border border-[#DDE9EC] bg-[#F8FCFD] px-4 py-3">
              <div className="text-xl font-bold text-[var(--app-text-primary)]">
                {signedDocuments.length}
              </div>
              <div className="text-theme-xs font-semibold uppercase text-[var(--app-text-muted)]">
                {es.customers.documentsTitle}
              </div>
            </div>
            <div className="rounded-2xl border border-[#DDE9EC] bg-[#F8FCFD] px-4 py-3">
              <div className="text-xl font-bold text-[var(--app-text-primary)]">
                {customer.divePasses.length}
              </div>
              <div className="text-theme-xs font-semibold uppercase text-[var(--app-text-muted)]">
                {es.customers.divePassesTitle}
              </div>
            </div>
            <div className="rounded-2xl border border-[#DDE9EC] bg-[#F8FCFD] px-4 py-3">
              <div className="text-xl font-bold text-[var(--app-text-primary)]">
                {customer.diveLogs.length}
              </div>
              <div className="text-theme-xs font-semibold uppercase text-[var(--app-text-muted)]">
                {es.customers.diveLogsTitle}
              </div>
            </div>
            <div className="rounded-2xl border border-[#DDE9EC] bg-[#F8FCFD] px-4 py-3">
              <div className="text-xl font-bold text-[var(--app-text-primary)]">
                {formatMoney(pendingTotal)}
              </div>
              <div className="text-theme-xs font-semibold uppercase text-[var(--app-text-muted)]">
                {es.customers.pendingTitle}
              </div>
            </div>
          </div>
        </div>
      </section>

      <form onSubmit={handleSave}>
        <Card title={es.customers.dataTitle}>
          <div className="grid gap-4 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <Label htmlFor="customer-first-name">{es.customers.firstNameLabel}</Label>
              <Input id="customer-first-name" value={form.firstName} onChange={(event) => setField("firstName", event.target.value)} />
            </div>
            <div className="lg:col-span-2">
              <Label htmlFor="customer-last-name">{es.customers.lastNameLabel}</Label>
              <Input id="customer-last-name" value={form.lastName} onChange={(event) => setField("lastName", event.target.value)} />
            </div>
            <SelectField
              id="customer-document-type"
              label={es.customers.documentTypeLabel}
              value={form.documentType}
              onChange={(value) => setField("documentType", value)}
              options={[
                { value: "dni", label: "DNI" },
                { value: "nie", label: "NIE" },
                { value: "passport", label: "Pasaporte" },
              ]}
            />
            <div>
              <Label htmlFor="customer-document-number">{es.customers.documentNumberLabel}</Label>
              <Input id="customer-document-number" value={form.documentNumber} onChange={(event) => setField("documentNumber", event.target.value)} />
            </div>
            <DatePicker id="customer-birth-date" label={es.customers.birthDateLabel} value={form.birthDate} onValueChange={(value) => setField("birthDate", value)} />
            <div>
              <Label htmlFor="customer-nationality">{es.customers.nationalityLabel}</Label>
              <Input id="customer-nationality" value={form.nationality} onChange={(event) => setField("nationality", event.target.value)} />
            </div>
            <div>
              <Label htmlFor="customer-phone">{es.customers.phoneLabel}</Label>
              <Input id="customer-phone" value={form.phone} onChange={(event) => setField("phone", event.target.value)} />
            </div>
            <div>
              <Label htmlFor="customer-email">{es.customers.emailLabel}</Label>
              <Input id="customer-email" type="email" value={form.email} onChange={(event) => setField("email", event.target.value)} />
            </div>
            <div className="lg:col-span-2">
              <Label htmlFor="customer-avatar">{es.customers.avatarUrlLabel}</Label>
              <Input id="customer-avatar" value={form.avatarUrl} onChange={(event) => setField("avatarUrl", event.target.value)} />
            </div>
            <div className="lg:col-span-4">
              <Label htmlFor="customer-address">{es.customers.addressLabel}</Label>
              <Input id="customer-address" value={form.address} onChange={(event) => setField("address", event.target.value)} />
            </div>
            <div>
              <Label htmlFor="customer-city">{es.customers.cityLabel}</Label>
              <Input id="customer-city" value={form.city} onChange={(event) => setField("city", event.target.value)} />
            </div>
            <div>
              <Label htmlFor="customer-province">{es.customers.provinceLabel}</Label>
              <Input id="customer-province" value={form.province} onChange={(event) => setField("province", event.target.value)} />
            </div>
            <div>
              <Label htmlFor="customer-country">{es.customers.countryLabel}</Label>
              <Input id="customer-country" value={form.country} onChange={(event) => setField("country", event.target.value)} />
            </div>
            <div>
              <Label htmlFor="customer-postal-code">{es.customers.postalCodeLabel}</Label>
              <Input id="customer-postal-code" value={form.postalCode} onChange={(event) => setField("postalCode", event.target.value)} />
            </div>
            <SelectField
              id="customer-status"
              label={es.customers.statusLabel}
              value={form.status}
              onChange={(value) => setField("status", value as CustomerStatus)}
              options={[
                { value: "active", label: es.customers.statuses.active },
                { value: "review_required", label: es.customers.statuses.review_required },
                { value: "archived", label: es.customers.statuses.archived },
              ]}
            />
            <div className="flex items-end pb-2">
              <Checkbox
                checked={form.marketingConsent}
                onChange={(checked) => setField("marketingConsent", checked)}
                label={es.customers.marketingConsentLabel}
              />
            </div>
          </div>
        </Card>

        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <Card title={es.customers.divingTitle}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="customer-agency">{es.customers.certificationAgencyLabel}</Label>
                <Input id="customer-agency" value={form.certificationAgency} onChange={(event) => setField("certificationAgency", event.target.value)} />
              </div>
              <div>
                <Label htmlFor="customer-level">{es.customers.certificationLevelLabel}</Label>
                <Input id="customer-level" value={form.certificationLevel} onChange={(event) => setField("certificationLevel", event.target.value)} />
              </div>
              <div>
                <Label htmlFor="customer-logged-dives">{es.customers.loggedDivesLabel}</Label>
                <Input id="customer-logged-dives" type="number" value={form.loggedDives} onChange={(event) => setField("loggedDives", event.target.value)} />
              </div>
              <DatePicker id="customer-last-dive" label={es.customers.lastDiveAtLabel} value={form.lastDiveAt} onValueChange={(value) => setField("lastDiveAt", value)} />
              <div>
                <Label htmlFor="customer-insurance-provider">{es.customers.insuranceProviderLabel}</Label>
                <Input id="customer-insurance-provider" value={form.insuranceProvider} onChange={(event) => setField("insuranceProvider", event.target.value)} />
              </div>
              <div>
                <Label htmlFor="customer-insurance-number">{es.customers.insuranceNumberLabel}</Label>
                <Input id="customer-insurance-number" value={form.insuranceNumber} onChange={(event) => setField("insuranceNumber", event.target.value)} />
              </div>
            </div>
          </Card>

          <Card title={es.customers.equipmentTitle}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="customer-wetsuit">{es.customers.wetsuitSizeLabel}</Label>
                <Input id="customer-wetsuit" value={form.wetsuitSize} onChange={(event) => setField("wetsuitSize", event.target.value)} />
              </div>
              <div>
                <Label htmlFor="customer-bcd">{es.customers.bcdSizeLabel}</Label>
                <Input id="customer-bcd" value={form.bcdSize} onChange={(event) => setField("bcdSize", event.target.value)} />
              </div>
              <div>
                <Label htmlFor="customer-boot">{es.customers.bootSizeLabel}</Label>
                <Input id="customer-boot" value={form.bootSize} onChange={(event) => setField("bootSize", event.target.value)} />
              </div>
              <div>
                <Label htmlFor="customer-fins">{es.customers.finSizeLabel}</Label>
                <Input id="customer-fins" value={form.finSize} onChange={(event) => setField("finSize", event.target.value)} />
              </div>
              <div>
                <Label htmlFor="customer-weight">{es.customers.usualWeightLabel}</Label>
                <Input id="customer-weight" type="number" value={form.usualWeightKg} onChange={(event) => setField("usualWeightKg", event.target.value)} />
              </div>
            </div>
          </Card>
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <Card title={es.customers.emergencyTitle}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="customer-emergency-name">{es.customers.emergencyContactNameLabel}</Label>
                <Input id="customer-emergency-name" value={form.emergencyContactName} onChange={(event) => setField("emergencyContactName", event.target.value)} />
              </div>
              <div>
                <Label htmlFor="customer-emergency-phone">{es.customers.emergencyContactPhoneLabel}</Label>
                <Input id="customer-emergency-phone" value={form.emergencyContactPhone} onChange={(event) => setField("emergencyContactPhone", event.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <Label>{es.customers.notesLabel}</Label>
                <TextArea rows={4} value={form.notes} onChange={(value) => setField("notes", value)} />
              </div>
            </div>
          </Card>

          <Card title={es.customers.checkinsTitle}>
            <div className="flex flex-col gap-4">
              <SelectField
                id="customer-checkin-experience"
                label={es.customers.checkinExperienceLabel}
                value={selectedExperienceId}
                onChange={setSelectedExperienceId}
                options={experienceTypes.map((experience) => ({
                  value: experience.id,
                  label: experience.name,
                }))}
              />
              <Button type="button" onClick={() => setIsCheckinOpen(true)}>
                {es.customers.createCheckin}
              </Button>
              {customer.checkins.length === 0 ? (
                <p className="text-sm text-[var(--app-text-secondary)]">{es.customers.noCheckins}</p>
              ) : (
                <div className="space-y-2">
                  {customer.checkins.slice(0, 4).map((checkin) => (
                    <div key={checkin.id} className="flex items-center justify-between rounded-xl border border-[#DDE9EC] px-4 py-3">
                      <div>
                        <div className="font-semibold text-[var(--app-text-primary)]">
                          {checkin.experience?.name ?? es.customers.checkinsTitle}
                        </div>
                        <div className="text-theme-xs text-[var(--app-text-muted)]">
                          {formatDate(checkin.createdAt)}
                        </div>
                      </div>
                      <Badge color={checkin.status === "completed" ? "success" : "warning"}>
                        {es.customers.checkinStatuses[checkin.status]}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="mt-6 flex justify-end">
          <Button type="submit" disabled={isSaving}>
            {isSaving ? es.customers.saving : es.customers.save}
          </Button>
        </div>
      </form>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title={es.customers.documentsTitle}>
          {customer.documents.length === 0 ? (
            <p className="text-sm text-[var(--app-text-secondary)]">{es.customers.noDocuments}</p>
          ) : (
            <Table>
              <TableBody>
                {customer.documents.slice(0, 6).map((document) => (
                  <TableRow key={document.id}>
                    <TableCell className="py-3 font-medium text-[var(--app-text-primary)]">
                      {document.templateName}
                    </TableCell>
                    <TableCell className="py-3">
                      <Badge color={document.status === "signed" ? "success" : document.status === "needs_review" ? "warning" : "light"}>
                        {es.customers.documentStatuses[document.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3 text-right text-sm text-[var(--app-text-secondary)]">
                      {formatDate(document.signedAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>

        <Card title={es.customers.certificationsTitle}>
          {customer.certifications.length === 0 ? (
            <p className="text-sm text-[var(--app-text-secondary)]">{es.customers.noCertifications}</p>
          ) : (
            <div className="space-y-2">
              {customer.certifications.map((certification) => (
                <div key={certification.id} className="rounded-xl border border-[#DDE9EC] px-4 py-3">
                  <div className="font-semibold text-[var(--app-text-primary)]">
                    {certification.agency} · {certification.level}
                  </div>
                  <div className="text-sm text-[var(--app-text-secondary)]">
                    {certification.certificationNumber ?? "—"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title={es.customers.divePassesTitle}>
          {customer.divePasses.length === 0 ? (
            <p className="text-sm text-[var(--app-text-secondary)]">{es.customers.noDivePasses}</p>
          ) : (
            <div className="space-y-2">
              {customer.divePasses.map((pass) => (
                <div key={pass.id} className="flex items-center justify-between rounded-xl border border-[#DDE9EC] px-4 py-3">
                  <div className="font-semibold text-[var(--app-text-primary)]">{pass.name}</div>
                  <Badge color="success">
                    {(pass.remainingDives ?? pass.remaining_dives ?? 0).toString()}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title={es.customers.pendingTitle}>
          {customer.pendingItems.length === 0 ? (
            <p className="text-sm text-[var(--app-text-secondary)]">{es.customers.noPending}</p>
          ) : (
            <div className="space-y-2">
              {customer.pendingItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-xl border border-[#DDE9EC] px-4 py-3">
                  <div>
                    <div className="font-semibold text-[var(--app-text-primary)]">
                      {item.description}
                    </div>
                    <div className="text-theme-xs text-[var(--app-text-muted)]">
                      {formatDate(item.occurredAt ?? item.occurred_at)}
                    </div>
                  </div>
                  <div className="font-semibold text-[var(--app-text-primary)]">
                    {formatMoney(item.amount)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Modal isOpen={isCheckinOpen} onClose={() => setIsCheckinOpen(false)} className="max-w-[560px] p-6 lg:p-8">
        <div className="space-y-5">
          <div>
            <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">
              {es.customers.createCheckin}
            </h4>
            <p className="mt-1 text-sm text-[var(--app-text-secondary)]">
              {es.customers.checkinExperienceLabel}
            </p>
          </div>
          <SelectField
            id="modal-checkin-experience"
            label={es.customers.checkinExperienceLabel}
            value={selectedExperienceId}
            onChange={setSelectedExperienceId}
            options={experienceTypes.map((experience) => ({
              value: experience.id,
              label: experience.name,
            }))}
          />
          {createdCheckinUrl && (
            <div className="rounded-xl border border-[#DDE9EC] bg-[#F8FCFD] p-4">
              <div className="text-sm font-semibold text-[var(--app-text-primary)]">
                {es.customers.openCheckin}
              </div>
              <Link
                href={createdCheckinUrl.replace(window.location.origin, "")}
                className="mt-1 block break-all text-sm font-medium text-[var(--app-divey-teal-dark)]"
              >
                {createdCheckinUrl}
              </Link>
            </div>
          )}
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setIsCheckinOpen(false)}>
              {es.customers.cancel}
            </Button>
            <Button type="button" onClick={createCheckin}>
              {es.customers.createCheckin}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
