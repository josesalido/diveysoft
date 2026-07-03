"use client";

/* eslint-disable @next/next/no-img-element */

import Input from "@/components/form/input/InputField";
import Checkbox from "@/components/form/input/Checkbox";
import Label from "@/components/form/Label";
import DatePicker from "@/components/form/date-picker";
import AddIconButton from "@/components/common/AddIconButton";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PersonAvatar from "@/components/common/PersonAvatar";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { ChevronDownIcon, PencilIcon, TrashBinIcon } from "@/icons";
import { es } from "@/i18n/es";
import { Bell, Camera, ChevronLeft, ChevronRight, Clock3, ShipWheel, UsersRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  Boat,
  BoatDocument,
  BoatFuelLog,
  BoatMaintenanceRecord,
  BoatChecklistItem,
  BoatChecklistStatus,
  BoatEngineHourReading,
  BoatStaffAssignment,
  centerId,
  fetchJson,
  formatDate,
  formatMoney,
  getPersonName,
} from "./BoatsGrid";

type StaffOption = {
  id: string;
  centerId: string;
  firstName: string;
  lastName: string | null;
  avatarUrl: string | null;
  active: boolean;
  positions: { id: string; name: string }[];
};

type EngineHourForm = {
  id?: string;
  readAt: string;
  hours: string;
  notes: string;
};

type ChecklistForm = {
  id?: string;
  name: string;
  categoryKey: string;
  status: BoatChecklistStatus;
  notes: string;
};

type SkipperForm = {
  id?: string;
  staffId: string;
  primarySkipper: boolean;
  notes: string;
};

type BoatMainForm = {
  name: string;
  photoUrl: string;
  registrationNumber: string;
  registrationList: string;
  status: Boat["status"];
  homePort: string;
  mooringLocation: string;
  lengthM: string;
  beamM: string;
  engineCount: string;
  enginePowerHp: string;
  fuelTankLiters: string;
  authorizedPeopleTotal: string;
  requiredCrewCount: string;
  notes: string;
};

type DocumentForm = {
  id?: string;
  documentTypeKey: string;
  name: string;
  fileUrl: string;
  issueDate: string;
  expiresAt: string;
  alertEnabled: boolean;
  alertDaysBefore: string;
  notes: string;
};

type MaintenanceForm = {
  id?: string;
  title: string;
  performedAt: string;
  provider: string;
  costAmount: string;
  nextDueAt: string;
  notes: string;
};

type FuelForm = {
  id?: string;
  purchasedAt: string;
  totalAmount: string;
};

type FuelPeriodSummaryProps = {
  label: string;
  total: number;
  onPrevious: () => void;
  onNext: () => void;
  previousLabel: string;
  nextLabel: string;
};

type UpdateBoatMainForm = (updater: (current: BoatMainForm) => BoatMainForm) => void;

const emptyEngineHourForm: EngineHourForm = {
  readAt: new Date().toISOString().slice(0, 10),
  hours: "",
  notes: "",
};

const emptyChecklistForm: ChecklistForm = {
  name: "",
  categoryKey: "custom",
  status: "unknown",
  notes: "",
};

const emptySkipperForm: SkipperForm = {
  staffId: "",
  primarySkipper: false,
  notes: "",
};

const emptyDocumentForm: DocumentForm = {
  documentTypeKey: "custom",
  name: "",
  fileUrl: "",
  issueDate: "",
  expiresAt: "",
  alertEnabled: true,
  alertDaysBefore: "30",
  notes: "",
};

const emptyMaintenanceForm: MaintenanceForm = {
  title: "",
  performedAt: new Date().toISOString().slice(0, 10),
  provider: "",
  costAmount: "",
  nextDueAt: "",
  notes: "",
};

const emptyFuelForm: FuelForm = {
  purchasedAt: new Date().toISOString().slice(0, 10),
  totalAmount: "",
};

function getInitialMonthKey() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
}

function getInitialYear() {
  return new Date().getFullYear();
}

