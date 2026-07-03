"use client";

import AddIconButton from "@/components/common/AddIconButton";
import PersonAvatar from "@/components/common/PersonAvatar";
import {
  ResponsiveRecordCard,
  ResponsiveRecordList,
  ResponsiveRecordMeta,
} from "@/components/common/ResponsiveRecordList";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { es } from "@/i18n/es";
import { PencilIcon, TrashBinIcon } from "@/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  centerId,
  customerName,
  Customer,
  fetchJson,
  formatDate,
  formatMoney,
} from "./customer-types";

type QuickCreateState = {
  firstName: string;
  lastName: string;
  documentNumber: string;
  phone: string;
  email: string;
};

const emptyQuickCreate: QuickCreateState = {
  firstName: "",
  lastName: "",
  documentNumber: "",
  phone: "",
  email: "",
};

function statusBadgeColor(status: Customer["status"]) {
  if (status === "active") return "success";
  if (status === "review_required") return "warning";
  return "light";
}

function documentSummary(customer: Customer) {
  const signed = customer.documents.filter((document) => document.status === "signed").length;
  const review = customer.documents.filter((document) => document.status === "needs_review").length;

  if (review > 0) return es.customers.documentStatuses.needs_review;
  if (signed > 0) return `${signed} ${es.customers.documentStatuses.signed.toLowerCase()}`;
  return es.customers.documentStatuses.pending;
}

function pendingTotal(customer: Customer) {
  return customer.pendingItems
    .filter((item) => item.status !== "paid")
    .reduce((total, item) => total + Number(item.amount ?? 0), 0);
}

