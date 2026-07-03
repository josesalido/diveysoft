"use client";

import PersonAvatar, { getPersonFullName } from "@/components/common/PersonAvatar";
import AddIconButton from "@/components/common/AddIconButton";
import {
  ResponsiveRecordCard,
  ResponsiveRecordList,
  ResponsiveRecordMeta,
} from "@/components/common/ResponsiveRecordList";
import Checkbox from "@/components/form/input/Checkbox";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { ChevronDownIcon, PencilIcon, TrashBinIcon } from "@/icons";
import { es } from "@/i18n/es";
import { apiRequestUrl } from "@/lib/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import { FormEvent, useEffect, useMemo, useState } from "react";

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

type AppUser = {
  id: string;
  centerId: string;
  roleId: string;
  firstName: string;
  lastName: string | null;
  email: string;
  avatarUrl: string | null;
  lastAccessAt: string | null;
  active: boolean;
  role: {
    id: string;
    name: string;
    colorId: string;
    color: RoleColor | null;
  } | null;
  createdAt: string;
  updatedAt: string;
};

type UserFormState = {
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  roleId: string;
  avatarUrl: string;
  active: boolean;
};

const centerId =
  process.env.NEXT_PUBLIC_DEV_CENTER_ID ??
  "00000000-0000-4000-8000-000000000001";

const emptyForm: UserFormState = {
  firstName: "",
  lastName: "",
  email: "",
  roleId: "",
  avatarUrl: "",
  active: true,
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
    throw new Error(es.users.errors.operationFailed);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

function RoleBadge({ role }: { role: AppUser["role"] }) {
  if (!role) return null;

  return (
    <span
      className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-theme-xs font-medium"
      style={{
        backgroundColor: role.color?.bg_color ?? "#DDF5F1",
        borderColor: role.color?.border_color ?? "#B6E7E2",
        color: role.color?.text_color ?? "#0E6672",
      }}
    >
      {role.name}
    </span>
  );
}

function sortUsers(users: AppUser[]) {
  return [...users].sort((a, b) =>
    getPersonFullName(a.firstName, a.lastName ?? "").localeCompare(
      getPersonFullName(b.firstName, b.lastName ?? ""),
      "es",
    ),
  );
}

function formatLastAccess(lastAccessAt: string | null) {
  if (!lastAccessAt) return es.users.lastAccessEmpty;

  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(lastAccessAt));
}