function addMonthsToKey(monthKey: string, delta: number) {
  const [year, month] = monthKey.split("-").map(Number);
  const date = new Date(year, month - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function getMonthSummaryLabel(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  const monthName = new Intl.DateTimeFormat("es-ES", { month: "long" }).format(new Date(year, month - 1, 1));
  return `${es.boats.columns.total} ${monthName.toUpperCase()} ${year}`;
}

function getYearSummaryLabel(year: number) {
  return `${es.boats.columns.total} ${year}`;
}

function getFuelMonthTotal(logs: BoatFuelLog[], monthKey: string) {
  return logs
    .filter((log) => log.purchasedAt.slice(0, 7) === monthKey)
    .reduce((total, log) => total + (log.totalAmount ?? 0), 0);
}

function getFuelYearTotal(logs: BoatFuelLog[], year: number) {
  return logs
    .filter((log) => log.purchasedAt.slice(0, 4) === String(year))
    .reduce((total, log) => total + (log.totalAmount ?? 0), 0);
}

function getStatusBadgeColor(status: Boat["status"]) {
  if (status === "operational") return "success";
  if (status === "maintenance") return "warning";
  return "error";
}

function getChecklistStatusColor(status: BoatChecklistStatus) {
  if (status === "ok") return "success";
  if (status === "review") return "warning";
  if (status === "critical") return "error";
  return "light";
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[22px] border border-[var(--app-border-soft)] bg-white p-5 shadow-[0_22px_50px_rgba(20,75,90,0.07),0_4px_14px_rgba(20,75,90,0.04)]">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-[var(--app-text-primary)]">{title}</h3>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function AddRelationButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <AddIconButton label={label} onClick={onClick} />;
}

function RelationFormModal({
  isOpen,
  title,
  onClose,
  children,
}: {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-[720px] p-6 lg:p-8">
      <div className="mb-5">
        <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">{title}</h4>
      </div>
      {children}
    </Modal>
  );
}

function DeleteRelationModal({
  isOpen,
  isDeleting,
  onClose,
  onConfirm,
}: {
  isOpen: boolean;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-[520px] p-6 lg:p-8" showCloseButton={false}>
      <div className="flex flex-col gap-5">
        <div>
          <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">{es.boats.deleteRecordDialog.title}</h4>
          <p className="mt-2 text-sm text-[var(--app-text-secondary)]">{es.boats.deleteRecordDialog.description}</p>
        </div>
        <div className="flex justify-end gap-3">
          <Button size="sm" variant="outline" type="button" onClick={onClose} disabled={isDeleting}>
            {es.boats.cancel}
          </Button>
          <Button
            size="sm"
            variant="primary"
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="!bg-[#A9443D] !text-white hover:!bg-[#91352F] disabled:!bg-[#D9A7A2]"
          >
            {isDeleting ? es.boats.deleteRecordDialog.deleting : es.boats.deleteRecordDialog.confirm}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function MetricCard({
  icon,
  label,
  value,
  unit,
  note,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  unit?: string;
  note?: string;
}) {
  return (
    <div className="flex min-h-[96px] gap-3 rounded-2xl border border-[#DDE9EC] bg-[#F8FCFD] p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DDF5F1] text-[var(--app-divey-teal-dark)]">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--app-text-muted)]">{label}</p>
        <p className="mt-1 flex flex-wrap items-baseline gap-1 text-[var(--app-text-primary)]">
          <span className="text-lg font-semibold">{value}</span>
          {unit && <span className="text-xs font-semibold text-[var(--app-text-secondary)]">{unit}</span>}
        </p>
        {note && <p className="mt-0.5 text-xs font-medium text-[var(--app-text-secondary)]">{note}</p>}
      </div>
    </div>
  );
}

function SelectArrow() {
  return (
    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[var(--app-text-muted)]">
      <ChevronDownIcon className="h-4 w-4" />
    </span>
  );
}

function getNullableNumberFromForm(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function getTotalPlacesFromForm(form: BoatMainForm) {
  return getNullableNumberFromForm(form.authorizedPeopleTotal) ?? 0;
}

function getEffectivePlacesFromForm(form: BoatMainForm) {
  return Math.max(getTotalPlacesFromForm(form) - (getNullableNumberFromForm(form.requiredCrewCount) ?? 0), 0);
}

function formatMetricNumber(value: number | null) {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 }).format(value);
}

function formatShortDate(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function getLatestEngineHourReading(boat: Boat) {
  return [...boat.engineHourReadings].sort((a, b) => {
    const dateCompare = b.readAt.localeCompare(a.readAt);
    if (dateCompare !== 0) return dateCompare;
    return b.createdAt.localeCompare(a.createdAt);
  })[0];
}

function BoatHero({ boat, form }: { boat: Boat; form: BoatMainForm }) {
  const latestEngineReading = getLatestEngineHourReading(boat);
  const currentHours = latestEngineReading?.hours ?? boat.currentEngineHours;
  const totalPlaces = getTotalPlacesFromForm(form);
  const crew = getNullableNumberFromForm(form.requiredCrewCount) ?? 0;
  const effectivePlaces = getEffectivePlacesFromForm(form);
  const displayedName = form.name.trim() || boat.name;
  const displayedRegistration =
    form.registrationNumber.trim() ||
    es.boats.registrationLists[form.registrationList as keyof typeof es.boats.registrationLists] ||
    form.registrationList;
  const displayedHomePort = form.homePort.trim();
  const displayedMooring = form.mooringLocation.trim();

  return (
    <div className="overflow-hidden rounded-[24px] border border-[var(--app-border-soft)] bg-white shadow-[0_22px_50px_rgba(20,75,90,0.07),0_4px_14px_rgba(20,75,90,0.04)]">
      <div className="grid lg:grid-cols-[42%_1fr]">
        <div className="relative min-h-[320px]">
          {form.photoUrl ? (
            <img src={form.photoUrl} alt={displayedName} className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-[#DDF5F1]">
              <Image src="/assets/divey/CirculoCoral.png" alt={es.boats.noPhoto} width={120} height={120} className="h-24 w-24 rounded-full object-cover opacity-90" />
            </div>
          )}
          <button
            type="button"
            aria-label={es.boats.managePhoto}
            className="absolute bottom-5 right-5 inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/80 bg-white/95 text-[var(--app-divey-teal-dark)] shadow-[0_12px_28px_rgba(15,47,61,0.18)] transition hover:bg-[#F2FAFB]"
          >
            <Camera className="h-5 w-5" strokeWidth={2.4} />
          </button>
        </div>

        <div className="flex flex-col justify-between gap-6 p-6">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge size="sm" color={getStatusBadgeColor(form.status)}>{es.boats.statuses[form.status]}</Badge>
              <span className="text-sm font-medium text-[var(--app-text-secondary)]">
                {displayedRegistration}
              </span>
            </div>
            <h2 className="mt-3 text-3xl font-semibold text-[var(--app-text-primary)]">{displayedName}</h2>
            <p className="mt-2 text-sm text-[var(--app-text-secondary)]">
              {displayedHomePort || "—"}
              {displayedMooring ? ` · ${displayedMooring}` : ""}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              icon={<Clock3 className="h-5 w-5" strokeWidth={2.2} />}
              label={es.boats.engineHoursLabel}
              value={formatMetricNumber(currentHours)}
              unit={es.boats.hoursUnit}
              note={`${es.boats.lastReading} ${latestEngineReading ? formatShortDate(latestEngineReading.readAt) : "—"}`}
            />
            <MetricCard
              icon={<UsersRound className="h-5 w-5" strokeWidth={2.2} />}
              label={es.boats.totalPlaces}
              value={formatMetricNumber(totalPlaces)}
              unit={es.boats.placesUnit}
            />
            <MetricCard
              icon={<ShipWheel className="h-5 w-5" strokeWidth={2.2} />}
              label={es.boats.requiredCrewLabel}
              value={formatMetricNumber(crew)}
              unit={es.boats.crewUnit}
            />
            <MetricCard
              icon={<UsersRound className="h-5 w-5" strokeWidth={2.2} />}
              label={es.boats.effectivePlaces}
              value={formatMetricNumber(effectivePlaces)}
              unit={es.boats.placesUnit}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function toNullableNumber(value: string) {
  const trimmed = value.trim();
  return trimmed ? Number(trimmed) : null;
}

function toMainForm(boat: Boat): BoatMainForm {
  return {
    name: boat.name,
    photoUrl: boat.photoUrl ?? "",
    registrationNumber: boat.registrationNumber,
    registrationList: boat.registrationList,
    status: boat.status,
    homePort: boat.homePort,
    mooringLocation: boat.mooringLocation,
    lengthM: boat.lengthM?.toString() ?? "",
    beamM: boat.beamM?.toString() ?? "",
    engineCount: boat.engineCount.toString(),
    enginePowerHp: boat.enginePowerHp?.toString() ?? "",
    fuelTankLiters: boat.fuelTankLiters?.toString() ?? "",
    authorizedPeopleTotal: boat.authorizedPeopleTotal?.toString() ?? "",
    requiredCrewCount: boat.requiredCrewCount.toString(),
    notes: boat.notes,
  };
}

function BoatMainDataCard({
  boat,
  form,
  setForm,
  onReload,
}: {
  boat: Boat;
  form: BoatMainForm;
  setForm: UpdateBoatMainForm;
  onReload: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      await fetchJson(`/api/boats/${boat.id}`, {
        method: "PUT",
        body: JSON.stringify({
          centerId,
          name: form.name,
          photoUrl: form.photoUrl,
          registrationNumber: form.registrationNumber,
          registrationList: form.registrationList,
          status: form.status,
          homePort: form.homePort,
          mooringLocation: form.mooringLocation,
          lengthM: toNullableNumber(form.lengthM),
          beamM: toNullableNumber(form.beamM),
          engineCount: Number(form.engineCount || 1),
          enginePowerHp: toNullableNumber(form.enginePowerHp),
          fuelTankLiters: toNullableNumber(form.fuelTankLiters),
          capacityBasis: "people_total",
          authorizedPeopleTotal: toNullableNumber(form.authorizedPeopleTotal),
          requiredCrewCount: Number(form.requiredCrewCount || 1),
          notes: form.notes,
        }),
      });
      await onReload();
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.boats.notifications.boatUpdated,
      });
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.boats.errors.saveFailed;
      showToast({
        variant: "error",
        title: es.toast.errorTitle,
        message,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Section title={es.boats.administration}>
      <form onSubmit={save} className="space-y-5">
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_160px_210px]">
          <div className="grid gap-4 sm:grid-cols-[minmax(0,7fr)_minmax(160px,3fr)]">
            <div>
              <Label htmlFor="boat-name">{es.boats.nameLabel}</Label>
              <Input id="boat-name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
            </div>
            <div>
              <Label htmlFor="boat-registration-number">{es.boats.registrationNumberLabel}</Label>
              <Input id="boat-registration-number" value={form.registrationNumber} onChange={(event) => setForm((current) => ({ ...current, registrationNumber: event.target.value }))} />
            </div>
          </div>
          <div className="xl:w-40">
            <Label htmlFor="boat-registration-list">{es.boats.registrationListLabel}</Label>
            <div className="relative">
              <select id="boat-registration-list" value={form.registrationList} onChange={(event) => setForm((current) => ({ ...current, registrationList: event.target.value }))} className="h-11 w-full appearance-none rounded-lg border border-[var(--app-border-soft)] bg-transparent px-4 py-2.5 pr-11 text-sm text-[var(--app-text-primary)] shadow-theme-xs focus:border-[var(--app-divey-teal)] focus:outline-hidden focus:ring-3 focus:ring-brand-500/10">
                <option value="sixth">{es.boats.registrationLists.sixth}</option>
                <option value="seventh">{es.boats.registrationLists.seventh}</option>
                <option value="other">{es.boats.registrationLists.other}</option>
              </select>
              <SelectArrow />
            </div>
          </div>
          <div className="xl:w-[210px]">
            <Label htmlFor="boat-status">{es.boats.statusLabel}</Label>
            <div className="relative">
              <select id="boat-status" value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as Boat["status"] }))} className="h-11 w-full appearance-none rounded-lg border border-[var(--app-border-soft)] bg-transparent px-4 py-2.5 pr-11 text-sm text-[var(--app-text-primary)] shadow-theme-xs focus:border-[var(--app-divey-teal)] focus:outline-hidden focus:ring-3 focus:ring-brand-500/10">
                <option value="operational">{es.boats.statuses.operational}</option>
                <option value="maintenance">{es.boats.statuses.maintenance}</option>
                <option value="inactive">{es.boats.statuses.inactive}</option>
              </select>
              <SelectArrow />
            </div>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <Label htmlFor="boat-home-port">{es.boats.homePortLabel}</Label>
            <Input id="boat-home-port" value={form.homePort} onChange={(event) => setForm((current) => ({ ...current, homePort: event.target.value }))} />
          </div>
          <div>
            <Label htmlFor="boat-mooring-location">{es.boats.mooringLocationLabel}</Label>
            <Input id="boat-mooring-location" value={form.mooringLocation} onChange={(event) => setForm((current) => ({ ...current, mooringLocation: event.target.value }))} />
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-5">
          <div>
            <Label htmlFor="boat-length">{es.boats.lengthLabel}</Label>
            <Input id="boat-length" type="number" step={0.01} value={form.lengthM} onChange={(event) => setForm((current) => ({ ...current, lengthM: event.target.value }))} />
          </div>
          <div>
            <Label htmlFor="boat-beam">{es.boats.beamLabel}</Label>
            <Input id="boat-beam" type="number" step={0.01} value={form.beamM} onChange={(event) => setForm((current) => ({ ...current, beamM: event.target.value }))} />
          </div>
          <div>
            <Label htmlFor="boat-engine-count">{es.boats.engineCountLabel}</Label>
            <Input id="boat-engine-count" type="number" value={form.engineCount} onChange={(event) => setForm((current) => ({ ...current, engineCount: event.target.value }))} />
          </div>
          <div>
            <Label htmlFor="boat-engine-power">{es.boats.enginePowerLabel}</Label>
            <Input id="boat-engine-power" type="number" value={form.enginePowerHp} onChange={(event) => setForm((current) => ({ ...current, enginePowerHp: event.target.value }))} />
          </div>
          <div>
            <Label htmlFor="boat-fuel-tank">{es.boats.fuelTankLabel}</Label>
            <Input id="boat-fuel-tank" type="number" value={form.fuelTankLiters} onChange={(event) => setForm((current) => ({ ...current, fuelTankLiters: event.target.value }))} />
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <div>
            <Label htmlFor="boat-authorized-people">{es.boats.authorizedPeopleLabel}</Label>
            <Input id="boat-authorized-people" type="number" value={form.authorizedPeopleTotal} onChange={(event) => setForm((current) => ({ ...current, authorizedPeopleTotal: event.target.value }))} />
          </div>
          <div>
            <Label htmlFor="boat-required-crew">{es.boats.requiredCrewLabel}</Label>
            <Input id="boat-required-crew" type="number" value={form.requiredCrewCount} onChange={(event) => setForm((current) => ({ ...current, requiredCrewCount: event.target.value }))} />
          </div>
          <div>
            <Label htmlFor="boat-effective-places">{es.boats.effectivePlaces}</Label>
            <Input id="boat-effective-places" type="number" value={getEffectivePlacesFromForm(form).toString()} disabled />
          </div>
        </div>

        <div>
          <Label htmlFor="boat-notes">{es.boats.notesLabel}</Label>
          <textarea id="boat-notes" rows={3} value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} className="w-full rounded-lg border border-[var(--app-border-soft)] bg-transparent px-4 py-2.5 text-sm text-[var(--app-text-primary)] shadow-theme-xs focus:border-[var(--app-divey-teal)] focus:outline-hidden focus:ring-3 focus:ring-brand-500/10" />
        </div>

        <div className="flex justify-end">
          <Button size="sm" variant="primary" type="submit" disabled={isSaving}>
            {isSaving ? es.boats.saving : es.boats.save}
          </Button>
        </div>
      </form>
    </Section>
  );
}