export default function CustomersList() {
  const router = useRouter();
  const { showToast } = useToast();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [quickCreate, setQuickCreate] = useState<QuickCreateState>(emptyQuickCreate);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Customer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const payload = await fetchJson<{ customers: Customer[] }>(
        `/api/customers?centerId=${centerId}`,
      );
      setCustomers(payload.customers);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : es.customers.errors.loadFailed);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    void loadData();
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      const payload = await fetchJson<{ customer: Customer }>("/api/customers", {
        method: "POST",
        body: JSON.stringify({
          centerId,
          firstName: quickCreate.firstName,
          lastName: quickCreate.lastName,
          documentType: "dni",
          documentNumber: quickCreate.documentNumber,
          phone: quickCreate.phone,
          email: quickCreate.email,
        }),
      });
      setIsCreateOpen(false);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.customers.notifications.created,
      });
      router.push(`/customers/${payload.customer.id}`);
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.customers.errors.saveFailed;
      setError(message);
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);

    try {
      await fetchJson<void>(`/api/customers/${pendingDelete.id}?centerId=${centerId}`, {
        method: "DELETE",
      });
      setCustomers((current) => current.filter((customer) => customer.id !== pendingDelete.id));
      setPendingDelete(null);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.customers.notifications.deleted,
      });
    } catch (deleteError) {
      const message =
        deleteError instanceof Error ? deleteError.message : es.customers.errors.deleteFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="divey-component-card">
      <div className="divey-component-card-header flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="divey-component-card-title text-base">{es.customers.title}</h3>
          <p className="mt-1 text-sm text-[var(--app-text-secondary)]">
            {es.customers.description}
          </p>
        </div>
        <AddIconButton
          label={es.customers.newCustomer}
          onClick={() => {
            setQuickCreate(emptyQuickCreate);
            setIsCreateOpen(true);
          }}
        />
      </div>

      <div className="divey-component-card-body p-4 sm:p-6">
        {error && (
          <div className="mb-4 rounded-xl border border-[#F5BDB4] bg-[#FFE7E3] px-4 py-3 text-sm font-medium text-[#D64535]">
            {error}
          </div>
        )}

        <ResponsiveRecordList>
          {isLoading ? (
            <ResponsiveRecordCard>
              <p className="text-sm font-medium text-[var(--app-text-secondary)]">{es.customers.loading}</p>
            </ResponsiveRecordCard>
          ) : customers.length === 0 ? (
            <ResponsiveRecordCard>
              <p className="text-sm font-medium text-[var(--app-text-secondary)]">{es.customers.empty}</p>
            </ResponsiveRecordCard>
          ) : (
            customers.map((customer) => (
              <ResponsiveRecordCard key={customer.id}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <PersonAvatar
                      firstName={customer.firstName}
                      lastName={customer.lastName ?? undefined}
                      imageUrl={customer.avatarUrl ?? undefined}
                      size={40}
                    />
                    <div className="min-w-0">
                      <Link
                        href={`/customers/${customer.id}`}
                        className="block truncate text-sm font-semibold text-[var(--app-text-primary)] hover:text-[var(--app-divey-teal-dark)]"
                      >
                        {customerName(customer)}
                      </Link>
                      <div className="mt-0.5 text-xs text-[var(--app-text-muted)]">
                        {customer.documentNumber ?? "—"}
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Link
                      href={`/customers/${customer.id}`}
                      className="divey-table-action-button"
                      aria-label={`${es.customers.actions.edit}: ${customerName(customer)}`}
                    >
                      <PencilIcon />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(customer)}
                      className="divey-table-action-button text-[#D64535]"
                      aria-label={`${es.customers.actions.delete}: ${customerName(customer)}`}
                    >
                      <TrashBinIcon />
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <ResponsiveRecordMeta label={es.customers.columns.contact}>
                    <div className="space-y-0.5">
                      <div>{customer.phone ?? "—"}</div>
                      <div className="break-all text-xs text-[var(--app-text-secondary)]">
                        {customer.email ?? "—"}
                      </div>
                    </div>
                  </ResponsiveRecordMeta>
                  <ResponsiveRecordMeta label={es.customers.columns.documents}>
                    <Badge color={customer.status === "review_required" ? "warning" : "light"}>
                      {documentSummary(customer)}
                    </Badge>
                  </ResponsiveRecordMeta>
                  <ResponsiveRecordMeta label={es.customers.columns.pending}>
                    {formatMoney(pendingTotal(customer))}
                  </ResponsiveRecordMeta>
                  <ResponsiveRecordMeta label={es.customers.statusLabel}>
                    <Badge color={statusBadgeColor(customer.status)}>
                      {es.customers.statuses[customer.status]}
                    </Badge>
                  </ResponsiveRecordMeta>
                </div>
              </ResponsiveRecordCard>
            ))
          )}
        </ResponsiveRecordList>

        <div className="divey-data-table hidden overflow-hidden md:block">
          <div className="max-w-full overflow-x-auto">
            <div className="min-w-[1040px]">
              <Table>
                <TableHeader className="divey-data-table-head">
                  <TableRow>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.customers.columns.customer}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.customers.columns.contact}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.customers.columns.documents}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.customers.columns.certification}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.customers.columns.divePasses}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.customers.columns.pending}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.customers.columns.lastCheckin}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-right text-theme-xs">
                      {es.customers.columns.actions}
                    </TableCell>
                  </TableRow>
                </TableHeader>

                <TableBody className="divey-data-table-body">
                  {isLoading ? (
                    <TableRow className="divey-data-table-row">
                      <TableCell className="divey-table-secondary-text px-5 py-6 text-theme-sm" colSpan={8}>
                        {es.customers.loading}
                      </TableCell>
                    </TableRow>
                  ) : customers.length === 0 ? (
                    <TableRow className="divey-data-table-row">
                      <TableCell className="divey-table-secondary-text px-5 py-6 text-theme-sm" colSpan={8}>
                        {es.customers.empty}
                      </TableCell>
                    </TableRow>
                  ) : (
                    customers.map((customer) => (
                      <TableRow key={customer.id} className="divey-data-table-row">
                        <TableCell className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <PersonAvatar
                              firstName={customer.firstName}
                              lastName={customer.lastName ?? undefined}
                              imageUrl={customer.avatarUrl ?? undefined}
                              size={40}
                            />
                            <div>
                              <Link
                                href={`/customers/${customer.id}`}
                                className="font-semibold text-[var(--app-text-primary)] hover:text-[var(--app-divey-teal-dark)]"
                              >
                                {customerName(customer)}
                              </Link>
                              <div className="mt-1 text-theme-xs text-[var(--app-text-muted)]">
                                {customer.documentNumber ?? "—"}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="divey-table-secondary-text px-5 py-4 text-theme-sm">
                          <div>{customer.phone ?? "—"}</div>
                          <div className="text-theme-xs text-[var(--app-text-muted)]">
                            {customer.email ?? "—"}
                          </div>
                        </TableCell>
                        <TableCell className="px-5 py-4">
                          <Badge color={customer.status === "review_required" ? "warning" : "light"}>
                            {documentSummary(customer)}
                          </Badge>
                        </TableCell>
                        <TableCell className="divey-table-secondary-text px-5 py-4 text-theme-sm">
                          {customer.certificationAgency
                            ? `${customer.certificationAgency} · ${customer.certificationLevel ?? "—"}`
                            : "—"}
                        </TableCell>
                        <TableCell className="divey-table-secondary-text px-5 py-4 text-theme-sm">
                          {customer.divePasses.length}
                        </TableCell>
                        <TableCell className="divey-table-secondary-text px-5 py-4 text-theme-sm">
                          {formatMoney(pendingTotal(customer))}
                        </TableCell>
                        <TableCell className="divey-table-secondary-text px-5 py-4 text-theme-sm">
                          {formatDate(customer.checkins[0]?.createdAt)}
                        </TableCell>
                        <TableCell className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Badge color={statusBadgeColor(customer.status)}>
                              {es.customers.statuses[customer.status]}
                            </Badge>
                            <Link
                              href={`/customers/${customer.id}`}
                              className="divey-table-action-button"
                              aria-label={`${es.customers.actions.edit}: ${customerName(customer)}`}
                            >
                              <PencilIcon />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setPendingDelete(customer)}
                              className="divey-table-action-button text-[#D64535]"
                              aria-label={`${es.customers.actions.delete}: ${customerName(customer)}`}
                            >
                              <TrashBinIcon />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={isCreateOpen} onClose={() => !isSaving && setIsCreateOpen(false)} className="max-w-[560px] p-6 lg:p-8">
        <form onSubmit={handleCreate} className="flex flex-col gap-6">
          <div>
            <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">
              {es.customers.quickCreateTitle}
            </h4>
            <p className="mt-1 text-sm text-[var(--app-text-secondary)]">
              {es.customers.quickCreateDescription}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="customer-first-name">{es.customers.firstNameLabel}</Label>
              <Input
                id="customer-first-name"
                value={quickCreate.firstName}
                onChange={(event) =>
                  setQuickCreate((current) => ({ ...current, firstName: event.target.value }))
                }
              />
            </div>
            <div>
              <Label htmlFor="customer-last-name">{es.customers.lastNameLabel}</Label>
              <Input
                id="customer-last-name"
                value={quickCreate.lastName}
                onChange={(event) =>
                  setQuickCreate((current) => ({ ...current, lastName: event.target.value }))
                }
              />
            </div>
            <div>
              <Label htmlFor="customer-document">{es.customers.documentNumberLabel}</Label>
              <Input
                id="customer-document"
                value={quickCreate.documentNumber}
                onChange={(event) =>
                  setQuickCreate((current) => ({ ...current, documentNumber: event.target.value }))
                }
              />
            </div>
            <div>
              <Label htmlFor="customer-phone">{es.customers.phoneLabel}</Label>
              <Input
                id="customer-phone"
                value={quickCreate.phone}
                onChange={(event) =>
                  setQuickCreate((current) => ({ ...current, phone: event.target.value }))
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="customer-email">{es.customers.emailLabel}</Label>
              <Input
                id="customer-email"
                type="email"
                value={quickCreate.email}
                onChange={(event) =>
                  setQuickCreate((current) => ({ ...current, email: event.target.value }))
                }
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
              {es.customers.cancel}
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? es.customers.saving : es.customers.save}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(pendingDelete)} onClose={() => !isDeleting && setPendingDelete(null)} className="max-w-[460px] p-6 lg:p-8">
        <div>
          <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">
            {es.customers.deleteDialog.title}
          </h4>
          <p className="mt-2 text-sm text-[var(--app-text-secondary)]">
            {es.customers.deleteDialog.description}
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setPendingDelete(null)}>
              {es.customers.deleteDialog.cancel}
            </Button>
            <Button type="button" className="bg-[#B83A2E] text-white hover:bg-[#9F3128]" onClick={confirmDelete} disabled={isDeleting}>
              {isDeleting ? es.customers.deleteDialog.deleting : es.customers.deleteDialog.confirm}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