export default function UsersTable() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [roles, setRoles] = useState<PermissionRole[]>([]);
  const [form, setForm] = useState<UserFormState>(emptyForm);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userPendingDelete, setUserPendingDelete] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const roleOptions = useMemo(
    () => roles.map((role) => ({ value: role.id, label: role.name })),
    [roles],
  );

  const loadData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [usersPayload, rolesPayload] = await Promise.all([
        fetchJson<{ users: AppUser[] }>(`/api/users?centerId=${centerId}`),
        fetchJson<{ roles: PermissionRole[] }>(`/api/roles?centerId=${centerId}`),
      ]);

      setUsers(sortUsers(usersPayload.users));
      setRoles(rolesPayload.roles);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : es.users.errors.loadFailed);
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
    setForm({ ...emptyForm, roleId: roles[0]?.id ?? "" });
    setError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (user: AppUser) => {
    setForm({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName ?? "",
      email: user.email,
      roleId: user.roleId,
      avatarUrl: user.avatarUrl ?? "",
      active: user.active,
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
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        roleId: form.roleId || roles[0]?.id,
        avatarUrl: form.avatarUrl,
        active: form.active,
      };

      if (form.id) {
        const result = await fetchJson<{ user: AppUser }>(`/api/users/${form.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setUsers((current) =>
          sortUsers(current.map((user) => (user.id === result.user.id ? result.user : user))),
        );
        showToast({
          variant: "success",
          title: es.toast.successTitle,
          message: es.users.notifications.updated,
        });
      } else {
        const result = await fetchJson<{ user: AppUser }>("/api/users", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setUsers((current) => sortUsers([...current, result.user]));
        showToast({
          variant: "success",
          title: es.toast.successTitle,
          message: es.users.notifications.created,
        });
      }

      setIsModalOpen(false);
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.users.errors.saveFailed;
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

  const openDeleteModal = (user: AppUser) => {
    setUserPendingDelete(user);
    setError(null);
  };

  const closeDeleteModal = () => {
    if (isDeleting) return;
    setUserPendingDelete(null);
  };

  const confirmDelete = async () => {
    if (!userPendingDelete) return;

    setError(null);
    setIsDeleting(true);

    try {
      await fetchJson<void>(`/api/users/${userPendingDelete.id}?centerId=${centerId}`, {
        method: "DELETE",
      });
      setUsers((current) => current.filter((user) => user.id !== userPendingDelete.id));
      setUserPendingDelete(null);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.users.notifications.deleted,
      });
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : es.users.errors.deleteFailed;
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
          <h3 className="divey-component-card-title text-base">{es.users.title}</h3>
          <p className="mt-1 text-sm text-[var(--app-text-secondary)]">
            {es.users.description}
          </p>
        </div>
        <AddIconButton label={es.users.newUser} onClick={openCreateModal} />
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
              <p className="text-sm font-medium text-[var(--app-text-secondary)]">{es.users.loading}</p>
            </ResponsiveRecordCard>
          ) : users.length === 0 ? (
            <ResponsiveRecordCard>
              <p className="text-sm font-medium text-[var(--app-text-secondary)]">{es.users.empty}</p>
            </ResponsiveRecordCard>
          ) : (
            users.map((user) => {
              const fullName = getPersonFullName(user.firstName, user.lastName ?? undefined);

              return (
                <ResponsiveRecordCard key={user.id}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <PersonAvatar
                        firstName={user.firstName}
                        lastName={user.lastName ?? undefined}
                        imageUrl={user.avatarUrl ?? undefined}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--app-text-primary)]">
                          {fullName}
                        </p>
                        <p className="mt-0.5 break-all text-xs text-[var(--app-text-secondary)]">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(user)}
                        className="divey-table-action-button"
                        aria-label={`${es.users.actions.edit}: ${fullName}`}
                      >
                        <PencilIcon />
                      </button>
                      <button
                        type="button"
                        onClick={() => openDeleteModal(user)}
                        className="divey-table-action-button text-[#D64535]"
                        aria-label={`${es.users.actions.delete}: ${fullName}`}
                      >
                        <TrashBinIcon />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    <ResponsiveRecordMeta label={es.users.columns.role}>
                      <RoleBadge role={user.role} />
                    </ResponsiveRecordMeta>
                    <ResponsiveRecordMeta label={es.users.columns.lastAccess}>
                      {formatLastAccess(user.lastAccessAt)}
                    </ResponsiveRecordMeta>
                    <ResponsiveRecordMeta label={es.users.columns.status}>
                      <Badge size="sm" color={user.active ? "success" : "error"}>
                        {user.active ? es.users.status.active : es.users.status.inactive}
                      </Badge>
                    </ResponsiveRecordMeta>
                  </div>
                </ResponsiveRecordCard>
              );
            })
          )}
        </ResponsiveRecordList>

        <div className="divey-data-table hidden overflow-hidden md:block">
          <div className="max-w-full overflow-x-auto">
            <div className="min-w-[1040px]">
              <Table>
                <TableHeader className="divey-data-table-head">
                  <TableRow>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.users.columns.avatar}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.users.columns.user}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.users.columns.role}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.users.columns.lastAccess}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.users.columns.status}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-right text-theme-xs">
                      {es.users.columns.actions}
                    </TableCell>
                  </TableRow>
                </TableHeader>

                <TableBody className="divey-data-table-body">
                  {isLoading ? (
                    <TableRow className="divey-data-table-row">
                      <TableCell className="divey-table-secondary-text px-5 py-6 text-theme-sm" colSpan={6}>
                        {es.users.loading}
                      </TableCell>
                    </TableRow>
                  ) : users.length === 0 ? (
                    <TableRow className="divey-data-table-row">
                      <TableCell className="divey-table-secondary-text px-5 py-6 text-theme-sm" colSpan={6}>
                        {es.users.empty}
                      </TableCell>
                    </TableRow>
                  ) : (
                    users.map((user) => (
                      <TableRow key={user.id} className="divey-data-table-row">
                        <TableCell className="px-5 py-4 sm:px-6 text-start">
                          <PersonAvatar
                            firstName={user.firstName}
                            lastName={user.lastName ?? undefined}
                            imageUrl={user.avatarUrl ?? undefined}
                          />
                        </TableCell>
                        <TableCell className="px-4 py-4 text-start">
                          <span className="divey-table-primary-text block text-theme-sm">
                            {getPersonFullName(user.firstName, user.lastName ?? undefined)}
                          </span>
                          <span className="divey-table-secondary-text mt-0.5 block text-theme-xs">
                            {user.email}
                          </span>
                        </TableCell>
                        <TableCell className="px-4 py-4 text-start text-theme-sm">
                          <RoleBadge role={user.role} />
                        </TableCell>
                        <TableCell className="divey-table-secondary-text px-4 py-4 text-start text-theme-sm">
                          {formatLastAccess(user.lastAccessAt)}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-start text-theme-sm">
                          <Badge size="sm" color={user.active ? "success" : "error"}>
                            {user.active ? es.users.status.active : es.users.status.inactive}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-5 py-4 text-right text-theme-sm">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(user)}
                              className="divey-table-action-button"
                              aria-label={`${es.users.actions.edit}: ${getPersonFullName(user.firstName, user.lastName ?? undefined)}`}
                            >
                              <PencilIcon />
                            </button>
                            <button
                              type="button"
                              onClick={() => openDeleteModal(user)}
                              className="divey-table-action-button text-[#D64535]"
                              aria-label={`${es.users.actions.delete}: ${getPersonFullName(user.firstName, user.lastName ?? undefined)}`}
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
              {form.id ? es.users.editTitle : es.users.createTitle}
            </h4>
            <p className="mt-1 text-sm text-[var(--app-text-secondary)]">
              {es.users.formDescription}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="user-first-name">{es.users.firstNameLabel}</Label>
              <Input
                id="user-first-name"
                value={form.firstName}
                placeholder={es.users.firstNamePlaceholder}
                onChange={(event) => setForm((current) => ({ ...current, firstName: event.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="user-last-name">{es.users.lastNameLabel}</Label>
              <Input
                id="user-last-name"
                value={form.lastName}
                placeholder={es.users.lastNamePlaceholder}
                onChange={(event) => setForm((current) => ({ ...current, lastName: event.target.value }))}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="user-email">{es.users.emailLabel}</Label>
              <Input
                id="user-email"
                type="email"
                value={form.email}
                placeholder={es.users.emailPlaceholder}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="user-role">{es.users.roleLabel}</Label>
              <div className="relative">
                <select
                  id="user-role"
                  value={form.roleId}
                  onChange={(event) => setForm((current) => ({ ...current, roleId: event.target.value }))}
                  className="h-11 w-full appearance-none rounded-lg border border-[var(--app-border-soft)] bg-transparent px-4 py-2.5 pr-11 text-sm text-[var(--app-text-primary)] shadow-theme-xs focus:border-[var(--app-divey-teal)] focus:outline-hidden focus:ring-3 focus:ring-brand-500/10"
                >
                  <option value="" disabled>
                    {es.users.rolePlaceholder}
                  </option>
                  {roleOptions.map((role) => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[var(--app-text-muted)]">
                  <ChevronDownIcon className="h-4 w-4" />
                </span>
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="user-avatar-url">{es.users.avatarUrlLabel}</Label>
            <Input
              id="user-avatar-url"
              value={form.avatarUrl}
              placeholder={es.users.avatarUrlPlaceholder}
              onChange={(event) => setForm((current) => ({ ...current, avatarUrl: event.target.value }))}
            />
          </div>

          <div className="rounded-2xl border border-[var(--app-border-soft)] bg-[#F8FCFD] p-4">
            <Checkbox
              id="user-active"
              checked={form.active}
              label={es.users.activeLabel}
              onChange={(checked) => setForm((current) => ({ ...current, active: checked }))}
            />
            <p className="mt-2 text-sm text-[var(--app-text-secondary)]">
              {es.users.activeHelp}
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-[#F5BDB4] bg-[#FFE7E3] px-4 py-3 text-sm font-medium text-[#D64535]">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closeModal}>
              {es.users.cancel}
            </Button>
            <Button size="sm" variant="primary" type="submit" disabled={isSaving}>
              {isSaving ? es.users.saving : es.users.save}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(userPendingDelete)}
        onClose={closeDeleteModal}
        className="max-w-[520px] p-6 lg:p-8"
        showCloseButton={false}
      >
        <div className="flex flex-col gap-5">
          <div>
            <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">
              {es.users.deleteDialog.title}
            </h4>
            <p className="mt-2 text-sm text-[var(--app-text-secondary)]">
              {es.users.deleteDialog.description}
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closeDeleteModal} disabled={isDeleting}>
              {es.users.deleteDialog.cancel}
            </Button>
            <Button
              size="sm"
              variant="primary"
              type="button"
              onClick={() => void confirmDelete()}
              disabled={isDeleting}
              className="!bg-[#A9443D] !text-white hover:!bg-[#91352F] disabled:!bg-[#D9A7A2]"
            >
              {isDeleting ? es.users.deleteDialog.deleting : es.users.deleteDialog.confirm}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
