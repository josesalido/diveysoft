"use client";

import AddIconButton from "@/components/common/AddIconButton";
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
import { useToast } from "@/components/ui/toast/ToastProvider";
import { PencilIcon, TrashBinIcon } from "@/icons";
import { es } from "@/i18n/es";
import { apiRequestUrl } from "@/lib/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import { FormEvent, useEffect, useState } from "react";

type Position = {
  id: string;
  centerId: string;
  name: string;
  description: string;
  assignedPeople: number;
  createdAt: string;
  updatedAt: string;
};

type PositionFormState = {
  id?: string;
  name: string;
  description: string;
};

const centerId =
  process.env.NEXT_PUBLIC_DEV_CENTER_ID ??
  "00000000-0000-4000-8000-000000000001";

const emptyForm: PositionFormState = {
  name: "",
  description: "",
};

async function fetchJson<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(apiRequestUrl(path), {
    ...options,
    headers: {
      "content-type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    await response.json().catch(() => null);
    throw new Error(es.positions.errors.operationFailed);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

function sortPositions(positions: Position[]) {
  return [...positions].sort((a, b) => a.name.localeCompare(b.name, "es"));
}

export default function PositionsTable() {
  const { showToast } = useToast();
  const [positions, setPositions] = useState<Position[]>([]);
  const [form, setForm] = useState<PositionFormState>(emptyForm);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [positionPendingDelete, setPositionPendingDelete] = useState<Position | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const payload = await fetchJson<{ positions: Position[] }>(
        `/api/positions?centerId=${centerId}`,
      );
      setPositions(payload.positions);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : es.positions.errors.loadFailed);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    void loadData();
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const openCreateModal = () => {
    setForm(emptyForm);
    setError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (position: Position) => {
    setForm({
      id: position.id,
      name: position.name,
      description: position.description,
    });
    setError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving) return;
    setIsModalOpen(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      const payload = {
        centerId,
        name: form.name,
        description: form.description,
      };

      if (form.id) {
        const result = await fetchJson<{ position: Position }>(
          `/api/positions/${form.id}`,
          {
            method: "PUT",
            body: JSON.stringify(payload),
          },
        );
        setPositions((current) =>
          current.map((position) =>
            position.id === result.position.id ? result.position : position,
          ),
        );
        showToast({
          variant: "success",
          title: es.toast.successTitle,
          message: es.positions.notifications.updated,
        });
      } else {
        const result = await fetchJson<{ position: Position }>("/api/positions", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setPositions((current) => sortPositions([...current, result.position]));
        showToast({
          variant: "success",
          title: es.toast.successTitle,
          message: es.positions.notifications.created,
        });
      }

      setIsModalOpen(false);
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.positions.errors.saveFailed;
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

  const openDeleteModal = (position: Position) => {
    setPositionPendingDelete(position);
    setError(null);
  };

  const closeDeleteModal = () => {
    if (isDeleting) return;
    setPositionPendingDelete(null);
  };

  const confirmDelete = async () => {
    if (!positionPendingDelete) return;

    setError(null);
    setIsDeleting(true);

    try {
      await fetchJson<void>(
        `/api/positions/${positionPendingDelete.id}?centerId=${centerId}`,
        { method: "DELETE" },
      );
      setPositions((current) =>
        current.filter((position) => position.id !== positionPendingDelete.id),
      );
      setPositionPendingDelete(null);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.positions.notifications.deleted,
      });
    } catch (deleteError) {
      const message =
        deleteError instanceof Error ? deleteError.message : es.positions.errors.deleteFailed;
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
          <h3 className="divey-component-card-title text-base">{es.positions.title}</h3>
          <p className="mt-1 text-sm text-[var(--app-text-secondary)]">
            {es.positions.description}
          </p>
        </div>
        <AddIconButton label={es.positions.newPosition} onClick={openCreateModal} />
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
              <p className="text-sm font-medium text-[var(--app-text-secondary)]">{es.positions.loading}</p>
            </ResponsiveRecordCard>
          ) : positions.length === 0 ? (
            <ResponsiveRecordCard>
              <p className="text-sm font-medium text-[var(--app-text-secondary)]">{es.positions.empty}</p>
            </ResponsiveRecordCard>
          ) : (
            positions.map((position) => (
              <ResponsiveRecordCard key={position.id}>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--app-text-primary)]">{position.name}</p>
                    <p className="mt-1 text-sm text-[var(--app-text-secondary)]">{position.description}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(position)}
                      className="divey-table-action-button"
                      aria-label={`${es.positions.actions.edit}: ${position.name}`}
                    >
                      <PencilIcon />
                    </button>
                    <button
                      type="button"
                      onClick={() => openDeleteModal(position)}
                      className="divey-table-action-button text-[#D64535]"
                      aria-label={`${es.positions.actions.delete}: ${position.name}`}
                    >
                      <TrashBinIcon />
                    </button>
                  </div>
                </div>
                <div className="mt-4">
                  <ResponsiveRecordMeta label={es.positions.columns.assignedPeople}>
                    <Badge size="sm" color="primary">
                      {position.assignedPeople}
                    </Badge>
                  </ResponsiveRecordMeta>
                </div>
              </ResponsiveRecordCard>
            ))
          )}
        </ResponsiveRecordList>

        <div className="divey-data-table hidden overflow-hidden md:block">
          <div className="max-w-full overflow-x-auto">
            <div className="min-w-[980px]">
              <Table>
                <TableHeader className="divey-data-table-head">
                  <TableRow>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.positions.columns.position}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.positions.columns.description}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.positions.columns.assignedPeople}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-right text-theme-xs">
                      {es.positions.columns.actions}
                    </TableCell>
                  </TableRow>
                </TableHeader>

                <TableBody className="divey-data-table-body">
                  {isLoading ? (
                    <TableRow className="divey-data-table-row">
                      <TableCell className="divey-table-secondary-text px-5 py-6 text-theme-sm" colSpan={4}>
                        {es.positions.loading}
                      </TableCell>
                    </TableRow>
                  ) : positions.length === 0 ? (
                    <TableRow className="divey-data-table-row">
                      <TableCell className="divey-table-secondary-text px-5 py-6 text-theme-sm" colSpan={4}>
                        {es.positions.empty}
                      </TableCell>
                    </TableRow>
                  ) : (
                    positions.map((position) => (
                      <TableRow key={position.id} className="divey-data-table-row">
                        <TableCell className="px-5 py-4 sm:px-6 text-start">
                          <span className="divey-table-primary-text block text-theme-sm">
                            {position.name}
                          </span>
                        </TableCell>
                        <TableCell className="divey-table-secondary-text px-4 py-4 text-start text-theme-sm">
                          {position.description}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-start text-theme-sm">
                          <Badge size="sm" color="primary">
                            {position.assignedPeople}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-5 py-4 text-right text-theme-sm">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(position)}
                              className="divey-table-action-button"
                              aria-label={`${es.positions.actions.edit}: ${position.name}`}
                            >
                              <PencilIcon />
                            </button>
                            <button
                              type="button"
                              onClick={() => openDeleteModal(position)}
                              className="divey-table-action-button text-[#D64535]"
                              aria-label={`${es.positions.actions.delete}: ${position.name}`}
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

      <Modal isOpen={isModalOpen} onClose={closeModal} className="max-w-[720px] p-6 lg:p-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div>
            <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">
              {form.id ? es.positions.editTitle : es.positions.createTitle}
            </h4>
            <p className="mt-1 text-sm text-[var(--app-text-secondary)]">
              {es.positions.formDescription}
            </p>
          </div>

          <div>
            <Label htmlFor="position-name">{es.positions.nameLabel}</Label>
            <Input
              id="position-name"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            />
          </div>

          <div>
            <Label htmlFor="position-description">{es.positions.descriptionLabel}</Label>
            <textarea
              id="position-description"
              rows={4}
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
              className="w-full rounded-lg border border-[var(--app-border-soft)] bg-transparent px-4 py-2.5 text-sm text-[var(--app-text-primary)] shadow-theme-xs focus:border-[var(--app-divey-teal)] focus:outline-hidden focus:ring-3 focus:ring-brand-500/10"
            />
            <p className="mt-2 text-sm text-[var(--app-text-secondary)]">
              {es.positions.assignedPeopleHelp}
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-[#F5BDB4] bg-[#FFE7E3] px-4 py-3 text-sm font-medium text-[#D64535]">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closeModal}>
              {es.positions.cancel}
            </Button>
            <Button size="sm" variant="primary" type="submit" disabled={isSaving}>
              {isSaving ? es.positions.saving : es.positions.save}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(positionPendingDelete)}
        onClose={closeDeleteModal}
        className="max-w-[520px] p-6 lg:p-8"
        showCloseButton={false}
      >
        <div className="flex flex-col gap-5">
          <div>
            <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">
              {es.positions.deleteDialog.title}
            </h4>
            <p className="mt-2 text-sm text-[var(--app-text-secondary)]">
              {es.positions.deleteDialog.description}
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closeDeleteModal} disabled={isDeleting}>
              {es.positions.deleteDialog.cancel}
            </Button>
            <Button
              size="sm"
              variant="primary"
              type="button"
              onClick={() => void confirmDelete()}
              disabled={isDeleting}
              className="!bg-[#A9443D] !text-white hover:!bg-[#91352F] disabled:!bg-[#D9A7A2]"
            >
              {isDeleting ? es.positions.deleteDialog.deleting : es.positions.deleteDialog.confirm}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
