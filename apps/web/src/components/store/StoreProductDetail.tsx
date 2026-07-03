"use client";

import AddIconButton from "@/components/common/AddIconButton";
import DatePicker from "@/components/form/date-picker";
import Checkbox from "@/components/form/input/Checkbox";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Label from "@/components/form/Label";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { es } from "@/i18n/es";
import { CopyIcon, PencilIcon, TrashBinIcon } from "@/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  categoryLabel,
  centerId,
  fetchJson,
  formatDate,
  StoreCategory,
  StoreCategoryField,
  StoreMediaType,
  StoreProduct,
  StoreProductFile,
  StoreProductMedia,
  StoreProductStatus,
  StoreProductType,
  StoreStockMovementType,
} from "./store-types";

type ProductForm = {
  title: string;
  categoryId: string;
  reference: string;
  barcode: string;
  brand: string;
  supplierReference: string;
  productType: StoreProductType;
  publicPrice: string;
  supplierPrice: string;
  taxRate: string;
  shortDescription: string;
  description: string;
  status: StoreProductStatus;
  trackStock: boolean;
  minStockAlert: string;
  internalLocation: string;
  onlineVisible: boolean;
  onlineStockPolicy: string;
  onlineReservedMinimum: string;
  fieldValues: Record<string, string | boolean>;
  optionPrices: Record<string, string>;
};

type MediaForm = {
  id?: string;
  mediaType: StoreMediaType;
  title: string;
  mediaUrl: string;
  youtubeCode: string;
  altText: string;
  cover: boolean;
};

type FileForm = {
  id?: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  notes: string;
};

type StockForm = {
  movementType: StoreStockMovementType;
  quantityDelta: string;
  unitCost: string;
  reason: string;
  reference: string;
  occurredAt: string;
};

type DeleteTarget =
  | { type: "media"; id: string }
  | { type: "file"; id: string };

const emptyMediaForm: MediaForm = {
  mediaType: "image",
  title: "",
  mediaUrl: "",
  youtubeCode: "",
  altText: "",
  cover: false,
};

const emptyFileForm: FileForm = {
  fileName: "",
  fileUrl: "",
  fileType: "",
  notes: "",
};

const emptyStockForm: StockForm = {
  movementType: "adjustment",
  quantityDelta: "",
  unitCost: "",
  reason: "",
  reference: "",
  occurredAt: new Date().toISOString().slice(0, 10),
};

const inputClass =
  "h-11 w-full rounded-lg border border-[var(--app-border-soft)] bg-transparent px-4 py-2.5 text-sm text-[var(--app-text-primary)] shadow-theme-xs focus:border-[var(--app-divey-teal)] focus:outline-hidden focus:ring-3 focus:ring-brand-500/10";

function productToForm(product: StoreProduct): ProductForm {
  const fieldValues: Record<string, string | boolean> = {};
  const optionPrices: Record<string, string> = {};

  for (const value of product.fieldValues) {
    fieldValues[value.fieldId] =
      value.optionId ?? value.fileId ?? value.valueText ?? value.valueNumber?.toString() ?? value.valueBoolean ?? "";
  }

  for (const price of product.optionPrices) {
    optionPrices[price.optionId] = String(price.priceAmount);
  }

  return {
    title: product.title,
    categoryId: product.categoryId,
    reference: product.reference ?? "",
    barcode: product.barcode ?? "",
    brand: product.brand ?? "",
    supplierReference: product.supplierReference ?? "",
    productType: product.productType,
    publicPrice: String(product.publicPrice),
    supplierPrice: String(product.supplierPrice),
    taxRate: String(product.taxRate),
    shortDescription: product.shortDescription,
    description: product.description,
    status: product.status,
    trackStock: product.trackStock,
    minStockAlert: String(product.minStockAlert),
    internalLocation: product.internalLocation ?? "",
    onlineVisible: product.onlineVisible,
    onlineStockPolicy: product.onlineStockPolicy,
    onlineReservedMinimum: String(product.onlineReservedMinimum),
    fieldValues,
    optionPrices,
  };
}

