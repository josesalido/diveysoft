"use client";

/* eslint-disable @next/next/no-img-element */

import AddIconButton from "@/components/common/AddIconButton";
import PersonAvatar from "@/components/common/PersonAvatar";
import Badge from "@/components/ui/badge/Badge";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { PencilIcon, TrashBinIcon } from "@/icons";
import { es } from "@/i18n/es";
import { apiRequestUrl, resolveApiBaseUrl } from "@/lib/api";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

export type BoatStatus = "operational" | "maintenance" | "inactive";
export type BoatCapacityBasis = "people_total" | "passengers_only";
export type BoatChecklistStatus = "ok" | "review" | "critical" | "unknown";

export type BoatDocument = {
  id: string;
  centerId: string;
  boatId: string;
  documentTypeKey: string;
  name: string;
  fileUrl: string | null;
  issueDate: string | null;
  expiresAt: string | null;
  alertEnabled: boolean;
  alertDaysBefore: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type BoatChecklistItem = {
  id: string;
  centerId: string;
  boatId: string;
  itemKey: string | null;
  name: string;
  categoryKey: string;
  status: BoatChecklistStatus;
  notes: string;
  lastCheckedAt: string | null;
  nextCheckAt: string | null;
  custom: boolean;
  createdAt: string;
  updatedAt: string;
};

export type BoatMaintenanceRecord = {
  id: string;
  centerId: string;
  boatId: string;
  title: string;
  maintenanceTypeKey: string;
  performedAt: string;
  provider: string;
  costAmount: number | null;
  engineHours: number | null;
  nextDueAt: string | null;
  nextDueEngineHours: number | null;
  attachmentUrl: string | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type BoatFuelLog = {
  id: string;
  centerId: string;
  boatId: string;
  purchasedAt: string;
  liters: number;
  unitPrice: number | null;
  totalAmount: number | null;
  provider: string;
  engineHours: number | null;
  receiptUrl: string | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type BoatStaffRequirement = {
  centerId: string;
  boatId: string;
  positionId: string;
  requiredCount: number;
  position: {
    id: string;
    centerId: string;
    name: string;
    description: string;
    assignedPeople: number;
    createdAt: string;
    updatedAt: string;
  } | null;
};

export type BoatEngineHourReading = {
  id: string;
  centerId: string;
  boatId: string;
  readAt: string;
  hours: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type BoatStaffAssignment = {
  id: string;
  centerId: string;
  boatId: string;
  staffId: string;
  primarySkipper: boolean;
  notes: string;
  staff: {
    id: string;
    centerId: string;
    userId: string | null;
    firstName: string;
    lastName: string | null;
    avatarUrl: string | null;
    active: boolean;
    createdAt: string;
    updatedAt: string;
  } | null;
  createdAt: string;
  updatedAt: string;
};

export type Boat = {
  id: string;
  centerId: string;
  name: string;
  photoUrl: string | null;
  registrationNumber: string;
  registrationList: string;
  status: BoatStatus;
  homePort: string;
  mooringLocation: string;
  lengthM: number | null;
  beamM: number | null;
  engineCount: number;
  enginePowerHp: number | null;
  fuelTankLiters: number | null;
  currentEngineHours: number | null;
  capacityBasis: BoatCapacityBasis;
  authorizedPeopleTotal: number | null;
  authorizedPassengers: number | null;
  requiredCrewCount: number;
  notes: string;
  documents: BoatDocument[];
  checklistItems: BoatChecklistItem[];
  maintenanceRecords: BoatMaintenanceRecord[];
  fuelLogs: BoatFuelLog[];
  staffRequirements: BoatStaffRequirement[];
  engineHourReadings: BoatEngineHourReading[];
  staffAssignments: BoatStaffAssignment[];
  createdAt: string;
  updatedAt: string;
};

export const apiUrl = resolveApiBaseUrl();
export const centerId =
  process.env.NEXT_PUBLIC_DEV_CENTER_ID ??
  "00000000-0000-4000-8000-000000000001";

export async function fetchJson<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(apiRequestUrl(path), {
    ...options,
    headers: {
      "content-type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    await response.json().catch(() => null);
    throw new Error(es.boats.errors.operationFailed);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function formatDate(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export function formatMoney(value: number | null) {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

export function getEffectivePlaces(boat: Boat) {
  if (boat.capacityBasis === "passengers_only") return boat.authorizedPassengers ?? 0;
  return Math.max((boat.authorizedPeopleTotal ?? 0) - boat.requiredCrewCount, 0);
}

export function getPersonName(person: { firstName: string; lastName: string | null }) {
  return [person.firstName, person.lastName].filter(Boolean).join(" ");
}

function getStatusBadgeColor(status: BoatStatus) {
  if (status === "operational") return "success";
  if (status === "maintenance") return "warning";
  return "error";
}

function getChecklistBadgeColor(status: BoatChecklistStatus) {
  if (status === "review") return "warning";
  if (status === "critical") return "error";
  return "light";
}

function getBoatPlacesDisplay(boat: Boat) {
  const effectivePlaces = getEffectivePlaces(boat);
  const crewCount = boat.requiredCrewCount;

  if (crewCount > 0) return `${effectivePlaces}+${crewCount}`;
  return String(effectivePlaces);
}

function getNextDue(boat: Boat) {
  const documentDueDates = boat.documents
    .filter((document) => document.expiresAt)
    .map((document) => ({ label: document.name, date: document.expiresAt }));
  const maintenanceDueDates = boat.maintenanceRecords
    .filter((record) => record.nextDueAt)
    .map((record) => ({ label: record.title, date: record.nextDueAt }));

  return [...documentDueDates, ...maintenanceDueDates]
    .sort((a, b) => String(a.date).localeCompare(String(b.date)))
    .at(0);
}

function sortBoats(boats: Boat[]) {
  return [...boats].sort((a, b) => a.name.localeCompare(b.name, "es"));
}

function BoatPhoto({ boat }: { boat: Pick<Boat, "name" | "photoUrl"> }) {
  if (!boat.photoUrl) {
    return (
      <div className="flex h-full min-h-[190px] items-center justify-center bg-[#DDF5F1]">
        <Image
          src="/assets/divey/CirculoCoral.png"
          alt={es.boats.noPhoto}
          width={96}
          height={96}
          className="h-20 w-20 rounded-full object-cover opacity-90"
        />
      </div>
    );
  }

  return <img src={boat.photoUrl} alt={boat.name} className="h-full min-h-[190px] w-full object-cover" />;
}

function SkipperAvatarStack({ assignments }: { assignments: BoatStaffAssignment[] }) {
  const skippers = assignments
    .filter((assignment) => assignment.staff)
    .sort((a, b) => Number(b.primarySkipper) - Number(a.primarySkipper));

  if (skippers.length === 0) {
    return <p className="mt-1 text-2xl font-semibold text-[var(--app-text-primary)]">—</p>;
  }

  return (
    <div className="mt-2 flex items-center">
      {skippers.map((assignment, index) => {
        const staff = assignment.staff;
        if (!staff) return null;

        const name = getPersonName(staff);

        return (
          <div
            key={assignment.id}
            title={assignment.primarySkipper ? `${name} · ${es.boats.primarySkipper}` : name}
            className={`flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white shadow-[0_7px_16px_rgba(20,75,90,0.16)] ${index === 0 ? "" : "-ml-3"}`}
            style={{ zIndex: skippers.length - index }}
          >
            <PersonAvatar
              firstName={staff.firstName}
              lastName={staff.lastName ?? undefined}
              imageUrl={staff.avatarUrl ?? undefined}
              size={32}
            />
          </div>
        );
      })}
    </div>
  );
}

function BoatCard({
  boat,
  onDelete,
}: {
  boat: Boat;
  onDelete: (boat: Boat) => void;
}) {
  const nextDue = getNextDue(boat);
  const checklistItemsToReview = boat.checklistItems.filter((item) => item.status !== "ok");

  return (
    <article className="overflow-hidden rounded-[22px] border border-[var(--app-border-soft)] bg-white shadow-[0_22px_50px_rgba(20,75,90,0.07),0_4px_14px_rgba(20,75,90,0.04)]">
      <div className="grid min-h-full lg:grid-cols-[42%_1fr]">
        <div className="relative">
          <BoatPhoto boat={boat} />
          <div className="absolute left-4 top-4">
            <Badge size="sm" color={getStatusBadgeColor(boat.status)}>
              {es.boats.statuses[boat.status]}
            </Badge>
          </div>
        </div>

        <div className="flex flex-col gap-5 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-xl font-semibold text-[var(--app-text-primary)]">{boat.name}</h3>
              <p className="mt-1 text-sm text-[var(--app-text-secondary)]">
                {boat.registrationNumber || es.boats.registrationLists[boat.registrationList as keyof typeof es.boats.registrationLists] || boat.registrationList}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={`/boats/${boat.id}`}
                className="divey-table-action-button"
                aria-label={`${es.boats.actions.edit}: ${boat.name}`}
              >
                <PencilIcon />
              </Link>
              <button
                type="button"
                onClick={() => onDelete(boat)}
                className="divey-table-action-button text-[#D64535]"
                aria-label={`${es.boats.actions.delete}: ${boat.name}`}
              >
                <TrashBinIcon />
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[var(--app-border-subtle)] bg-[#F8FCFD] p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--app-text-muted)]">{es.boats.listPlaces}</p>
              <p className="mt-1 text-2xl font-semibold text-[var(--app-text-primary)]">{getBoatPlacesDisplay(boat)}</p>
            </div>
            <div className="rounded-2xl border border-[var(--app-border-subtle)] bg-[#F8FCFD] p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--app-text-muted)]">{es.boats.listMotor}</p>
              <p className="mt-1 text-2xl font-semibold text-[var(--app-text-primary)]">
                {boat.currentEngineHours === null || boat.currentEngineHours === undefined ? (
                  "—"
                ) : (
                  <>
                    {boat.currentEngineHours}
                    <span className="ml-1 text-sm font-semibold text-[var(--app-text-secondary)]">{es.boats.hoursUnit}</span>
                  </>
                )}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--app-border-subtle)] bg-[#F8FCFD] p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--app-text-muted)]">{es.boats.skippers}</p>
              <SkipperAvatarStack assignments={boat.staffAssignments} />
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--app-border-subtle)] bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--app-text-muted)]">{es.boats.nextDue}</p>
            <p className="mt-1 text-sm font-semibold text-[var(--app-text-primary)]">{nextDue ? nextDue.label : es.boats.noDueDates}</p>
            {nextDue?.date && <p className="mt-1 text-sm text-[var(--app-text-secondary)]">{formatDate(nextDue.date)}</p>}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--app-text-muted)]">{es.boats.listReview}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {checklistItemsToReview.length === 0 ? (
                <span className="text-sm font-semibold text-[var(--app-text-primary)]">—</span>
              ) : (
                checklistItemsToReview.map((item) => (
                  <Badge key={item.id} size="sm" color={getChecklistBadgeColor(item.status)}>
                    {item.name}
                  </Badge>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function EmptyBoats({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="overflow-hidden rounded-[24px] border border-[var(--app-border-soft)] bg-white shadow-[0_22px_50px_rgba(20,75,90,0.07),0_4px_14px_rgba(20,75,90,0.04)]">
      <div className="grid gap-6 p-6 md:grid-cols-[220px_1fr] md:items-center">
        <div className="flex justify-center">
          <Image
            src="/assets/divey/FondoLateral.png"
            alt={es.boats.emptyTitle}
            width={220}
            height={260}
            className="h-52 w-44 rounded-[28px] object-cover"
          />
        </div>
        <div>
          <h3 className="text-2xl font-semibold text-[var(--app-text-primary)]">{es.boats.emptyTitle}</h3>
          <p className="mt-2 max-w-xl text-sm text-[var(--app-text-secondary)]">{es.boats.emptyDescription}</p>
          <AddIconButton label={es.boats.emptyAction} onClick={onCreate} className="mt-5" />
        </div>
      </div>
    </div>
  );
}

export default function BoatsGrid() {
  const router = useRouter();
  const { showToast } = useToast();
  const [boats, setBoats] = useState<Boat[]>([]);
  const [newBoatName, setNewBoatName] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [boatPendingDelete, setBoatPendingDelete] = useState<Boat | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const payload = await fetchJson<{ boats: Boat[] }>(`/api/boats?centerId=${centerId}`);
        setBoats(sortBoats(payload.boats));
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : es.boats.errors.loadFailed);
      } finally {
        setIsLoading(false);
      }
    };

    void loadData();
  }, []);

  const closeDeleteModal = () => {
    if (isDeleting) return;
    setBoatPendingDelete(null);
  };

  const openCreateModal = () => {
    setNewBoatName("");
    setError(null);
    setIsCreateModalOpen(true);
  };

  const closeCreateModal = () => {
    if (isCreating) return;
    setIsCreateModalOpen(false);
  };

  const createBoat = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsCreating(true);
    setError(null);

    try {
      const result = await fetchJson<{ boat: Boat }>("/api/boats", {
        method: "POST",
        body: JSON.stringify({ centerId, name: newBoatName }),
      });
      setIsCreateModalOpen(false);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.boats.notifications.boatCreated,
      });
      router.push(`/boats/${result.boat.id}`);
    } catch (createError) {
      const message = createError instanceof Error ? createError.message : es.boats.errors.saveFailed;
      setError(message);
      showToast({
        variant: "error",
        title: es.toast.errorTitle,
        message,
      });
    } finally {
      setIsCreating(false);
    }
  };

  const confirmDelete = async () => {
    if (!boatPendingDelete) return;

    setError(null);
    setIsDeleting(true);

    try {
      await fetchJson<void>(`/api/boats/${boatPendingDelete.id}?centerId=${centerId}`, {
        method: "DELETE",
      });
      setBoats((current) => current.filter((boat) => boat.id !== boatPendingDelete.id));
      setBoatPendingDelete(null);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.boats.notifications.boatDeleted,
      });
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : es.boats.errors.deleteFailed;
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
    <div className="flex flex-col gap-6">
      <div className="divey-component-card">
        <div className="divey-component-card-header flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="divey-component-card-title text-base">{es.boats.title}</h3>
            <p className="mt-1 text-sm text-[var(--app-text-secondary)]">{es.boats.description}</p>
          </div>
          <AddIconButton label={es.boats.newBoat} onClick={openCreateModal} />
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-[#F5BDB4] bg-[#FFE7E3] px-4 py-3 text-sm font-medium text-[#D64535]">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="rounded-[22px] border border-[var(--app-border-soft)] bg-white p-6 text-sm font-medium text-[var(--app-text-secondary)]">
          {es.boats.loading}
        </div>
      ) : boats.length === 0 ? (
        <EmptyBoats onCreate={openCreateModal} />
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {boats.map((boat) => (
            <BoatCard key={boat.id} boat={boat} onDelete={setBoatPendingDelete} />
          ))}
        </div>
      )}

      <Modal
        isOpen={isCreateModalOpen}
        onClose={closeCreateModal}
        className="max-w-[520px] p-6 lg:p-8"
      >
        <form onSubmit={createBoat} className="flex flex-col gap-5">
          <div>
            <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">
              {es.boats.quickCreateTitle}
            </h4>
            <p className="mt-2 text-sm text-[var(--app-text-secondary)]">
              {es.boats.quickCreateDescription}
            </p>
          </div>

          <div>
            <Label htmlFor="quick-boat-name">{es.boats.quickNameLabel}</Label>
            <Input
              id="quick-boat-name"
              value={newBoatName}
              onChange={(event) => setNewBoatName(event.target.value)}
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closeCreateModal} disabled={isCreating}>
              {es.boats.cancel}
            </Button>
            <Button size="sm" variant="primary" type="submit" disabled={isCreating}>
              {isCreating ? es.boats.saving : es.boats.save}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(boatPendingDelete)}
        onClose={closeDeleteModal}
        className="max-w-[520px] p-6 lg:p-8"
        showCloseButton={false}
      >
        <div className="flex flex-col gap-5">
          <div>
            <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">{es.boats.deleteDialog.title}</h4>
            <p className="mt-2 text-sm text-[var(--app-text-secondary)]">{es.boats.deleteDialog.description}</p>
          </div>

          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closeDeleteModal} disabled={isDeleting}>
              {es.boats.deleteDialog.cancel}
            </Button>
            <Button
              size="sm"
              variant="primary"
              type="button"
              onClick={() => void confirmDelete()}
              disabled={isDeleting}
              className="!bg-[#A9443D] !text-white hover:!bg-[#91352F] disabled:!bg-[#D9A7A2]"
            >
              {isDeleting ? es.boats.deleteDialog.deleting : es.boats.deleteDialog.confirm}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
