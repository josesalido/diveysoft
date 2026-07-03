"use client";

import AddIconButton from "@/components/common/AddIconButton";
import ColorPicker from "@/components/common/ColorPicker";
import DatePicker from "@/components/form/date-picker";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { es, getRoleColorLabel } from "@/i18n/es";
import { PencilIcon, TrashBinIcon } from "@/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  centerId,
  DivePass,
  DivePassAddon,
  DivePassPrice,
  fetchJson,
  formatDate,
  formatMoney,
  RoleColor,
} from "./dive-pass-types";

type PriceFormState = {
  id?: string;
  startDate: string;
  priceAmount: string;
};

type AddonFormState = {
  id?: string;
  name: string;
  priceAmount: string;
};

type DeleteTarget =
  | { type: "price"; id: string }
  | { type: "addon"; id: string };

const emptyPriceForm: PriceFormState = {
  startDate: "",
  priceAmount: "",
};

const emptyAddonForm: AddonFormState = {
  name: "",
  priceAmount: "",
};

function CurrentPriceBadge() {
  return (
    <span className="inline-flex items-center rounded-full border border-[#9BD8B5] bg-[#E7F8EF] px-2.5 py-0.5 text-theme-xs font-semibold uppercase text-[#15804C]">
      {es.divePasses.currentPrice}
    </span>
  );
}