function fieldValuePayload(field: StoreCategoryField, value: string | boolean | undefined) {
  if (field.fieldType === "checkbox") {
    return {
      fieldId: field.id,
      optionId: null,
      valueText: null,
      valueNumber: null,
      valueBoolean: Boolean(value),
      fileId: null,
    };
  }

  if (field.fieldType === "number") {
    return {
      fieldId: field.id,
      optionId: null,
      valueText: null,
      valueNumber: value === "" || value === undefined ? null : Number(value),
      valueBoolean: null,
      fileId: null,
    };
  }

  if (field.fieldType === "select" || field.fieldType === "radio") {
    return {
      fieldId: field.id,
      optionId: typeof value === "string" && value ? value : null,
      valueText: null,
      valueNumber: null,
      valueBoolean: null,
      fileId: null,
    };
  }

  if (field.fieldType === "file") {
    return {
      fieldId: field.id,
      optionId: null,
      valueText: null,
      valueNumber: null,
      valueBoolean: null,
      fileId: typeof value === "string" && value ? value : null,
    };
  }

  return {
    fieldId: field.id,
    optionId: null,
    valueText: typeof value === "string" ? value : "",
    valueNumber: null,
    valueBoolean: null,
    fileId: null,
  };
}

function Card({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="rounded-[22px] border border-[var(--app-border-soft)] bg-white p-5 shadow-[0_22px_50px_rgba(20,75,90,0.07),0_4px_14px_rgba(20,75,90,0.04)]">
      <div className="mb-5 flex items-start justify-between gap-4">
        <h3 className="text-base font-semibold text-[var(--app-text-primary)]">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

export default function StoreProductDetail({ productId }: { productId: string }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [product, setProduct] = useState<StoreProduct | null>(null);
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [form, setForm] = useState<ProductForm | null>(null);
  const [mediaForm, setMediaForm] = useState<MediaForm>(emptyMediaForm);
  const [fileForm, setFileForm] = useState<FileForm>(emptyFileForm);
  const [stockForm, setStockForm] = useState<StockForm>(emptyStockForm);
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [fileModalOpen, setFileModalOpen] = useState(false);
  const [stockModalOpen, setStockModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedCategory = useMemo(
    () => categories.find((category) => category.id === form?.categoryId) ?? product?.category ?? null,
    [categories, form?.categoryId, product?.category],
  );
  const priceDriver = selectedCategory?.fields.find((field) => field.priceDriver) ?? null;

  const loadData = useCallback(async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    setError(null);
    try {
      const [productPayload, categoriesPayload] = await Promise.all([
        fetchJson<{ product: StoreProduct }>(`/api/store/products/${productId}?centerId=${centerId}`),
        fetchJson<{ categories: StoreCategory[] }>(`/api/store/categories?centerId=${centerId}`),
      ]);
      setProduct(productPayload.product);
      setCategories(categoriesPayload.categories);
      setForm(productToForm(productPayload.product));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : es.store.errors.loadFailed);
    } finally {
      if (showLoading) setIsLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    void loadData();
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [loadData]);

  const setField = (key: keyof ProductForm, value: string | boolean) => {
    setForm((current) => current ? { ...current, [key]: value } : current);
  };

  const setDynamicValue = (fieldId: string, value: string | boolean) => {
    setForm((current) =>
      current
        ? { ...current, fieldValues: { ...current.fieldValues, [fieldId]: value } }
        : current,
    );
  };

  const saveProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form || !selectedCategory) return;
    setIsSaving(true);
    try {
      const optionPrices = priceDriver
        ? priceDriver.options
            .map((option) => ({
              fieldId: priceDriver.id,
              optionId: option.id,
              priceAmount: Number(form.optionPrices[option.id] || 0),
            }))
            .filter((price) => price.priceAmount >= 0)
        : [];

      const payload = await fetchJson<{ product: StoreProduct }>(`/api/store/products/${productId}`, {
        method: "PUT",
        body: JSON.stringify({
          centerId,
          title: form.title,
          categoryId: form.categoryId,
          reference: form.reference || null,
          barcode: form.barcode || null,
          brand: form.brand || null,
          supplierReference: form.supplierReference || null,
          productType: form.productType,
          publicPrice: Number(form.publicPrice || 0),
          supplierPrice: Number(form.supplierPrice || 0),
          taxRate: Number(form.taxRate || 0),
          shortDescription: form.shortDescription,
          description: form.description,
          status: form.status,
          trackStock: form.trackStock,
          minStockAlert: Number(form.minStockAlert || 0),
          internalLocation: form.internalLocation || null,
          onlineVisible: form.onlineVisible,
          onlineStockPolicy: form.onlineStockPolicy,
          onlineReservedMinimum: Number(form.onlineReservedMinimum || 0),
          fieldValues: selectedCategory.fields.map((field) => fieldValuePayload(field, form.fieldValues[field.id])),
          optionPrices,
        }),
      });
      setProduct(payload.product);
      setForm(productToForm(payload.product));
      showToast({ variant: "success", title: es.toast.successTitle, message: es.store.notifications.productUpdated });
      router.push("/store-configuration/products");
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.store.errors.saveFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  const duplicateProduct = async () => {
    setIsSaving(true);
    try {
      const payload = await fetchJson<{ product: StoreProduct }>(`/api/store/products/${productId}/duplicate`, {
        method: "POST",
        body: JSON.stringify({ centerId }),
      });
      showToast({ variant: "success", title: es.toast.successTitle, message: es.store.notifications.productDuplicated });
      router.push(`/store-configuration/products/${payload.product.id}`);
    } catch (duplicateError) {
      const message = duplicateError instanceof Error ? duplicateError.message : es.store.errors.duplicateFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsSaving(false);
    }
  };

  const openMediaModal = (media?: StoreProductMedia) => {
    setMediaForm(
      media
        ? {
            id: media.id,
            mediaType: media.mediaType,
            title: media.title,
            mediaUrl: media.mediaUrl,
            youtubeCode: media.youtubeCode ?? "",
            altText: media.altText,
            cover: media.cover,
          }
        : emptyMediaForm,
    );
    setMediaModalOpen(true);
  };

  const saveMedia = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    const isEdit = Boolean(mediaForm.id);
    try {
      await fetchJson(
        mediaForm.id
          ? `/api/store/products/${productId}/media/${mediaForm.id}`
          : `/api/store/products/${productId}/media`,
        {
          method: mediaForm.id ? "PUT" : "POST",
          body: JSON.stringify({ centerId, ...mediaForm, youtubeCode: mediaForm.youtubeCode || null }),
        },
      );
      setMediaModalOpen(false);
      await loadData(false);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: isEdit ? es.store.notifications.mediaUpdated : es.store.notifications.mediaCreated,
      });
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.store.errors.saveFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsSaving(false);
    }
  };

  const openFileModal = (file?: StoreProductFile) => {
    setFileForm(
      file
        ? {
            id: file.id,
            fileName: file.fileName,
            fileUrl: file.fileUrl,
            fileType: file.fileType ?? "",
            notes: file.notes,
          }
        : emptyFileForm,
    );
    setFileModalOpen(true);
  };

  const saveFile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    const isEdit = Boolean(fileForm.id);
    try {
      await fetchJson(
        fileForm.id
          ? `/api/store/products/${productId}/files/${fileForm.id}`
          : `/api/store/products/${productId}/files`,
        {
          method: fileForm.id ? "PUT" : "POST",
          body: JSON.stringify({ centerId, ...fileForm, fileType: fileForm.fileType || null }),
        },
      );
      setFileModalOpen(false);
      await loadData(false);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: isEdit ? es.store.notifications.fileUpdated : es.store.notifications.fileCreated,
      });
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.store.errors.saveFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsSaving(false);
    }
  };

  const saveStockMovement = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      await fetchJson(`/api/store/products/${productId}/stock-movements`, {
        method: "POST",
        body: JSON.stringify({
          centerId,
          movementType: stockForm.movementType,
          quantityDelta: Number(stockForm.quantityDelta),
          unitCost: stockForm.unitCost ? Number(stockForm.unitCost) : null,
          reason: stockForm.reason,
          reference: stockForm.reference || null,
          occurredAt: stockForm.occurredAt,
        }),
      });
      setStockModalOpen(false);
      setStockForm(emptyStockForm);
      await loadData(false);
      showToast({ variant: "success", title: es.toast.successTitle, message: es.store.notifications.stockMovementCreated });
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.store.errors.saveFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await fetchJson<void>(
        `/api/store/products/${productId}/${deleteTarget.type === "media" ? "media" : "files"}/${deleteTarget.id}?centerId=${centerId}`,
        { method: "DELETE" },
      );
      const type = deleteTarget.type;
      setDeleteTarget(null);
      await loadData(false);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: type === "media" ? es.store.notifications.mediaDeleted : es.store.notifications.fileDeleted,
      });
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : es.store.errors.deleteFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading || !form) {
    return <div className="divey-component-card p-6">{es.store.loading}</div>;
  }

  if (!product) {
    return <div className="divey-component-card p-6 text-[#D64535]">{error ?? es.store.errors.loadFailed}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Link href="/store-configuration/products" className="inline-flex items-center rounded-lg border border-[var(--app-border-soft)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--app-divey-teal-dark)] transition hover:bg-[#F2FAFB]">
          {es.store.backToProducts}
        </Link>
      </div>
      {error && <div className="rounded-xl border border-[#F5BDB4] bg-[#FFE7E3] px-4 py-3 text-sm font-medium text-[#D64535]">{error}</div>}

      <form onSubmit={saveProduct} className="space-y-6">
        <Card title={es.store.productData} action={<Button size="sm" variant="outline" type="button" onClick={() => void duplicateProduct()} disabled={isSaving} startIcon={<CopyIcon />}>{es.store.duplicateProduct}</Button>}>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)_minmax(0,0.8fr)]">
            <div>
              <Label htmlFor="store-product-title">{es.store.titleLabel}</Label>
              <Input id="store-product-title" value={form.title} onChange={(event) => setField("title", event.target.value)} />
            </div>
            <div>
              <Label htmlFor="store-product-reference">{es.store.referenceLabel}</Label>
              <Input id="store-product-reference" value={form.reference} onChange={(event) => setField("reference", event.target.value)} />
            </div>
            <div>
              <Label htmlFor="store-product-status">{es.store.statusLabel}</Label>
              <select id="store-product-status" className={inputClass} value={form.status} onChange={(event) => setField("status", event.target.value as StoreProductStatus)}>
                {Object.entries(es.store.productStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-3">
            <div>
              <Label htmlFor="store-product-category">{es.store.categoryLabel}</Label>
              <select id="store-product-category" className={inputClass} value={form.categoryId} onChange={(event) => setField("categoryId", event.target.value)}>
                {categories.map((category) => <option key={category.id} value={category.id}>{categoryLabel(category)}</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor="store-product-type">{es.store.productTypeLabel}</Label>
              <select id="store-product-type" className={inputClass} value={form.productType} onChange={(event) => setField("productType", event.target.value as StoreProductType)}>
                {Object.entries(es.store.productTypes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor="store-product-barcode">{es.store.barcodeLabel}</Label>
              <Input id="store-product-barcode" value={form.barcode} onChange={(event) => setField("barcode", event.target.value)} />
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-4">
            <div>
              <Label htmlFor="store-product-brand">{es.store.brandLabel}</Label>
              <Input id="store-product-brand" value={form.brand} onChange={(event) => setField("brand", event.target.value)} />
            </div>
            <div>
              <Label htmlFor="store-product-supplier-reference">{es.store.supplierReferenceLabel}</Label>
              <Input id="store-product-supplier-reference" value={form.supplierReference} onChange={(event) => setField("supplierReference", event.target.value)} />
            </div>
            <div>
              <Label htmlFor="store-product-public-price">{es.store.publicPriceLabel}</Label>
              <Input id="store-product-public-price" type="number" min="0" step={0.01} value={form.publicPrice} onFocus={(event) => event.currentTarget.select()} onChange={(event) => setField("publicPrice", event.target.value)} />
            </div>
            <div>
              <Label htmlFor="store-product-supplier-price">{es.store.supplierPriceLabel}</Label>
              <Input id="store-product-supplier-price" type="number" min="0" step={0.01} value={form.supplierPrice} onFocus={(event) => event.currentTarget.select()} onChange={(event) => setField("supplierPrice", event.target.value)} />
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-[0.4fr_0.4fr_1fr]">
            <div>
              <Label htmlFor="store-product-tax">{es.store.taxRateLabel}</Label>
              <Input id="store-product-tax" type="number" min="0" step={0.01} value={form.taxRate} onChange={(event) => setField("taxRate", event.target.value)} />
            </div>
            <div>
              <Label htmlFor="store-product-location">{es.store.internalLocationLabel}</Label>
              <Input id="store-product-location" value={form.internalLocation} onChange={(event) => setField("internalLocation", event.target.value)} />
            </div>
            <div>
              <Label htmlFor="store-product-short-description">{es.store.shortDescriptionLabel}</Label>
              <Input id="store-product-short-description" value={form.shortDescription} onChange={(event) => setField("shortDescription", event.target.value)} />
            </div>
          </div>

          <div className="mt-5">
            <Label>{es.store.descriptionLabel}</Label>
            <TextArea rows={5} value={form.description} onChange={(value) => setField("description", value)} />
          </div>

          <div className="mt-6 flex justify-end">
            <Button size="sm" variant="primary" type="submit" disabled={isSaving}>{isSaving ? es.store.saving : es.store.save}</Button>
          </div>
        </Card>

        <Card title={es.store.customFields}>
          {!selectedCategory || selectedCategory.fields.length === 0 ? (
            <p className="text-sm text-[var(--app-text-secondary)]">{es.store.emptyFields}</p>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {selectedCategory.fields.map((field) => (
                <div key={field.id}>
                  <Label>{field.label}{field.unit ? ` (${field.unit})` : ""}</Label>
                  {field.fieldType === "textarea" ? (
                    <TextArea value={String(form.fieldValues[field.id] ?? "")} onChange={(value) => setDynamicValue(field.id, value)} />
                  ) : field.fieldType === "checkbox" ? (
                    <Checkbox label={field.label} checked={Boolean(form.fieldValues[field.id])} onChange={(checked) => setDynamicValue(field.id, checked)} />
                  ) : field.fieldType === "select" || field.fieldType === "radio" ? (
                    <select className={inputClass} value={String(form.fieldValues[field.id] ?? field.options.find((option) => option.defaultSelected)?.id ?? "")} onChange={(event) => setDynamicValue(field.id, event.target.value)}>
                      <option value="">{es.store.noPriceDriver}</option>
                      {field.options.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
                    </select>
                  ) : field.fieldType === "file" ? (
                    <select className={inputClass} value={String(form.fieldValues[field.id] ?? "")} onChange={(event) => setDynamicValue(field.id, event.target.value)}>
                      <option value="">{es.store.emptyFiles}</option>
                      {product.files.map((file) => <option key={file.id} value={file.id}>{file.fileName}</option>)}
                    </select>
                  ) : (
                    <Input type={field.fieldType === "number" ? "number" : "text"} value={String(form.fieldValues[field.id] ?? "")} onChange={(event) => setDynamicValue(field.id, event.target.value)} />
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title={es.store.pricingByOption}>
          {!priceDriver ? (
            <p className="text-sm text-[var(--app-text-secondary)]">{es.store.noPriceDriver}</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {priceDriver.options.map((option) => (
                <div key={option.id}>
                  <Label htmlFor={`price-${option.id}`}>{option.label}</Label>
                  <Input id={`price-${option.id}`} type="number" min="0" step={0.01} value={form.optionPrices[option.id] ?? ""} onFocus={(event) => event.currentTarget.select()} onChange={(event) => setForm((current) => current ? { ...current, optionPrices: { ...current.optionPrices, [option.id]: event.target.value } } : current)} />
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title={es.store.stock} action={<AddIconButton label={es.store.newStockMovement} onClick={() => setStockModalOpen(true)} />}>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[var(--app-border-soft)] p-4">
              <div className="text-theme-xs font-semibold uppercase text-[var(--app-text-muted)]">{es.store.stockOnHandLabel}</div>
              <div className="mt-2 text-2xl font-semibold text-[var(--app-text-primary)]">{product.stockOnHand}</div>
            </div>
            <div>
              <Label htmlFor="store-min-stock">{es.store.minStockAlertLabel}</Label>
              <Input id="store-min-stock" type="number" min="0" step={1} value={form.minStockAlert} onChange={(event) => setField("minStockAlert", event.target.value)} />
            </div>
            <div className="flex items-end">
              <Checkbox label={es.store.trackStockLabel} checked={form.trackStock} onChange={(checked) => setField("trackStock", checked)} />
            </div>
          </div>
          <div className="mt-5 divide-y divide-[var(--app-border-soft)] overflow-hidden rounded-2xl border border-[var(--app-border-soft)]">
            {product.stockMovements.length === 0 ? <div className="px-4 py-5 text-sm text-[var(--app-text-secondary)]">{es.store.emptyStockMovements}</div> : product.stockMovements.map((movement) => (
              <div key={movement.id} className="grid gap-3 px-4 py-3 md:grid-cols-[1fr_auto_auto] md:items-center">
                <div className="font-semibold text-[var(--app-text-primary)]">{es.store.movementTypes[movement.movementType]}</div>
                <div className="text-sm text-[var(--app-text-secondary)]">{formatDate(movement.occurredAt)}</div>
                <div className="text-sm font-semibold text-[var(--app-text-primary)]">{movement.quantityDelta}</div>
              </div>
            ))}
          </div>
        </Card>
      </form>

      <Card title={es.store.media} action={<AddIconButton label={es.store.newMedia} onClick={() => openMediaModal()} />}>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {product.media.length === 0 ? <p className="text-sm text-[var(--app-text-secondary)]">{es.store.emptyMedia}</p> : product.media.map((media) => (
            <div key={media.id} className="rounded-2xl border border-[var(--app-border-soft)] p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold text-[var(--app-text-primary)]">{media.title || es.store.mediaTypes[media.mediaType]}</div>
                  <div className="mt-1 truncate text-theme-xs text-[var(--app-text-muted)]">{media.mediaUrl}</div>
                </div>
                {media.cover && <Badge color="success">{es.store.coverLabel}</Badge>}
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button type="button" className="divey-table-action-button" onClick={() => openMediaModal(media)}><PencilIcon /></button>
                <button type="button" className="divey-table-action-button text-[#D64535]" onClick={() => setDeleteTarget({ type: "media", id: media.id })}><TrashBinIcon /></button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card title={es.store.files} action={<AddIconButton label={es.store.newFile} onClick={() => openFileModal()} />}>
        <div className="divide-y divide-[var(--app-border-soft)] overflow-hidden rounded-2xl border border-[var(--app-border-soft)]">
          {product.files.length === 0 ? <div className="px-4 py-5 text-sm text-[var(--app-text-secondary)]">{es.store.emptyFiles}</div> : product.files.map((file) => (
            <div key={file.id} className="grid gap-4 px-4 py-4 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <div className="font-semibold text-[var(--app-text-primary)]">{file.fileName}</div>
                <div className="mt-1 text-theme-xs text-[var(--app-text-muted)]">{file.fileUrl}</div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" className="divey-table-action-button" onClick={() => openFileModal(file)}><PencilIcon /></button>
                <button type="button" className="divey-table-action-button text-[#D64535]" onClick={() => setDeleteTarget({ type: "file", id: file.id })}><TrashBinIcon /></button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card title={es.store.futureOnline}>
        <p className="mb-5 text-sm text-[var(--app-text-secondary)]">{es.store.futureOnlineDescription}</p>
        <div className="grid gap-5 md:grid-cols-3">
          <Checkbox label={es.store.onlineVisibleLabel} checked={form.onlineVisible} onChange={(checked) => setField("onlineVisible", checked)} />
          <div>
            <Label htmlFor="online-policy">{es.store.onlineStockPolicyLabel}</Label>
            <select id="online-policy" className={inputClass} value={form.onlineStockPolicy} onChange={(event) => setField("onlineStockPolicy", event.target.value)}>
              {Object.entries(es.store.onlineStockPolicies).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <div>
            <Label htmlFor="online-reserved">{es.store.onlineReservedMinimumLabel}</Label>
            <Input id="online-reserved" type="number" min="0" value={form.onlineReservedMinimum} onChange={(event) => setField("onlineReservedMinimum", event.target.value)} />
          </div>
        </div>
      </Card>

      <Modal isOpen={mediaModalOpen} onClose={() => setMediaModalOpen(false)} className="max-w-[620px] p-6 lg:p-8">
        <form onSubmit={saveMedia} className="flex flex-col gap-5">
          <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">{mediaForm.id ? es.store.actions.edit : es.store.newMedia}</h4>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="media-type">{es.store.mediaTypeLabel}</Label>
              <select id="media-type" className={inputClass} value={mediaForm.mediaType} onChange={(event) => setMediaForm((current) => ({ ...current, mediaType: event.target.value as StoreMediaType }))}>
                {Object.entries(es.store.mediaTypes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor="media-title">{es.store.mediaTitleLabel}</Label>
              <Input id="media-title" value={mediaForm.title} onChange={(event) => setMediaForm((current) => ({ ...current, title: event.target.value }))} />
            </div>
          </div>
          <div>
            <Label htmlFor="media-url">{es.store.mediaUrlLabel}</Label>
            <Input id="media-url" value={mediaForm.mediaUrl} onChange={(event) => setMediaForm((current) => ({ ...current, mediaUrl: event.target.value }))} />
          </div>
          <div>
            <Label htmlFor="youtube-code">{es.store.youtubeCodeLabel}</Label>
            <Input id="youtube-code" value={mediaForm.youtubeCode} onChange={(event) => setMediaForm((current) => ({ ...current, youtubeCode: event.target.value }))} />
          </div>
          <Checkbox label={es.store.coverLabel} checked={mediaForm.cover} onChange={(checked) => setMediaForm((current) => ({ ...current, cover: checked }))} />
          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={() => setMediaModalOpen(false)}>{es.store.cancel}</Button>
            <Button size="sm" variant="primary" type="submit" disabled={isSaving}>{isSaving ? es.store.saving : es.store.save}</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={fileModalOpen} onClose={() => setFileModalOpen(false)} className="max-w-[620px] p-6 lg:p-8">
        <form onSubmit={saveFile} className="flex flex-col gap-5">
          <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">{fileForm.id ? es.store.actions.edit : es.store.newFile}</h4>
          <div>
            <Label htmlFor="file-name">{es.store.fileNameLabel}</Label>
            <Input id="file-name" value={fileForm.fileName} onChange={(event) => setFileForm((current) => ({ ...current, fileName: event.target.value }))} />
          </div>
          <div>
            <Label htmlFor="file-url">{es.store.fileUrlLabel}</Label>
            <Input id="file-url" value={fileForm.fileUrl} onChange={(event) => setFileForm((current) => ({ ...current, fileUrl: event.target.value }))} />
          </div>
          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={() => setFileModalOpen(false)}>{es.store.cancel}</Button>
            <Button size="sm" variant="primary" type="submit" disabled={isSaving}>{isSaving ? es.store.saving : es.store.save}</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={stockModalOpen} onClose={() => setStockModalOpen(false)} className="max-w-[620px] p-6 lg:p-8">
        <form onSubmit={saveStockMovement} className="flex flex-col gap-5">
          <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">{es.store.newStockMovement}</h4>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="movement-type">{es.store.movementTypeLabel}</Label>
              <select id="movement-type" className={inputClass} value={stockForm.movementType} onChange={(event) => setStockForm((current) => ({ ...current, movementType: event.target.value as StoreStockMovementType }))}>
                {Object.entries(es.store.movementTypes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
            <DatePicker id="movement-date" label={es.store.occurredAtLabel} value={stockForm.occurredAt} onValueChange={(value) => setStockForm((current) => ({ ...current, occurredAt: value }))} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="quantity-delta">{es.store.quantityDeltaLabel}</Label>
              <Input id="quantity-delta" type="number" step={1} value={stockForm.quantityDelta} onChange={(event) => setStockForm((current) => ({ ...current, quantityDelta: event.target.value }))} />
            </div>
            <div>
              <Label htmlFor="unit-cost">{es.store.unitCostLabel}</Label>
              <Input id="unit-cost" type="number" min="0" step={0.01} value={stockForm.unitCost} onChange={(event) => setStockForm((current) => ({ ...current, unitCost: event.target.value }))} />
            </div>
          </div>
          <div>
            <Label htmlFor="movement-reason">{es.store.reasonLabel}</Label>
            <Input id="movement-reason" value={stockForm.reason} onChange={(event) => setStockForm((current) => ({ ...current, reason: event.target.value }))} />
          </div>
          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={() => setStockModalOpen(false)}>{es.store.cancel}</Button>
            <Button size="sm" variant="primary" type="submit" disabled={isSaving}>{isSaving ? es.store.saving : es.store.save}</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} className="max-w-[520px] p-6 lg:p-8" showCloseButton={false}>
        <div className="flex flex-col gap-5">
          <div>
            <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">{es.store.deleteDialog.title}</h4>
            <p className="mt-2 text-sm text-[var(--app-text-secondary)]">{es.store.deleteDialog.description}</p>
          </div>
          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={() => setDeleteTarget(null)} disabled={isDeleting}>{es.store.deleteDialog.cancel}</Button>
            <Button size="sm" variant="primary" type="button" onClick={() => void confirmDelete()} disabled={isDeleting} className="!bg-[#A9443D] !text-white hover:!bg-[#91352F] disabled:!bg-[#D9A7A2]">
              {isDeleting ? es.store.deleteDialog.deleting : es.store.deleteDialog.confirm}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
