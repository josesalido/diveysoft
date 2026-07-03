"use client";

import AddIconButton from "@/components/common/AddIconButton";
import {
  ResponsiveRecordCard,
  ResponsiveRecordList,
  ResponsiveRecordMeta,
} from "@/components/common/ResponsiveRecordList";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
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
  currentPriceOf,
  DivePass,
  fetchJson,
  formatMoney,
} from "./dive-pass-types";

function DivePassLabel({ divePass }: { divePass: DivePass }) {
  const color = divePass.color;

  return (
    <span
      className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-theme-xs font-medium"
      style={{
        backgroundColor: color?.bg_color ?? "#DDF5F1",
        borderColor: color?.border_color ?? "#B6E7E2",
        color: color?.text_color ?? "#0E6672",
      }}
    >
      {divePass.name}
    </span>
  );
}

export default function DivePassesList() {
  const router = useRouter();
  const { showToast } = useToast();
  const [divePasses, setDivePasses] = useState<DivePass[]>([]);
  const [quickName, setQuickName] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<DivePass | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const payload = await fetchJson<{ divePasses: DivePass[] }>(
        `/api/dive-passes?centerId=${centerId}`,
      );
      setDivePasses(payload.divePasses);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : es.divePasses.errors.loadFailed);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    void loadData();
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const openCreate = () => {
    setQuickName("");
    setError(null);
    setIsCreateOpen(true);
  };

  const closeCreate = () => {
    if (isSaving) return;
    setIsCreateOpen(false);
  };

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      const result = await fetchJson<{ divePass: DivePass }>("/api/dive-passes", {
        method: "POST",
        body: JSON.stringify({ centerId, name: quickName }),
      });
      setIsCreateOpen(false);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.divePasses.notifications.divePassCreated,
      });
      router.push(`/administration/dive-passes/${result.divePass.id}`);
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.divePasses.errors.saveFailed;
      setError(message);
      showToast({
        variant: "error",
        title: es.toast.errorTitle,
        message,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const closeDelete = () => {
    if (isDeleting) return;
    setPendingDelete(null);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    setIsDeleting(true);
    setError(null);

    try {
      await fetchJson<void>(`/api/dive-passes/${pendingDelete.id}?centerId=${centerId}`, {
        method: "DELETE",
      });
      setDivePasses((current) => current.filter((item) => item.id !== pendingDelete.id));
      setPendingDelete(null);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.divePasses.notifications.divePassDeleted,
      });
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : es.divePasses.errors.deleteFailed;
      setError(message);
      showToast({
        variant: "error",
        title: es.toast.errorTitle,
        message,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="divey-component-card">
      <div className="divey-component-card-header flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="divey-component-card-title text-base">{es.divePasses.title}</h3>
          <p className="mt-1 text-sm text-[var(--app-text-secondary)]">
            {es.divePasses.description}
          </p>
        </div>
        <AddIconButton label={es.divePasses.newDivePass} onClick={openCreate} />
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
              <p className="text-sm font-medium text-[var(--app-text-secondary)]">{es.divePasses.loading}</p>
            </ResponsiveRecordCard>
          ) : divePasses.length === 0 ? (
            <ResponsiveRecordCard>
              <p className="text-sm font-medium text-[var(--app-text-secondary)]">{es.divePasses.empty}</p>
            </ResponsiveRecordCard>
          ) : (
            divePasses.map((divePass) => {
              const currentPrice = currentPriceOf(divePass);

              return (
                <ResponsiveRecordCard key={divePass.id}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <DivePassLabel divePass={divePass} />
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Link
                        href={`/administration/dive-passes/${divePass.id}`}
                        className="divey-table-action-button"
                        aria-label={`${es.divePasses.actions.edit}: ${divePass.name}`}
                      >
                        <PencilIcon />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(divePass)}
                        className="divey-table-action-button text-[#D64535]"
                        aria-label={`${es.divePasses.actions.delete}: ${divePass.name}`}
                      >
                        <TrashBinIcon />
                      </button>
                    </div>
                  </div>
                  <div className="mt-4 space-y-3">
                    <ResponsiveRecordMeta label={es.divePasses.columns.currentPrice}>
                      {currentPrice ? formatMoney(currentPrice.priceAmount) : es.divePasses.noCurrentPrice}
                    </ResponsiveRecordMeta>
                    <ResponsiveRecordMeta label={es.divePasses.columns.addons}>
                      {divePass.addons.length}
                    </ResponsiveRecordMeta>
                  </div>
                </ResponsiveRecordCard>
              );
            })
          )}
        </ResponsiveRecordList>

        <div className="divey-data-table hidden overflow-hidden md:block">
          <div className="max-w-full overflow-x-auto">
            <div className="min-w-[860px]">
              <Table>
                <TableHeader className="divey-data-table-head">
                  <TableRow>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.divePasses.columns.divePass}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.divePasses.columns.currentPrice}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.divePasses.columns.addons}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-right text-theme-xs">
                      {es.divePasses.columns.actions}
                    </TableCell>
                  </TableRow>
                </TableHeader>

                <TableBody className="divey-data-table-body">
                  {isLoading ? (
                    <TableRow className="divey-data-table-row">
                      <TableCell className="divey-table-secondary-text px-5 py-6 text-theme-sm" colSpan={4}>
                        {es.divePasses.loading}
                      </TableCell>
                    </TableRow>
                  ) : divePasses.length === 0 ? (
                    <TableRow className="divey-data-table-row">
                      <TableCell className="divey-table-secondary-text px-5 py-6 text-theme-sm" colSpan={4}>
                        {es.divePasses.empty}
                      </TableCell>
                    </TableRow>
                  ) : (
                    divePasses.map((divePass) => {
                      const currentPrice = currentPriceOf(divePass);

                      return (
                        <TableRow key={divePass.id} className="divey-data-table-row">
                          <TableCell className="px-5 py-4 sm:px-6 text-start">
                            <DivePassLabel divePass={divePass} />
                          </TableCell>
                          <TableCell className="divey-table-secondary-text px-4 py-4 text-start text-theme-sm">
                            {currentPrice ? formatMoney(currentPrice.priceAmount) : es.divePasses.noCurrentPrice}
                          </TableCell>
                          <TableCell className="divey-table-secondary-text px-4 py-4 text-start text-theme-sm">
                            {divePass.addons.length}
                          </TableCell>
                          <TableCell className="px-5 py-4 text-right text-theme-sm">
                            <div className="flex items-center justify-end gap-2">
                              <Link
                                href={`/administration/dive-passes/${divePass.id}`}
                                className="divey-table-action-button"
                                aria-label={`${es.divePasses.actions.edit}: ${divePass.name}`}
                              >
                                <PencilIcon />
                              </Link>
                              <button
                                type="button"
                                onClick={() => setPendingDelete(divePass)}
                                className="divey-table-action-button text-[#D64535]"
                                aria-label={`${es.divePasses.actions.delete}: ${divePass.name}`}
                              >
                                <TrashBinIcon />
                              </button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={isCreateOpen} onClose={closeCreate} className="max-w-[520px] p-6 lg:p-8">
        <form onSubmit={handleCreate} className="flex flex-col gap-6">
          <div>
            <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">
              {es.divePasses.quickCreateTitle}
            </h4>
            <p className="mt-1 text-sm text-[var(--app-text-secondary)]">
              {es.divePasses.quickCreateDescription}
            </p>
          </div>

          <div>
            <Label htmlFor="dive-pass-quick-name">{es.divePasses.quickNameLabel}</Label>
            <Input
              id="dive-pass-quick-name"
              value={quickName}
              onChange={(event) => setQuickName(event.target.value)}
            />
          </div>

          {error && (
            <div className="rounded-xl border border-[#F5BDB4] bg-[#FFE7E3] px-4 py-3 text-sm font-medium text-[#D64535]">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closeCreate}>
              {es.divePasses.cancel}
            </Button>
            <Button size="sm" variant="primary" type="submit" disabled={isSaving}>
              {isSaving ? es.divePasses.saving : es.divePasses.save}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(pendingDelete)}
        onClose={closeDelete}
        className="max-w-[520px] p-6 lg:p-8"
        showCloseButton={false}
      >
        <div className="flex flex-col gap-5">
          <div>
            <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">
              {es.divePasses.deleteDialog.title}
            </h4>
            <p className="mt-2 text-sm text-[var(--app-text-secondary)]">
              {es.divePasses.deleteDialog.description}
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closeDelete} disabled={isDeleting}>
              {es.divePasses.deleteDialog.cancel}
            </Button>
            <Button
              size="sm"
              variant="primary"
              type="button"
              onClick={() => void confirmDelete()}
              disabled={isDeleting}
              className="!bg-[#A9443D] !text-white hover:!bg-[#91352F] disabled:!bg-[#D9A7A2]"
            >
              {isDeleting ? es.divePasses.deleteDialog.deleting : es.divePasses.deleteDialog.confirm}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
