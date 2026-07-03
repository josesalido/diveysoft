"use client";

import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import AddIconButton from "@/components/common/AddIconButton";
import ColorPicker from "@/components/common/ColorPicker";
import {
  ResponsiveRecordCard,
  ResponsiveRecordList,
  ResponsiveRecordMeta,
} from "@/components/common/ResponsiveRecordList";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { PencilIcon, TrashBinIcon } from "@/icons";
import { es, getRoleColorLabel } from "@/i18n/es";
import { apiRequestUrl } from "@/lib/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import { FormEvent, useEffect, useState } from "react";

type RoleColor = {
  id: string;
  bg_color: string;
  text_color: string;
  border_color: string;
  sort_order: number;
};

type PermissionRole = {
  id: string;
  centerId: string;
  name: string;
  colorId: string;
  color: RoleColor | null;
  createdAt: string;
  updatedAt: string;
};

type RoleFormState = {
  id?: string;
  name: string;
  colorId: string;
};

const centerId =
  process.env.NEXT_PUBLIC_DEV_CENTER_ID ??
  "00000000-0000-4000-8000-000000000001";

const emptyForm: RoleFormState = {
  name: "",
  colorId: "",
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
    throw new Error(es.roles.errors.operationFailed);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

function RoleLabel({ role }: { role: PermissionRole }) {
  const color = role.color;

  return (
    <span
      className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-theme-xs font-medium"
      style={{
        backgroundColor: color?.bg_color ?? "#DDF5F1",
        borderColor: color?.border_color ?? "#B6E7E2",
        color: color?.text_color ?? "#0E6672",
      }}
    >
      {role.name}
    </span>
  );
}

export default function RolesTable() {
  const { showToast } = useToast();
  const [roles, setRoles] = useState<PermissionRole[]>([]);
  const [colors, setColors] = useState<RoleColor[]>([]);
  const [form, setForm] = useState<RoleFormState>(emptyForm);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rolePendingDelete, setRolePendingDelete] = useState<PermissionRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [colorsPayload, rolesPayload] = await Promise.all([
        fetchJson<{ colors: RoleColor[] }>("/api/role-colors"),
        fetchJson<{ roles: PermissionRole[] }>(`/api/roles?centerId=${centerId}`),
      ]);

      setColors(colorsPayload.colors);
      setRoles(rolesPayload.roles);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : es.roles.errors.loadFailed);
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
    setForm({ ...emptyForm, colorId: colors[0]?.id ?? "" });
    setError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (role: PermissionRole) => {
    setForm({ id: role.id, name: role.name, colorId: role.colorId });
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
        colorId: form.colorId || colors[0]?.id,
      };

      if (form.id) {
        const result = await fetchJson<{ role: PermissionRole }>(
          `/api/roles/${form.id}`,
          {
            method: "PUT",
            body: JSON.stringify(payload),
          },
        );
        setRoles((current) =>
          current.map((role) => (role.id === result.role.id ? result.role : role)),
        );
        showToast({
          variant: "success",
          title: es.toast.successTitle,
          message: es.roles.notifications.updated,
        });
      } else {
        const result = await fetchJson<{ role: PermissionRole }>("/api/roles", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setRoles((current) => [...current, result.role].sort((a, b) => a.name.localeCompare(b.name)));
        showToast({
          variant: "success",
          title: es.toast.successTitle,
          message: es.roles.notifications.created,
        });
      }

      setIsModalOpen(false);
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.roles.errors.saveFailed;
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

  const openDeleteModal = (role: PermissionRole) => {
    setRolePendingDelete(role);
    setError(null);
  };

  const closeDeleteModal = () => {
    if (isDeleting) return;
    setRolePendingDelete(null);
  };

  const confirmDelete = async () => {
    if (!rolePendingDelete) return;

    setError(null);
    setIsDeleting(true);

    try {
      await fetchJson<void>(`/api/roles/${rolePendingDelete.id}?centerId=${centerId}`, {
        method: "DELETE",
      });
      setRoles((current) => current.filter((item) => item.id !== rolePendingDelete.id));
      setRolePendingDelete(null);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.roles.notifications.deleted,
      });
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : es.roles.errors.deleteFailed;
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
          <h3 className="divey-component-card-title text-base">{es.roles.title}</h3>
          <p className="mt-1 text-sm text-[var(--app-text-secondary)]">
            {es.roles.description}
          </p>
        </div>
        <AddIconButton label={es.roles.newRole} onClick={openCreateModal} />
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
              <p className="text-sm font-medium text-[var(--app-text-secondary)]">{es.roles.loading}</p>
            </ResponsiveRecordCard>
          ) : (
            roles.map((role) => (
              <ResponsiveRecordCard key={role.id}>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <RoleLabel role={role} />
                    <p className="mt-2 text-sm text-[var(--app-text-secondary)]">
                      {es.roles.pendingPermissions}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(role)}
                      className="divey-table-action-button"
                      aria-label={`${es.roles.actions.edit}: ${role.name}`}
                    >
                      <PencilIcon />
                    </button>
                    <button
                      type="button"
                      onClick={() => openDeleteModal(role)}
                      className="divey-table-action-button text-[#D64535]"
                      aria-label={`${es.roles.actions.delete}: ${role.name}`}
                    >
                      <TrashBinIcon />
                    </button>
                  </div>
                </div>
                <div className="mt-4">
                  <ResponsiveRecordMeta label={es.roles.columns.permissions}>
                    {es.roles.pendingPermissions}
                  </ResponsiveRecordMeta>
                </div>
              </ResponsiveRecordCard>
            ))
          )}
        </ResponsiveRecordList>

        <div className="divey-data-table hidden overflow-hidden md:block">
          <div className="max-w-full overflow-x-auto">
            <div className="min-w-[940px]">
              <Table>
                <TableHeader className="divey-data-table-head">
                  <TableRow>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.roles.columns.role}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.roles.columns.permissions}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-right text-theme-xs">
                      {es.roles.columns.actions}
                    </TableCell>
                  </TableRow>
                </TableHeader>

                <TableBody className="divey-data-table-body">
                  {isLoading ? (
                    <TableRow className="divey-data-table-row">
                      <TableCell className="divey-table-secondary-text px-5 py-6 text-theme-sm" colSpan={3}>
                        {es.roles.loading}
                      </TableCell>
                    </TableRow>
                  ) : (
                    roles.map((role) => (
                      <TableRow key={role.id} className="divey-data-table-row">
                        <TableCell className="px-5 py-4 sm:px-6 text-start">
                          <RoleLabel role={role} />
                        </TableCell>
                        <TableCell className="divey-table-secondary-text px-4 py-4 text-start text-theme-sm">
                          {es.roles.pendingPermissions}
                        </TableCell>
                        <TableCell className="px-5 py-4 text-right text-theme-sm">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(role)}
                              className="divey-table-action-button"
                              aria-label={`${es.roles.actions.edit}: ${role.name}`}
                            >
                              <PencilIcon />
                            </button>
                            <button
                              type="button"
                              onClick={() => openDeleteModal(role)}
                              className="divey-table-action-button text-[#D64535]"
                              aria-label={`${es.roles.actions.delete}: ${role.name}`}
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

      <Modal isOpen={isModalOpen} onClose={closeModal} className="max-w-[760px] p-6 lg:p-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div>
            <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">
              {form.id ? es.roles.editTitle : es.roles.createTitle}
            </h4>
            <p className="mt-1 text-sm text-[var(--app-text-secondary)]">
              {es.roles.formDescription}
            </p>
          </div>

          <div>
            <Label htmlFor="role-name">{es.roles.nameLabel}</Label>
            <Input
              id="role-name"
              value={form.name}
              placeholder={es.roles.namePlaceholder}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            />
          </div>

          <div>
            <Label>{es.roles.colorLabel}</Label>
            <ColorPicker
              colors={colors}
              value={form.colorId || colors[0]?.id || ""}
              onChange={(nextColorId) => setForm((current) => ({ ...current, colorId: nextColorId }))}
              getLabel={getRoleColorLabel}
              ariaLabel={es.roles.colorLabel}
            />
          </div>

          <div className="rounded-2xl border border-[var(--app-border-soft)] bg-[#F8FCFD] p-4">
            <p className="text-sm font-semibold text-[var(--app-text-primary)]">
              {es.roles.permissionsTitle}
            </p>
            <p className="mt-1 text-sm text-[var(--app-text-secondary)]">
              {es.roles.permissionsDescription}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {es.roles.staticPermissionGroups.map((permission) => (
                <span
                  key={permission}
                  className="rounded-full border border-[var(--app-border-soft)] bg-white px-3 py-1 text-theme-xs font-medium text-[var(--app-text-secondary)]"
                >
                  {permission}
                </span>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-[#F5BDB4] bg-[#FFE7E3] px-4 py-3 text-sm font-medium text-[#D64535]">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closeModal}>
              {es.roles.cancel}
            </Button>
            <Button size="sm" variant="primary" type="submit" disabled={isSaving}>
              {isSaving ? es.roles.saving : es.roles.save}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(rolePendingDelete)}
        onClose={closeDeleteModal}
        className="max-w-[520px] p-6 lg:p-8"
        showCloseButton={false}
      >
        <div className="flex flex-col gap-5">
          <div>
            <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">
              {es.roles.deleteDialog.title}
            </h4>
            <p className="mt-2 text-sm text-[var(--app-text-secondary)]">
              {es.roles.deleteDialog.description}
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closeDeleteModal} disabled={isDeleting}>
              {es.roles.deleteDialog.cancel}
            </Button>
            <Button
              size="sm"
              variant="primary"
              type="button"
              onClick={() => void confirmDelete()}
              disabled={isDeleting}
              className="!bg-[#A9443D] !text-white hover:!bg-[#91352F] disabled:!bg-[#D9A7A2]"
            >
              {isDeleting ? es.roles.deleteDialog.deleting : es.roles.deleteDialog.confirm}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
