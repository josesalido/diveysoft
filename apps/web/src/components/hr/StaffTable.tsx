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

type Position = {
  id: string;
  centerId: string;
  name: string;
  description: string;
  assignedPeople: number;
  createdAt: string;
  updatedAt: string;
};

type AppUser = {
  id: string;
  centerId: string;
  firstName: string;
  lastName: string | null;
  email: string;
  active: boolean;
};

type StaffMember = {
  id: string;
  centerId: string;
  userId: string | null;
  firstName: string;
  lastName: string | null;
  avatarUrl: string | null;
  active: boolean;
  user: {
    id: string;
    email: string;
    active: boolean;
  } | null;
  positions: Position[];
  createdAt: string;
  updatedAt: string;
};

type StaffFormState = {
  id?: string;
  firstName: string;
  lastName: string;
  userId: string;
  avatarUrl: string;
  active: boolean;
  positionIds: string[];
};

const centerId =
  process.env.NEXT_PUBLIC_DEV_CENTER_ID ??
  "00000000-0000-4000-8000-000000000001";

const emptyForm: StaffFormState = {
  firstName: "",
  lastName: "",
  userId: "",
  avatarUrl: "",
  active: true,
  positionIds: [],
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
    throw new Error(es.staff.errors.operationFailed);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

function sortStaff(staff: StaffMember[]) {
  return [...staff].sort((a, b) =>
    getPersonFullName(a.firstName, a.lastName ?? undefined).localeCompare(
      getPersonFullName(b.firstName, b.lastName ?? undefined),
      "es",
    ),
  );
}

export default function StaffTable() {
  const { showToast } = useToast();
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [form, setForm] = useState<StaffFormState>(emptyForm);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [staffPendingDelete, setStaffPendingDelete] = useState<StaffMember | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const linkedUserIds = useMemo(
    () => new Set(staff.map((person) => person.userId).filter(Boolean)),
    [staff],
  );

  const userOptions = useMemo(
    () =>
      users.filter((user) => !linkedUserIds.has(user.id) || user.id === form.userId),
    [form.userId, linkedUserIds, users],
  );

  const loadData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [staffPayload, positionsPayload, usersPayload] = await Promise.all([
        fetchJson<{ staff: StaffMember[] }>(`/api/staff?centerId=${centerId}`),
        fetchJson<{ positions: Position[] }>(`/api/positions?centerId=${centerId}`),
        fetchJson<{ users: AppUser[] }>(`/api/users?centerId=${centerId}`),
      ]);

      setStaff(sortStaff(staffPayload.staff));
      setPositions(positionsPayload.positions);
      setUsers(usersPayload.users);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : es.staff.errors.loadFailed);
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

  const openEditModal = (person: StaffMember) => {
    setForm({
      id: person.id,
      firstName: person.firstName,
      lastName: person.lastName ?? "",
      userId: person.userId ?? "",
      avatarUrl: person.avatarUrl ?? "",
      active: person.active,
      positionIds: person.positions.map((position) => position.id),
    });
    setError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving) return;
    setIsModalOpen(false);
  };

  const togglePosition = (positionId: string, checked: boolean) => {
    setForm((current) => ({
      ...current,
      positionIds: checked
        ? [...new Set([...current.positionIds, positionId])]
        : current.positionIds.filter((id) => id !== positionId),
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      const payload = {
        centerId,
        userId: form.userId,
        firstName: form.firstName,
        lastName: form.lastName,
        avatarUrl: form.avatarUrl,
        active: form.active,
        positionIds: form.positionIds,
      };

      if (form.id) {
        const result = await fetchJson<{ staffMember: StaffMember }>(
          `/api/staff/${form.id}`,
          {
            method: "PUT",
            body: JSON.stringify(payload),
          },
        );
        setStaff((current) =>
          sortStaff(
            current.map((person) =>
              person.id === result.staffMember.id ? result.staffMember : person,
            ),
          ),
        );
        showToast({
          variant: "success",
          title: es.toast.successTitle,
          message: es.staff.notifications.updated,
        });
      } else {
        const result = await fetchJson<{ staffMember: StaffMember }>("/api/staff", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setStaff((current) => sortStaff([...current, result.staffMember]));
        showToast({
          variant: "success",
          title: es.toast.successTitle,
          message: es.staff.notifications.created,
        });
      }

      setIsModalOpen(false);
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.staff.errors.saveFailed;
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

  const openDeleteModal = (person: StaffMember) => {
    setStaffPendingDelete(person);
    setError(null);
  };

  const closeDeleteModal = () => {
    if (isDeleting) return;
    setStaffPendingDelete(null);
  };

  const confirmDelete = async () => {
    if (!staffPendingDelete) return;

    setError(null);
    setIsDeleting(true);

    try {
      await fetchJson<void>(`/api/staff/${staffPendingDelete.id}?centerId=${centerId}`, {
        method: "DELETE",
      });
      setStaff((current) => current.filter((person) => person.id !== staffPendingDelete.id));
      setStaffPendingDelete(null);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.staff.notifications.deleted,
      });
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : es.staff.errors.deleteFailed;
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
          <h3 className="divey-component-card-title text-base">{es.staff.title}</h3>
          <p className="mt-1 text-sm text-[var(--app-text-secondary)]">
            {es.staff.description}
          </p>
        </div>
        <AddIconButton label={es.staff.newStaff} onClick={openCreateModal} />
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
              <p className="text-sm font-medium text-[var(--app-text-secondary)]">{es.staff.loading}</p>
            </ResponsiveRecordCard>
          ) : staff.length === 0 ? (
            <ResponsiveRecordCard>
              <p className="text-sm font-medium text-[var(--app-text-secondary)]">{es.staff.empty}</p>
            </ResponsiveRecordCard>
          ) : (
            staff.map((person) => {
              const fullName = getPersonFullName(person.firstName, person.lastName ?? undefined);

              return (
                <ResponsiveRecordCard key={person.id}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <PersonAvatar
                        firstName={person.firstName}
                        lastName={person.lastName ?? undefined}
                        imageUrl={person.avatarUrl ?? undefined}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--app-text-primary)]">
                          {fullName}
                        </p>
                        {person.user?.email && (
                          <p className="mt-0.5 break-all text-xs text-[var(--app-text-secondary)]">
                            {person.user.email}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(person)}
                        className="divey-table-action-button"
                        aria-label={`${es.staff.actions.edit}: ${fullName}`}
                      >
                        <PencilIcon />
                      </button>
                      <button
                        type="button"
                        onClick={() => openDeleteModal(person)}
                        className="divey-table-action-button text-[#D64535]"
                        aria-label={`${es.staff.actions.delete}: ${fullName}`}
                      >
                        <TrashBinIcon />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    <ResponsiveRecordMeta label={es.staff.columns.positions}>
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {person.positions.map((position) => (
                          <Badge key={position.id} size="sm" color="info">
                            {position.name}
                          </Badge>
                        ))}
                      </div>
                    </ResponsiveRecordMeta>
                    <ResponsiveRecordMeta label={es.staff.columns.appAccess}>
                      <Badge size="sm" color={person.userId ? "success" : "light"}>
                        {person.userId
                          ? es.staff.appAccess.linked
                          : es.staff.appAccess.unlinked}
                      </Badge>
                    </ResponsiveRecordMeta>
                    <ResponsiveRecordMeta label={es.staff.columns.status}>
                      <Badge size="sm" color={person.active ? "success" : "error"}>
                        {person.active ? es.staff.status.active : es.staff.status.inactive}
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
            <div className="min-w-[1080px]">
              <Table>
                <TableHeader className="divey-data-table-head">
                  <TableRow>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.staff.columns.avatar}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.staff.columns.person}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.staff.columns.positions}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.staff.columns.appAccess}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">
                      {es.staff.columns.status}
                    </TableCell>
                    <TableCell isHeader className="px-5 py-3 text-right text-theme-xs">
                      {es.staff.columns.actions}
                    </TableCell>
                  </TableRow>
                </TableHeader>

                <TableBody className="divey-data-table-body">
                  {isLoading ? (
                    <TableRow className="divey-data-table-row">
                      <TableCell className="divey-table-secondary-text px-5 py-6 text-theme-sm" colSpan={6}>
                        {es.staff.loading}
                      </TableCell>
                    </TableRow>
                  ) : staff.length === 0 ? (
                    <TableRow className="divey-data-table-row">
                      <TableCell className="divey-table-secondary-text px-5 py-6 text-theme-sm" colSpan={6}>
                        {es.staff.empty}
                      </TableCell>
                    </TableRow>
                  ) : (
                    staff.map((person) => (
                      <TableRow key={person.id} className="divey-data-table-row">
                        <TableCell className="px-5 py-4 sm:px-6 text-start">
                          <PersonAvatar
                            firstName={person.firstName}
                            lastName={person.lastName ?? undefined}
                            imageUrl={person.avatarUrl ?? undefined}
                          />
                        </TableCell>
                        <TableCell className="px-4 py-4 text-start">
                          <span className="divey-table-primary-text block text-theme-sm">
                            {getPersonFullName(person.firstName, person.lastName ?? undefined)}
                          </span>
                          {person.user?.email && (
                            <span className="divey-table-secondary-text mt-0.5 block text-theme-xs">
                              {person.user.email}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-start text-theme-sm">
                          <div className="flex flex-wrap gap-1.5">
                            {person.positions.map((position) => (
                              <Badge key={position.id} size="sm" color="info">
                                {position.name}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-4 text-start text-theme-sm">
                          <Badge size="sm" color={person.userId ? "success" : "light"}>
                            {person.userId
                              ? es.staff.appAccess.linked
                              : es.staff.appAccess.unlinked}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-4 py-4 text-start text-theme-sm">
                          <Badge size="sm" color={person.active ? "success" : "error"}>
                            {person.active ? es.staff.status.active : es.staff.status.inactive}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-5 py-4 text-right text-theme-sm">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(person)}
                              className="divey-table-action-button"
                              aria-label={`${es.staff.actions.edit}: ${getPersonFullName(person.firstName, person.lastName ?? undefined)}`}
                            >
                              <PencilIcon />
                            </button>
                            <button
                              type="button"
                              onClick={() => openDeleteModal(person)}
                              className="divey-table-action-button text-[#D64535]"
                              aria-label={`${es.staff.actions.delete}: ${getPersonFullName(person.firstName, person.lastName ?? undefined)}`}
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

      <Modal isOpen={isModalOpen} onClose={closeModal} className="max-w-[820px] p-6 lg:p-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div>
            <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">
              {form.id ? es.staff.editTitle : es.staff.createTitle}
            </h4>
            <p className="mt-1 text-sm text-[var(--app-text-secondary)]">
              {es.staff.formDescription}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="staff-first-name">{es.staff.firstNameLabel}</Label>
              <Input
                id="staff-first-name"
                value={form.firstName}
                onChange={(event) => setForm((current) => ({ ...current, firstName: event.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="staff-last-name">{es.staff.lastNameLabel}</Label>
              <Input
                id="staff-last-name"
                value={form.lastName}
                onChange={(event) => setForm((current) => ({ ...current, lastName: event.target.value }))}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="staff-linked-user">{es.staff.linkedUserLabel}</Label>
              <div className="relative">
                <select
                  id="staff-linked-user"
                  value={form.userId}
                  onChange={(event) => setForm((current) => ({ ...current, userId: event.target.value }))}
                  className="h-11 w-full appearance-none rounded-lg border border-[var(--app-border-soft)] bg-transparent px-4 py-2.5 pr-11 text-sm text-[var(--app-text-primary)] shadow-theme-xs focus:border-[var(--app-divey-teal)] focus:outline-hidden focus:ring-3 focus:ring-brand-500/10"
                >
                  <option value="">{es.staff.linkedUserPlaceholder}</option>
                  {userOptions.map((user) => (
                    <option key={user.id} value={user.id}>
                      {getPersonFullName(user.firstName, user.lastName ?? undefined)} · {user.email}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[var(--app-text-muted)]">
                  <ChevronDownIcon className="h-4 w-4" />
                </span>
              </div>
            </div>
            <div>
              <Label htmlFor="staff-avatar-url">{es.staff.avatarUrlLabel}</Label>
              <Input
                id="staff-avatar-url"
                value={form.avatarUrl}
                placeholder={es.staff.avatarUrlPlaceholder}
                onChange={(event) => setForm((current) => ({ ...current, avatarUrl: event.target.value }))}
              />
            </div>
          </div>

          <div>
            <Label>{es.staff.positionsLabel}</Label>
            <div className="grid gap-3 rounded-2xl border border-[var(--app-border-soft)] bg-[#F8FCFD] p-4 sm:grid-cols-2">
              {positions.map((position) => (
                <Checkbox
                  key={position.id}
                  id={`staff-position-${position.id}`}
                  checked={form.positionIds.includes(position.id)}
                  label={position.name}
                  onChange={(checked) => togglePosition(position.id, checked)}
                />
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--app-border-soft)] bg-[#F8FCFD] p-4">
            <Checkbox
              id="staff-active"
              checked={form.active}
              label={es.staff.activeLabel}
              onChange={(checked) => setForm((current) => ({ ...current, active: checked }))}
            />
            <p className="mt-2 text-sm text-[var(--app-text-secondary)]">
              {es.staff.activeHelp}
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-[#F5BDB4] bg-[#FFE7E3] px-4 py-3 text-sm font-medium text-[#D64535]">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closeModal}>
              {es.staff.cancel}
            </Button>
            <Button size="sm" variant="primary" type="submit" disabled={isSaving}>
              {isSaving ? es.staff.saving : es.staff.save}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(staffPendingDelete)}
        onClose={closeDeleteModal}
        className="max-w-[520px] p-6 lg:p-8"
        showCloseButton={false}
      >
        <div className="flex flex-col gap-5">
          <div>
            <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">
              {es.staff.deleteDialog.title}
            </h4>
            <p className="mt-2 text-sm text-[var(--app-text-secondary)]">
              {es.staff.deleteDialog.description}
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closeDeleteModal} disabled={isDeleting}>
              {es.staff.deleteDialog.cancel}
            </Button>
            <Button
              size="sm"
              variant="primary"
              type="button"
              onClick={() => void confirmDelete()}
              disabled={isDeleting}
              className="!bg-[#A9443D] !text-white hover:!bg-[#91352F] disabled:!bg-[#D9A7A2]"
            >
              {isDeleting ? es.staff.deleteDialog.deleting : es.staff.deleteDialog.confirm}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