function EngineHoursCard({
  boat,
  onReload,
}: {
  boat: Boat;
  onReload: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const [form, setForm] = useState<EngineHourForm>(emptyEngineHourForm);
  const [isSaving, setIsSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<BoatEngineHourReading | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const openCreate = () => {
    setForm(emptyEngineHourForm);
    setIsFormOpen(true);
  };

  const openEdit = (reading: BoatEngineHourReading) => {
    setForm({
      id: reading.id,
      readAt: reading.readAt,
      hours: String(reading.hours),
      notes: reading.notes,
    });
    setIsFormOpen(true);
  };

  const closeForm = () => {
    if (isSaving) return;
    setIsFormOpen(false);
    setForm(emptyEngineHourForm);
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      const isEditing = Boolean(form.id);
      const payload = { centerId, readAt: form.readAt, hours: Number(form.hours), notes: form.notes };
      if (form.id) {
        await fetchJson(`/api/boats/${boat.id}/engine-hours/${form.id}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await fetchJson(`/api/boats/${boat.id}/engine-hours`, { method: "POST", body: JSON.stringify(payload) });
      }
      setForm(emptyEngineHourForm);
      setIsFormOpen(false);
      await onReload();
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: isEditing
          ? es.boats.notifications.readingUpdated
          : es.boats.notifications.readingCreated,
      });
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.boats.errors.readingSaveFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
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
    try {
      await fetchJson(`/api/boats/${boat.id}/engine-hours/${pendingDelete.id}?centerId=${centerId}`, { method: "DELETE" });
      if (form.id === pendingDelete.id) {
        setForm(emptyEngineHourForm);
        setIsFormOpen(false);
      }
      setPendingDelete(null);
      await onReload();
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.boats.notifications.readingDeleted,
      });
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : es.boats.errors.deleteFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsDeleting(false);
    }
  };

  const sortedReadings = [...boat.engineHourReadings].sort((a, b) => {
    const dateCompare = b.readAt.localeCompare(a.readAt);
    if (dateCompare !== 0) return dateCompare;
    return b.createdAt.localeCompare(a.createdAt);
  });

  return (
    <Section title={es.boats.engineHourReadings} action={<AddRelationButton label={es.boats.newReading} onClick={openCreate} />}>
      <div className="divide-y divide-[var(--app-border-subtle)]">
        {sortedReadings.length === 0 ? (
          <p className="py-3 text-sm text-[var(--app-text-secondary)]">{es.boats.noReadings}</p>
        ) : (
          sortedReadings.map((reading) => (
            <div key={reading.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-semibold text-[var(--app-text-primary)]">{reading.hours} h</p>
                <p className="text-xs text-[var(--app-text-secondary)]">{formatDate(reading.readAt)} · {reading.notes || "—"}</p>
              </div>
              <div className="ml-auto flex shrink-0 gap-2 pl-5">
                <button type="button" className="divey-table-action-button" onClick={() => openEdit(reading)} aria-label={es.boats.actions.edit}><PencilIcon /></button>
                <button type="button" className="divey-table-action-button text-[#D64535]" onClick={() => setPendingDelete(reading)} aria-label={es.boats.actions.delete}><TrashBinIcon /></button>
              </div>
            </div>
          ))
        )}
      </div>

      <RelationFormModal isOpen={isFormOpen} onClose={closeForm} title={form.id ? es.boats.editReading : es.boats.newReading}>
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <DatePicker id="engine-read-at" label={es.boats.readAtLabel} value={form.readAt} onValueChange={(value) => setForm((current) => ({ ...current, readAt: value }))} />
            </div>
            <div>
              <Label htmlFor="engine-hours">{es.boats.hoursLabel}</Label>
              <Input id="engine-hours" type="number" step={0.1} value={form.hours} onChange={(event) => setForm((current) => ({ ...current, hours: event.target.value }))} />
            </div>
          </div>
          <div>
            <Label htmlFor="engine-notes">{es.boats.notesLabel}</Label>
            <Input id="engine-notes" value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} />
          </div>
          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closeForm} disabled={isSaving}>{es.boats.cancel}</Button>
            <Button size="sm" variant="primary" type="submit" disabled={isSaving}>{isSaving ? es.boats.saving : es.boats.save}</Button>
          </div>
        </form>
      </RelationFormModal>

      <DeleteRelationModal isOpen={Boolean(pendingDelete)} isDeleting={isDeleting} onClose={closeDelete} onConfirm={() => void confirmDelete()} />
    </Section>
  );
}

function ChecklistCard({ boat, onReload }: { boat: Boat; onReload: () => Promise<void> }) {
  const { showToast } = useToast();
  const [form, setForm] = useState<ChecklistForm>(emptyChecklistForm);
  const [isSaving, setIsSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<BoatChecklistItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const openCreate = () => {
    setForm(emptyChecklistForm);
    setIsFormOpen(true);
  };

  const openEdit = (item: BoatChecklistItem) => {
    setForm({ id: item.id, name: item.name, categoryKey: item.categoryKey, status: item.status, notes: item.notes });
    setIsFormOpen(true);
  };

  const closeForm = () => {
    if (isSaving) return;
    setIsFormOpen(false);
    setForm(emptyChecklistForm);
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      const isEditing = Boolean(form.id);
      const payload = { centerId, ...form };
      if (form.id) {
        await fetchJson(`/api/boats/${boat.id}/checklist/${form.id}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await fetchJson(`/api/boats/${boat.id}/checklist`, { method: "POST", body: JSON.stringify(payload) });
      }
      setForm(emptyChecklistForm);
      setIsFormOpen(false);
      await onReload();
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: isEditing
          ? es.boats.notifications.checklistUpdated
          : es.boats.notifications.checklistCreated,
      });
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.boats.errors.checklistSaveFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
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
    try {
      await fetchJson(`/api/boats/${boat.id}/checklist/${pendingDelete.id}?centerId=${centerId}`, { method: "DELETE" });
      if (form.id === pendingDelete.id) {
        setForm(emptyChecklistForm);
        setIsFormOpen(false);
      }
      setPendingDelete(null);
      await onReload();
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.boats.notifications.checklistDeleted,
      });
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : es.boats.errors.deleteFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Section title={es.boats.checklist} action={<AddRelationButton label={es.boats.newChecklistItem} onClick={openCreate} />}>
      <div className="grid gap-2 md:grid-cols-2">
        {boat.checklistItems.length === 0 ? (
          <p className="text-sm text-[var(--app-text-secondary)]">{es.boats.noChecklistItems}</p>
        ) : (
          boat.checklistItems.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--app-border-subtle)] bg-[#F8FCFD] p-3">
              <div>
                <p className="text-sm font-semibold text-[var(--app-text-primary)]">{item.name}</p>
                <p className="text-xs text-[var(--app-text-secondary)]">{item.categoryKey}</p>
              </div>
              <div className="ml-auto flex shrink-0 items-center gap-4 pl-5">
                <Badge size="sm" color={getChecklistStatusColor(item.status)}>{es.boats.checklistStatus[item.status]}</Badge>
                <div className="flex items-center gap-2">
                  <button type="button" className="divey-table-action-button" onClick={() => openEdit(item)} aria-label={es.boats.actions.edit}><PencilIcon /></button>
                  <button type="button" className="divey-table-action-button text-[#D64535]" onClick={() => setPendingDelete(item)} aria-label={es.boats.actions.delete}><TrashBinIcon /></button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <RelationFormModal isOpen={isFormOpen} onClose={closeForm} title={form.id ? es.boats.editChecklistItem : es.boats.newChecklistItem}>
        <form onSubmit={save} className="space-y-4">
          <div>
            <Label htmlFor="checklist-name">{es.boats.itemNameLabel}</Label>
            <Input id="checklist-name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="checklist-category">{es.boats.categoryLabel}</Label>
              <Input id="checklist-category" value={form.categoryKey} onChange={(event) => setForm((current) => ({ ...current, categoryKey: event.target.value }))} />
            </div>
            <div>
              <Label htmlFor="checklist-status">{es.boats.statusLabel}</Label>
              <div className="relative">
                <select id="checklist-status" value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as BoatChecklistStatus }))} className="h-11 w-full appearance-none rounded-lg border border-[var(--app-border-soft)] bg-transparent px-4 py-2.5 pr-11 text-sm text-[var(--app-text-primary)] shadow-theme-xs focus:border-[var(--app-divey-teal)] focus:outline-hidden focus:ring-3 focus:ring-brand-500/10">
                  <option value="unknown">{es.boats.checklistStatus.unknown}</option>
                  <option value="ok">{es.boats.checklistStatus.ok}</option>
                  <option value="review">{es.boats.checklistStatus.review}</option>
                  <option value="critical">{es.boats.checklistStatus.critical}</option>
                </select>
                <SelectArrow />
              </div>
            </div>
          </div>
          <div>
            <Label htmlFor="checklist-notes">{es.boats.notesLabel}</Label>
            <Input id="checklist-notes" value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} />
          </div>
          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closeForm} disabled={isSaving}>{es.boats.cancel}</Button>
            <Button size="sm" variant="primary" type="submit" disabled={isSaving}>{isSaving ? es.boats.saving : es.boats.save}</Button>
          </div>
        </form>
      </RelationFormModal>

      <DeleteRelationModal isOpen={Boolean(pendingDelete)} isDeleting={isDeleting} onClose={closeDelete} onConfirm={() => void confirmDelete()} />
    </Section>
  );
}