export default function DivePassDetail({ divePassId }: { divePassId: string }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [divePass, setDivePass] = useState<DivePass | null>(null);
  const [colors, setColors] = useState<RoleColor[]>([]);
  const [name, setName] = useState("");
  const [colorId, setColorId] = useState("");
  const [priceForm, setPriceForm] = useState<PriceFormState>(emptyPriceForm);
  const [addonForm, setAddonForm] = useState<AddonFormState>(emptyAddonForm);
  const [priceModalOpen, setPriceModalOpen] = useState(false);
  const [addonModalOpen, setAddonModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isChildSaving, setIsChildSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedColor = useMemo(
    () => colors.find((color) => color.id === colorId) ?? colors[0],
    [colors, colorId],
  );

  const loadDetail = useCallback(async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    setError(null);

    try {
      const [colorsPayload, divePassPayload] = await Promise.all([
        fetchJson<{ colors: RoleColor[] }>("/api/role-colors"),
        fetchJson<{ divePass: DivePass }>(`/api/dive-passes/${divePassId}?centerId=${centerId}`),
      ]);

      setColors(colorsPayload.colors);
      setDivePass(divePassPayload.divePass);
      setName(divePassPayload.divePass.name);
      setColorId(divePassPayload.divePass.colorId);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : es.divePasses.errors.detailLoadFailed);
    } finally {
      if (showLoading) setIsLoading(false);
    }
  }, [divePassId]);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    void loadDetail();
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [divePassId, loadDetail]);

  const saveDivePass = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      const result = await fetchJson<{ divePass: DivePass }>(`/api/dive-passes/${divePassId}`, {
        method: "PUT",
        body: JSON.stringify({ centerId, name, colorId: colorId || selectedColor?.id }),
      });
      setDivePass(result.divePass);
      setName(result.divePass.name);
      setColorId(result.divePass.colorId);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.divePasses.notifications.divePassUpdated,
      });
      router.push("/administration/dive-passes");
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

  const openPriceModal = (price?: DivePassPrice) => {
    setPriceForm(
      price
        ? {
            id: price.id,
            startDate: price.startDate,
            priceAmount: String(price.priceAmount),
          }
        : emptyPriceForm,
    );
    setPriceModalOpen(true);
  };

  const openAddonModal = (addon?: DivePassAddon) => {
    setAddonForm(
      addon
        ? {
            id: addon.id,
            name: addon.name,
            priceAmount: String(addon.priceAmount),
          }
        : emptyAddonForm,
    );
    setAddonModalOpen(true);
  };

  const closePriceModal = () => {
    if (isChildSaving) return;
    setPriceModalOpen(false);
  };

  const closeAddonModal = () => {
    if (isChildSaving) return;
    setAddonModalOpen(false);
  };

  const savePrice = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsChildSaving(true);
    setError(null);

    try {
      const isEditingPrice = Boolean(priceForm.id);
      const payload = {
        centerId,
        startDate: priceForm.startDate,
        priceAmount: Number(priceForm.priceAmount),
      };
      const path = priceForm.id
        ? `/api/dive-passes/${divePassId}/prices/${priceForm.id}`
        : `/api/dive-passes/${divePassId}/prices`;

      await fetchJson<{ price: DivePassPrice }>(path, {
        method: priceForm.id ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      setPriceModalOpen(false);
      await loadDetail(false);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: isEditingPrice
          ? es.divePasses.notifications.priceUpdated
          : es.divePasses.notifications.priceCreated,
      });
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.divePasses.errors.priceSaveFailed;
      setError(message);
      showToast({
        variant: "error",
        title: es.toast.errorTitle,
        message,
      });
    } finally {
      setIsChildSaving(false);
    }
  };

  const saveAddon = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsChildSaving(true);
    setError(null);

    try {
      const isEditingAddon = Boolean(addonForm.id);
      const payload = {
        centerId,
        name: addonForm.name,
        priceAmount: Number(addonForm.priceAmount),
      };
      const path = addonForm.id
        ? `/api/dive-passes/${divePassId}/addons/${addonForm.id}`
        : `/api/dive-passes/${divePassId}/addons`;

      await fetchJson<{ addon: DivePassAddon }>(path, {
        method: addonForm.id ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      setAddonModalOpen(false);
      await loadDetail(false);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: isEditingAddon
          ? es.divePasses.notifications.addonUpdated
          : es.divePasses.notifications.addonCreated,
      });
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.divePasses.errors.addonSaveFailed;
      setError(message);
      showToast({
        variant: "error",
        title: es.toast.errorTitle,
        message,
      });
    } finally {
      setIsChildSaving(false);
    }
  };

  const closeDelete = () => {
    if (isDeleting) return;
    setDeleteTarget(null);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    setIsDeleting(true);
    setError(null);

    try {
      const relation = deleteTarget.type === "price" ? "prices" : "addons";
      await fetchJson<void>(
        `/api/dive-passes/${divePassId}/${relation}/${deleteTarget.id}?centerId=${centerId}`,
        { method: "DELETE" },
      );
      const deletedType = deleteTarget.type;
      setDeleteTarget(null);
      await loadDetail(false);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message:
          deletedType === "price"
            ? es.divePasses.notifications.priceDeleted
            : es.divePasses.notifications.addonDeleted,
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

  if (isLoading) {
    return (
      <div className="rounded-[22px] border border-[var(--app-border-soft)] bg-white p-6 text-sm font-medium text-[var(--app-text-secondary)]">
        {es.divePasses.loading}
      </div>
    );
  }

  if (!divePass) {
    return (
      <div className="rounded-[22px] border border-[var(--app-border-soft)] bg-white p-6 text-sm font-medium text-[#D64535]">
        {error ?? es.divePasses.errors.detailLoadFailed}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Link
          href="/administration/dive-passes"
          className="inline-flex items-center rounded-lg border border-[var(--app-border-soft)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--app-divey-teal-dark)] transition hover:bg-[#F2FAFB]"
        >
          {es.divePasses.backToList}
        </Link>
      </div>

      {error && (
        <div className="rounded-xl border border-[#F5BDB4] bg-[#FFE7E3] px-4 py-3 text-sm font-medium text-[#D64535]">
          {error}
        </div>
      )}

      <form
        onSubmit={saveDivePass}
        className="rounded-[24px] border border-[var(--app-border-soft)] bg-white p-6 shadow-[0_22px_50px_rgba(20,75,90,0.07),0_4px_14px_rgba(20,75,90,0.04)]"
      >
        <div>
          <div>
            <h3 className="text-lg font-semibold text-[var(--app-text-primary)]">
              {es.divePasses.administration}
            </h3>
            <p className="mt-1 text-sm text-[var(--app-text-secondary)]">
              {es.divePasses.description}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,0.45fr)_minmax(0,0.55fr)]">
          <div>
            <Label htmlFor="dive-pass-name">{es.divePasses.nameLabel}</Label>
            <Input
              id="dive-pass-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div>
            <Label>{es.divePasses.colorLabel}</Label>
            <ColorPicker
              colors={colors}
              value={selectedColor?.id ?? colorId}
              onChange={setColorId}
              getLabel={getRoleColorLabel}
              ariaLabel={es.divePasses.colorLabel}
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Button size="sm" variant="primary" type="submit" disabled={isSaving}>
            {isSaving ? es.divePasses.saving : es.divePasses.save}
          </Button>
        </div>
      </form>

      <section className="rounded-[22px] border border-[var(--app-border-soft)] bg-white p-5 shadow-[0_22px_50px_rgba(20,75,90,0.07),0_4px_14px_rgba(20,75,90,0.04)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--app-text-primary)]">{es.divePasses.prices}</h3>
            <p className="mt-1 text-sm text-[var(--app-text-secondary)]">{es.divePasses.pricesDescription}</p>
            <p className="mt-1 text-theme-xs text-[var(--app-text-muted)]">{es.divePasses.priceContinuityHelp}</p>
          </div>
          <AddIconButton label={es.divePasses.newPrice} onClick={() => openPriceModal()} />
        </div>

        <div className="mt-4 divide-y divide-[var(--app-border-soft)] overflow-hidden rounded-2xl border border-[var(--app-border-soft)]">
          {divePass.prices.length === 0 ? (
            <div className="px-4 py-5 text-sm text-[var(--app-text-secondary)]">{es.divePasses.noPrices}</div>
          ) : (
            divePass.prices.map((price) => (
              <div key={price.id} className="grid gap-4 px-4 py-4 md:grid-cols-[1fr_auto_auto] md:items-center">
                <div>
                  <div className="font-semibold text-[var(--app-text-primary)]">
                    {formatDate(price.startDate)} - {formatDate(price.endDate)}
                  </div>
                  <div className="mt-1 text-sm text-[var(--app-text-secondary)]">{formatMoney(price.priceAmount)}</div>
                </div>
                <div>{price.current && <CurrentPriceBadge />}</div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    className="divey-table-action-button"
                    onClick={() => openPriceModal(price)}
                    aria-label={es.divePasses.editPrice}
                  >
                    <PencilIcon />
                  </button>
                  <button
                    type="button"
                    className="divey-table-action-button text-[#D64535]"
                    onClick={() => setDeleteTarget({ type: "price", id: price.id })}
                    aria-label={es.divePasses.actions.delete}
                  >
                    <TrashBinIcon />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="rounded-[22px] border border-[var(--app-border-soft)] bg-white p-5 shadow-[0_22px_50px_rgba(20,75,90,0.07),0_4px_14px_rgba(20,75,90,0.04)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--app-text-primary)]">{es.divePasses.addons}</h3>
            <p className="mt-1 text-sm text-[var(--app-text-secondary)]">{es.divePasses.addonsDescription}</p>
          </div>
          <AddIconButton label={es.divePasses.newAddon} onClick={() => openAddonModal()} />
        </div>

        <div className="mt-4 divide-y divide-[var(--app-border-soft)] overflow-hidden rounded-2xl border border-[var(--app-border-soft)]">
          {divePass.addons.length === 0 ? (
            <div className="px-4 py-5 text-sm text-[var(--app-text-secondary)]">{es.divePasses.noAddons}</div>
          ) : (
            divePass.addons.map((addon) => (
              <div key={addon.id} className="grid gap-4 px-4 py-4 md:grid-cols-[1fr_auto_auto] md:items-center">
                <div className="font-semibold text-[var(--app-text-primary)]">{addon.name}</div>
                <div className="text-sm font-semibold text-[var(--app-text-secondary)]">{formatMoney(addon.priceAmount)}</div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    className="divey-table-action-button"
                    onClick={() => openAddonModal(addon)}
                    aria-label={es.divePasses.editAddon}
                  >
                    <PencilIcon />
                  </button>
                  <button
                    type="button"
                    className="divey-table-action-button text-[#D64535]"
                    onClick={() => setDeleteTarget({ type: "addon", id: addon.id })}
                    aria-label={es.divePasses.actions.delete}
                  >
                    <TrashBinIcon />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <Modal isOpen={priceModalOpen} onClose={closePriceModal} className="max-w-[560px] p-6 lg:p-8">
        <form onSubmit={savePrice} className="flex flex-col gap-5">
          <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">
            {priceForm.id ? es.divePasses.editPrice : es.divePasses.newPrice}
          </h4>
          <DatePicker
            id="dive-pass-price-start"
            value={priceForm.startDate}
            onValueChange={(value) => setPriceForm((current) => ({ ...current, startDate: value }))}
            label={es.divePasses.startDateLabel}
          />
          <div>
            <Label htmlFor="dive-pass-price-amount">{es.divePasses.priceAmountLabel}</Label>
            <Input
              id="dive-pass-price-amount"
              type="number"
              min="0"
              step={0.01}
              inputMode="decimal"
              value={priceForm.priceAmount}
              onChange={(event) => setPriceForm((current) => ({ ...current, priceAmount: event.target.value }))}
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closePriceModal}>
              {es.divePasses.cancel}
            </Button>
            <Button size="sm" variant="primary" type="submit" disabled={isChildSaving}>
              {isChildSaving ? es.divePasses.saving : es.divePasses.save}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={addonModalOpen} onClose={closeAddonModal} className="max-w-[560px] p-6 lg:p-8">
        <form onSubmit={saveAddon} className="flex flex-col gap-5">
          <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">
            {addonForm.id ? es.divePasses.editAddon : es.divePasses.newAddon}
          </h4>
          <div>
            <Label htmlFor="dive-pass-addon-name">{es.divePasses.addonNameLabel}</Label>
            <Input
              id="dive-pass-addon-name"
              value={addonForm.name}
              onChange={(event) => setAddonForm((current) => ({ ...current, name: event.target.value }))}
            />
          </div>
          <div>
            <Label htmlFor="dive-pass-addon-price">{es.divePasses.addonPriceLabel}</Label>
            <Input
              id="dive-pass-addon-price"
              type="number"
              min="0"
              step={0.01}
              inputMode="decimal"
              value={addonForm.priceAmount}
              onFocus={(event) => event.currentTarget.select()}
              onChange={(event) => setAddonForm((current) => ({ ...current, priceAmount: event.target.value }))}
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={closeAddonModal}>
              {es.divePasses.cancel}
            </Button>
            <Button size="sm" variant="primary" type="submit" disabled={isChildSaving}>
              {isChildSaving ? es.divePasses.saving : es.divePasses.save}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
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