function SkippersCard({
  boat,
  staff,
  onReload,
}: {
  boat: Boat;
  staff: StaffOption[];
  onReload: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const [form, setForm] = useState<SkipperForm>(emptySkipperForm);
  const [isSaving, setIsSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<BoatStaffAssignment | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const availableStaff = useMemo(() => {
    const selected = new Set(boat.staffAssignments.map((assignment) => assignment.staffId));
    return staff.filter((person) => !selected.has(person.id) || person.id === form.staffId);
  }, [boat.staffAssignments, form.staffId, staff]);

  const openCreate = () => {
    setForm(emptySkipperForm);
    setIsFormOpen(true);
  };

  const openEdit = (assignment: BoatStaffAssignment) => {
    setForm({ id: assignment.id, staffId: assignment.staffId, primarySkipper: assignment.primarySkipper, notes: assignment.notes });
    setIsFormOpen(true);
  };

  const closeForm = () => {
    if (isSaving) return;
    setIsFormOpen(false);
    setForm(emptySkipperForm);
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      const isEditing = Boolean(form.id);
      const payload = { centerId, ...form };
      if (form.id) {
        await fetchJson(`/api/boats/${boat.id}/skippers/${form.id}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await fetchJson(`/api/boats/${boat.id}/skippers`, { method: "POST", body: JSON.stringify(payload) });
      }
      setForm(emptySkipperForm);
      setIsFormOpen(false);
      await onReload();
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: isEditing
          ? es.boats.notifications.skipperUpdated
          : es.boats.notifications.skipperCreated,
      });
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.boats.errors.skipperSaveFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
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
    try {
      await fetchJson(`/api/boats/${boat.id}/skippers/${pendingDelete.id}?centerId=${centerId}`, { method: "DELETE" });
      if (form.id === pendingDelete.id) {
        setForm(emptySkipperForm);
        setIsFormOpen(false);
      }
      setPendingDelete(null);
      await onReload();
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.boats.notifications.skipperDeleted,
      });
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : es.boats.errors.deleteFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Section title={es.boats.skippers} action={<AddRelationButton label={es.boats.newSkipper} onClick={openCreate} />}>
      <div className="divide-y divide-[var(--app-border-subtle)]">
        {boat.staffAssignments.length === 0 ? (
          <p className="py-3 text-sm text-[var(--app-text-secondary)]">{es.boats.noSkippers}</p>
        ) : (
          boat.staffAssignments.map((assignment) => (
            <div key={assignment.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="flex min-w-0 items-center gap-3">
                {assignment.staff ? (
                  <PersonAvatar
                    firstName={assignment.staff.firstName}
                    lastName={assignment.staff.lastName ?? undefined}
                    imageUrl={assignment.staff.avatarUrl ?? undefined}
                  />
                ) : (
                  <span className="divey-user-initials-avatar h-10 w-10">—</span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--app-text-primary)]">
                    {assignment.staff ? getPersonName(assignment.staff) : "—"}
                  </p>
                  <p className="text-xs text-[var(--app-text-secondary)]">
                    {assignment.primarySkipper ? es.boats.primarySkipper : es.boats.additionalSkipper}
                  </p>
                </div>
              </div>
              <div className="ml-auto flex shrink-0 items-center gap-4 pl-5">
                {assignment.primarySkipper && <Badge size="sm" color="primary">{es.boats.primarySkipper}</Badge>}
                <div className="flex items-center gap-2">
                  <button type="button" className="divey-table-action-button" onClick={() => openEdit(assignment)} aria-label={es.boats.actions.edit}><PencilIcon /></button>
                  <button type="button" className="divey-table-action-button text-[#D64535]" onClick={() => setPendingDelete(assignment)} aria-label={es.boats.actions.delete}><TrashBinIcon /></button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <RelationFormModal isOpen={isFormOpen} onClose={closeForm} title={form.id ? es.boats.editSkipper : es.boats.newSkipper}>
        <form onSubmit={save} className="space-y-4">
          <div>
            <Label htmlFor="skipper-staff">{es.boats.skipperLabel}</Label>
            <div className="relative">
              <select id="skipper-staff" value={form.staffId} onChange={(event) => setForm((current) => ({ ...current, staffId: event.target.value }))} className="h-11 w-full appearance-none rounded-lg border border-[var(--app-border-soft)] bg-transparent px-4 py-2.5 pr-11 text-sm text-[var(--app-text-primary)] shadow-theme-xs focus:border-[var(--app-divey-teal)] focus:outline-hidden focus:ring-3 focus:ring-brand-500/10">
                <option value="">{es.boats.skipperLabel}</option>
                {availableStaff.map((person) => (
                  <option key={person.id} value={person.id}>{getPersonName(person)}</option>
                ))}
              </select>
              <SelectArrow />
            </div>
          </div>
          <label className="flex h-11 items-center gap-2 rounded-lg border border-[var(--app-border-soft)] px-4 text-sm font-semibold text-[var(--app-text-primary)]">
            <input type="checkbox" checked={form.primarySkipper} onChange={(event) => setForm((current) => ({ ...current, primarySkipper: event.target.checked }))} />
            {es.boats.primarySkipperLabel}
          </label>
          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closeForm} disabled={isSaving}>{es.boats.cancel}</Button>
            <Button size="sm" variant="primary" type="submit" disabled={isSaving}>{isSaving ? es.boats.saving : es.boats.save}</Button>
          </div>
        </form>
      </RelationFormModal>

      <DeleteRelationModal isOpen={Boolean(pendingDelete)} isDeleting={isDeleting} onClose={closeDelete} onConfirm={() => void confirmDelete()} />
    </Section>
  );
}

function DocumentsCard({ boat, onReload }: { boat: Boat; onReload: () => Promise<void> }) {
  const { showToast } = useToast();
  const [form, setForm] = useState<DocumentForm>(emptyDocumentForm);
  const [isSaving, setIsSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<BoatDocument | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const openCreate = () => {
    setForm(emptyDocumentForm);
    setIsFormOpen(true);
  };

  const openEdit = (document: BoatDocument) => {
    setForm({
      id: document.id,
      documentTypeKey: document.documentTypeKey,
      name: document.name,
      fileUrl: document.fileUrl ?? "",
      issueDate: document.issueDate ?? "",
      expiresAt: document.expiresAt ?? "",
      alertEnabled: document.alertEnabled,
      alertDaysBefore: String(document.alertDaysBefore),
      notes: document.notes,
    });
    setIsFormOpen(true);
  };

  const closeForm = () => {
    if (isSaving) return;
    setIsFormOpen(false);
    setForm(emptyDocumentForm);
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      const isEditing = Boolean(form.id);
      const payload = {
        centerId,
        documentTypeKey: form.documentTypeKey,
        name: form.name,
        fileUrl: form.fileUrl,
        issueDate: form.issueDate,
        expiresAt: form.expiresAt,
        alertEnabled: form.alertEnabled,
        alertDaysBefore: Number(form.alertDaysBefore || 30),
        notes: form.notes,
      };
      if (form.id) {
        await fetchJson(`/api/boats/${boat.id}/documents/${form.id}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await fetchJson(`/api/boats/${boat.id}/documents`, { method: "POST", body: JSON.stringify(payload) });
      }
      setForm(emptyDocumentForm);
      setIsFormOpen(false);
      await onReload();
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: isEditing
          ? es.boats.notifications.documentUpdated
          : es.boats.notifications.documentCreated,
      });
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.boats.errors.documentSaveFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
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
    try {
      await fetchJson(`/api/boats/${boat.id}/documents/${pendingDelete.id}?centerId=${centerId}`, { method: "DELETE" });
      if (form.id === pendingDelete.id) {
        setForm(emptyDocumentForm);
        setIsFormOpen(false);
      }
      setPendingDelete(null);
      await onReload();
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.boats.notifications.documentDeleted,
      });
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : es.boats.errors.deleteFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Section title={es.boats.documents} action={<AddRelationButton label={es.boats.newDocument} onClick={openCreate} />}>
      <div className="divide-y divide-[var(--app-border-subtle)]">
        {boat.documents.map((document) => (
          <div key={document.id} className="grid gap-2 py-3 sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <p className="text-sm font-semibold text-[var(--app-text-primary)]">{document.name}</p>
              {document.alertEnabled ? (
                <p className="inline-flex items-center gap-1.5 text-xs text-[var(--app-text-secondary)]">
                  <Bell className="h-3.5 w-3.5 text-[var(--app-divey-teal-dark)]" aria-hidden="true" />
                  <span>
                    {es.boats.alertConfiguredPrefix}{" "}
                    <strong className="font-semibold text-[var(--app-text-primary)]">{document.alertDaysBefore} días</strong>{" "}
                    {es.boats.alertConfiguredSuffix}
                  </span>
                </p>
              ) : (
                <p className="text-xs text-[var(--app-text-muted)]">{es.boats.alertDisabledLabel}</p>
              )}
            </div>
            <div className="flex shrink-0 items-center justify-end gap-4 pl-5">
              <Badge size="sm" color={document.expiresAt ? "info" : "light"}>
                {document.expiresAt ? `${es.boats.expiresAtBadgeLabel} ${formatDate(document.expiresAt)}` : formatDate(document.expiresAt)}
              </Badge>
              <div className="flex items-center gap-2">
                <button type="button" className="divey-table-action-button" onClick={() => openEdit(document)} aria-label={es.boats.actions.edit}><PencilIcon /></button>
                <button type="button" className="divey-table-action-button text-[#D64535]" onClick={() => setPendingDelete(document)} aria-label={es.boats.actions.delete}><TrashBinIcon /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <RelationFormModal isOpen={isFormOpen} onClose={closeForm} title={form.id ? es.boats.editDocument : es.boats.newDocument}>
        <form onSubmit={save} className="space-y-4">
          <div>
            <Label htmlFor="document-name">{es.boats.columns.document}</Label>
            <Input id="document-name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <DatePicker id="document-issue" label={es.boats.issueDateLabel} value={form.issueDate} onValueChange={(value) => setForm((current) => ({ ...current, issueDate: value }))} />
            </div>
            <div>
              <DatePicker id="document-expiry" label={es.boats.expiresAtLabel} value={form.expiresAt} onValueChange={(value) => setForm((current) => ({ ...current, expiresAt: value }))} />
            </div>
            <div>
              <Label htmlFor="document-alert">{es.boats.alertDaysLabel}</Label>
              <div className="flex h-11 w-full items-center rounded-lg border border-gray-300 bg-transparent shadow-theme-xs focus-within:border-brand-300 focus-within:ring-3 focus-within:ring-brand-500/10">
                <input
                  id="document-alert"
                  type="number"
                  disabled={!form.alertEnabled}
                  value={form.alertDaysBefore}
                  onChange={(event) => setForm((current) => ({ ...current, alertDaysBefore: event.target.value }))}
                  className="h-full min-w-0 flex-1 rounded-l-lg bg-transparent px-4 py-2.5 text-sm text-[var(--app-text-primary)] disabled:cursor-not-allowed disabled:text-[var(--app-text-muted)] focus:outline-hidden"
                />
                <span className="shrink-0 pr-4 text-sm font-medium text-[var(--app-text-secondary)]">{es.boats.alertDaysSuffix}</span>
              </div>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-start-3 sm:flex sm:justify-end">
              <Checkbox
                id="document-alert-enabled"
                label={es.boats.alertEnabledLabel}
                checked={form.alertEnabled}
                onChange={(checked) => setForm((current) => ({ ...current, alertEnabled: checked }))}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="document-file">{es.boats.fileUrlLabel}</Label>
            <Input id="document-file" value={form.fileUrl} onChange={(event) => setForm((current) => ({ ...current, fileUrl: event.target.value }))} />
          </div>
          <div>
            <Label htmlFor="document-notes">{es.boats.notesLabel}</Label>
            <Input id="document-notes" value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} />
          </div>
          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closeForm} disabled={isSaving}>{es.boats.cancel}</Button>
            <Button size="sm" variant="primary" type="submit" disabled={isSaving}>{isSaving ? es.boats.saving : es.boats.save}</Button>
          </div>
        </form>
      </RelationFormModal>

      <DeleteRelationModal isOpen={Boolean(pendingDelete)} isDeleting={isDeleting} onClose={closeDelete} onConfirm={() => void confirmDelete()} />
    </Section>
  );
}

function MaintenanceCard({ boat, onReload }: { boat: Boat; onReload: () => Promise<void> }) {
  const { showToast } = useToast();
  const [form, setForm] = useState<MaintenanceForm>(emptyMaintenanceForm);
  const [isSaving, setIsSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<BoatMaintenanceRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const openCreate = () => {
    setForm(emptyMaintenanceForm);
    setIsFormOpen(true);
  };

  const openEdit = (record: BoatMaintenanceRecord) => {
    setForm({
      id: record.id,
      title: record.title,
      performedAt: record.performedAt,
      provider: record.provider,
      costAmount: record.costAmount?.toString() ?? "",
      nextDueAt: record.nextDueAt ?? "",
      notes: record.notes,
    });
    setIsFormOpen(true);
  };

  const closeForm = () => {
    if (isSaving) return;
    setIsFormOpen(false);
    setForm(emptyMaintenanceForm);
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      const isEditing = Boolean(form.id);
      const payload = {
        centerId,
        title: form.title,
        performedAt: form.performedAt,
        provider: form.provider,
        costAmount: toNullableNumber(form.costAmount),
        nextDueAt: form.nextDueAt,
        notes: form.notes,
      };
      if (form.id) {
        await fetchJson(`/api/boats/${boat.id}/maintenance/${form.id}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await fetchJson(`/api/boats/${boat.id}/maintenance`, { method: "POST", body: JSON.stringify(payload) });
      }
      setForm(emptyMaintenanceForm);
      setIsFormOpen(false);
      await onReload();
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: isEditing
          ? es.boats.notifications.maintenanceUpdated
          : es.boats.notifications.maintenanceCreated,
      });
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.boats.errors.maintenanceSaveFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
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
    try {
      await fetchJson(`/api/boats/${boat.id}/maintenance/${pendingDelete.id}?centerId=${centerId}`, { method: "DELETE" });
      if (form.id === pendingDelete.id) {
        setForm(emptyMaintenanceForm);
        setIsFormOpen(false);
      }
      setPendingDelete(null);
      await onReload();
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.boats.notifications.maintenanceDeleted,
      });
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : es.boats.errors.deleteFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Section title={es.boats.maintenance} action={<AddRelationButton label={es.boats.newMaintenance} onClick={openCreate} />}>
      <div className="divide-y divide-[var(--app-border-subtle)]">
        {boat.maintenanceRecords.map((record) => (
          <div key={record.id} className="py-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[var(--app-text-primary)]">{record.title}</p>
                <p className="text-xs text-[var(--app-text-secondary)]">{record.provider || "—"} · {formatDate(record.performedAt)}</p>
              </div>
              <div className="ml-auto flex shrink-0 items-center gap-4 pl-5">
                <Badge size="sm" color="primary">{formatMoney(record.costAmount)}</Badge>
                <div className="flex items-center gap-2">
                  <button type="button" className="divey-table-action-button" onClick={() => openEdit(record)} aria-label={es.boats.actions.edit}><PencilIcon /></button>
                  <button type="button" className="divey-table-action-button text-[#D64535]" onClick={() => setPendingDelete(record)} aria-label={es.boats.actions.delete}><TrashBinIcon /></button>
                </div>
              </div>
            </div>
            <p className="mt-2 text-xs text-[var(--app-text-secondary)]">{es.boats.columns.nextDue}: {formatDate(record.nextDueAt)}</p>
          </div>
        ))}
      </div>

      <RelationFormModal isOpen={isFormOpen} onClose={closeForm} title={form.id ? es.boats.editMaintenance : es.boats.newMaintenance}>
        <form onSubmit={save} className="space-y-4">
          <div>
            <Label htmlFor="maintenance-title">{es.boats.maintenanceTitleLabel}</Label>
            <Input id="maintenance-title" value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <DatePicker id="maintenance-date" label={es.boats.performedAtLabel} value={form.performedAt} onValueChange={(value) => setForm((current) => ({ ...current, performedAt: value }))} />
            </div>
            <div>
              <Label htmlFor="maintenance-cost">{es.boats.costAmountLabel}</Label>
              <Input id="maintenance-cost" type="number" step={0.01} value={form.costAmount} onChange={(event) => setForm((current) => ({ ...current, costAmount: event.target.value }))} />
            </div>
            <div>
              <DatePicker id="maintenance-next" label={es.boats.columns.nextDue} value={form.nextDueAt} onValueChange={(value) => setForm((current) => ({ ...current, nextDueAt: value }))} />
            </div>
          </div>
          <div>
            <Label htmlFor="maintenance-provider">{es.boats.providerLabel}</Label>
            <Input id="maintenance-provider" value={form.provider} onChange={(event) => setForm((current) => ({ ...current, provider: event.target.value }))} />
          </div>
          <div>
            <Label htmlFor="maintenance-notes">{es.boats.notesLabel}</Label>
            <Input id="maintenance-notes" value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} />
          </div>
          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closeForm} disabled={isSaving}>{es.boats.cancel}</Button>
            <Button size="sm" variant="primary" type="submit" disabled={isSaving}>{isSaving ? es.boats.saving : es.boats.save}</Button>
          </div>
        </form>
      </RelationFormModal>

      <DeleteRelationModal isOpen={Boolean(pendingDelete)} isDeleting={isDeleting} onClose={closeDelete} onConfirm={() => void confirmDelete()} />
    </Section>
  );
}

function FuelPeriodSummary({
  label,
  total,
  onPrevious,
  onNext,
  previousLabel,
  nextLabel,
}: FuelPeriodSummaryProps) {
  return (
    <div className="rounded-2xl border border-[var(--app-border-subtle)] bg-[#F8FCFD] p-4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          aria-label={previousLabel}
          title={previousLabel}
          onClick={onPrevious}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--app-border-soft)] bg-white text-[var(--app-divey-teal-dark)] transition hover:bg-[#EEF8F6]"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={2.5} />
        </button>
        <div className="min-w-0 text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--app-text-muted)]">{label}</p>
          <p className="mt-1 text-2xl font-semibold text-[var(--app-text-primary)]">{formatMoney(total)}</p>
        </div>
        <button
          type="button"
          aria-label={nextLabel}
          title={nextLabel}
          onClick={onNext}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--app-border-soft)] bg-white text-[var(--app-divey-teal-dark)] transition hover:bg-[#EEF8F6]"
        >
          <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}

function FuelCard({ boat, onReload }: { boat: Boat; onReload: () => Promise<void> }) {
  const { showToast } = useToast();
  const [form, setForm] = useState<FuelForm>(emptyFuelForm);
  const [isSaving, setIsSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<BoatFuelLog | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [visibleMonthKey, setVisibleMonthKey] = useState(getInitialMonthKey);
  const [visibleYear, setVisibleYear] = useState(getInitialYear);
  const monthTotal = getFuelMonthTotal(boat.fuelLogs, visibleMonthKey);
  const yearTotal = getFuelYearTotal(boat.fuelLogs, visibleYear);

  const openCreate = () => {
    setForm(emptyFuelForm);
    setIsFormOpen(true);
  };

  const openEdit = (log: BoatFuelLog) => {
    setForm({
      id: log.id,
      purchasedAt: log.purchasedAt,
      totalAmount: log.totalAmount?.toString() ?? "",
    });
    setIsFormOpen(true);
  };

  const closeForm = () => {
    if (isSaving) return;
    setIsFormOpen(false);
    setForm(emptyFuelForm);
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      const isEditing = Boolean(form.id);
      const payload = { centerId, purchasedAt: form.purchasedAt, totalAmount: Number(form.totalAmount) };
      if (form.id) {
        await fetchJson(`/api/boats/${boat.id}/fuel-logs/${form.id}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await fetchJson(`/api/boats/${boat.id}/fuel-logs`, { method: "POST", body: JSON.stringify(payload) });
      }
      setForm(emptyFuelForm);
      setIsFormOpen(false);
      await onReload();
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: isEditing
          ? es.boats.notifications.fuelUpdated
          : es.boats.notifications.fuelCreated,
      });
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.boats.errors.fuelSaveFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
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
    try {
      await fetchJson(`/api/boats/${boat.id}/fuel-logs/${pendingDelete.id}?centerId=${centerId}`, { method: "DELETE" });
      if (form.id === pendingDelete.id) {
        setForm(emptyFuelForm);
        setIsFormOpen(false);
      }
      setPendingDelete(null);
      await onReload();
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.boats.notifications.fuelDeleted,
      });
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : es.boats.errors.deleteFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Section title={es.boats.fuel} action={<AddRelationButton label={es.boats.newFuelLog} onClick={openCreate} />}>
      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <FuelPeriodSummary
          label={getMonthSummaryLabel(visibleMonthKey)}
          total={monthTotal}
          onPrevious={() => setVisibleMonthKey((current) => addMonthsToKey(current, -1))}
          onNext={() => setVisibleMonthKey((current) => addMonthsToKey(current, 1))}
          previousLabel={es.boats.previousMonth}
          nextLabel={es.boats.nextMonth}
        />
        <FuelPeriodSummary
          label={getYearSummaryLabel(visibleYear)}
          total={yearTotal}
          onPrevious={() => setVisibleYear((current) => current - 1)}
          onNext={() => setVisibleYear((current) => current + 1)}
          previousLabel={es.boats.previousYear}
          nextLabel={es.boats.nextYear}
        />
      </div>

      <div className="divide-y divide-[var(--app-border-subtle)]">
        {boat.fuelLogs.map((log) => (
          <div key={log.id} className="grid gap-2 py-3 sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <p className="text-sm font-semibold text-[var(--app-text-primary)]">{formatMoney(log.totalAmount)}</p>
              <p className="text-xs text-[var(--app-text-secondary)]">{formatDate(log.purchasedAt)}</p>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-2 pl-5">
              <button type="button" className="divey-table-action-button" onClick={() => openEdit(log)} aria-label={es.boats.actions.edit}><PencilIcon /></button>
              <button type="button" className="divey-table-action-button text-[#D64535]" onClick={() => setPendingDelete(log)} aria-label={es.boats.actions.delete}><TrashBinIcon /></button>
            </div>
          </div>
        ))}
      </div>

      <RelationFormModal isOpen={isFormOpen} onClose={closeForm} title={form.id ? es.boats.editFuelLog : es.boats.newFuelLog}>
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <DatePicker id="fuel-date" label={es.boats.performedAtLabel} value={form.purchasedAt} onValueChange={(value) => setForm((current) => ({ ...current, purchasedAt: value }))} />
            </div>
            <div>
              <Label htmlFor="fuel-total">{es.boats.fuelAmountLabel}</Label>
              <Input id="fuel-total" type="number" step={0.01} value={form.totalAmount} onChange={(event) => setForm((current) => ({ ...current, totalAmount: event.target.value }))} />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closeForm} disabled={isSaving}>{es.boats.cancel}</Button>
            <Button size="sm" variant="primary" type="submit" disabled={isSaving}>{isSaving ? es.boats.saving : es.boats.save}</Button>
          </div>
        </form>
      </RelationFormModal>

      <DeleteRelationModal isOpen={Boolean(pendingDelete)} isDeleting={isDeleting} onClose={closeDelete} onConfirm={() => void confirmDelete()} />
    </Section>
  );
}

export default function BoatDetail({ boatId }: { boatId: string }) {
  const [boat, setBoat] = useState<Boat | null>(null);
  const [mainForm, setMainForm] = useState<BoatMainForm | null>(null);
  const [staff, setStaff] = useState<StaffOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBoat = async () => {
    const payload = await fetchJson<{ boat: Boat }>(`/api/boats/${boatId}?centerId=${centerId}`);
    setBoat(payload.boat);
    setMainForm(toMainForm(payload.boat));
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const [boatPayload, staffPayload] = await Promise.all([
          fetchJson<{ boat: Boat }>(`/api/boats/${boatId}?centerId=${centerId}`),
          fetchJson<{ staff: StaffOption[] }>(`/api/staff?centerId=${centerId}`),
        ]);
        setBoat(boatPayload.boat);
        setMainForm(toMainForm(boatPayload.boat));
        setStaff(staffPayload.staff);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : es.boats.errors.detailLoadFailed);
      } finally {
        setIsLoading(false);
      }
    };

    void loadData();
  }, [boatId]);

  if (isLoading) {
    return (
      <div>
        <PageBreadcrumb pageTitle={es.boats.detailTitleFallback} />
        <div className="rounded-[22px] border border-[var(--app-border-soft)] bg-white p-6 text-sm font-medium text-[var(--app-text-secondary)]">{es.boats.loading}</div>
      </div>
    );
  }

  if (error || !boat || !mainForm) {
    return <div className="rounded-xl border border-[#F5BDB4] bg-[#FFE7E3] px-4 py-3 text-sm font-medium text-[#D64535]">{error ?? es.boats.errors.detailLoadFailed}</div>;
  }

  const updateMainForm: UpdateBoatMainForm = (updater) => {
    setMainForm((current) => (current ? updater(current) : current));
  };
  const pageTitle = `${es.boats.detailTitlePrefix} ${mainForm.name.trim() || boat.name}`;

  return (
    <div className="flex flex-col gap-6">
      <PageBreadcrumb pageTitle={pageTitle} />

      <div className="flex justify-end">
        <Link href="/boats" className="inline-flex items-center rounded-lg border border-[var(--app-border-soft)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--app-divey-teal-dark)] transition hover:bg-[#F2FAFB]">
          {es.boats.backToList}
        </Link>
      </div>

      <BoatHero boat={boat} form={mainForm} />

      <BoatMainDataCard boat={boat} form={mainForm} setForm={updateMainForm} onReload={loadBoat} />

      <div className="grid gap-5 xl:grid-cols-2">
        <SkippersCard boat={boat} staff={staff} onReload={loadBoat} />
        <EngineHoursCard boat={boat} onReload={loadBoat} />
      </div>

      <ChecklistCard boat={boat} onReload={loadBoat} />

      <div className="grid gap-5 xl:grid-cols-2">
        <DocumentsCard boat={boat} onReload={loadBoat} />
        <MaintenanceCard boat={boat} onReload={loadBoat} />
      </div>

      <FuelCard boat={boat} onReload={loadBoat} />
    </div>
  );
}
