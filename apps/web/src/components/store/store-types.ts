import { es } from "@/i18n/es";
import { apiRequestUrl, resolveApiBaseUrl } from "@/lib/api";

export type StoreFieldType = "text" | "number" | "select" | "radio" | "checkbox" | "textarea" | "file";
export type StoreProductType = "physical" | "service";
export type StoreProductStatus = "active" | "draft" | "archived";
export type StoreMediaType = "image" | "youtube" | "video";
export type StoreStockMovementType =
  | "initial"
  | "purchase"
  | "sale"
  | "adjustment"
  | "return"
  | "loss"
  | "reservation"
  | "release";

export type StoreCategoryFieldOption = {
  id: string;
  centerId: string;
  fieldId: string;
  optionKey: string;
  label: string;
  defaultSelected: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type StoreCategoryField = {
  id: string;
  centerId: string;
  categoryId: string;
  sourceFieldId: string | null;
  fieldKey: string;
  label: string;
  fieldType: StoreFieldType;
  required: boolean;
  helpText: string;
  placeholder: string;
  unit: string | null;
  defaultValue: string | null;
  priceDriver: boolean;
  sortOrder: number;
  active: boolean;
  options: StoreCategoryFieldOption[];
  createdAt: string;
  updatedAt: string;
};

export type StoreCategory = {
  id: string;
  centerId: string;
  parentId: string | null;
  categoryKey: string | null;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  path: string;
  sortOrder: number;
  active: boolean;
  onlineVisible: boolean;
  fields: StoreCategoryField[];
  productCount: number;
  childCount: number;
  createdAt: string;
  updatedAt: string;
};

export type StoreProductFieldValue = {
  id: string;
  centerId: string;
  productId: string;
  fieldId: string;
  optionId: string | null;
  valueText: string | null;
  valueNumber: number | null;
  valueBoolean: boolean | null;
  fileId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type StoreProductOptionPrice = {
  id: string;
  centerId: string;
  productId: string;
  fieldId: string;
  optionId: string;
  priceAmount: number;
  createdAt: string;
  updatedAt: string;
};

export type StoreProductMedia = {
  id: string;
  centerId: string;
  productId: string;
  mediaType: StoreMediaType;
  title: string;
  mediaUrl: string;
  youtubeCode: string | null;
  altText: string;
  cover: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type StoreProductFile = {
  id: string;
  centerId: string;
  productId: string;
  fileName: string;
  fileUrl: string;
  fileType: string | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type StoreStockMovement = {
  id: string;
  centerId: string;
  productId: string;
  movementType: StoreStockMovementType;
  quantityDelta: number;
  unitCost: number | null;
  reason: string;
  reference: string | null;
  occurredAt: string;
  createdBy: string | null;
  createdAt: string;
};

export type StoreProduct = {
  id: string;
  centerId: string;
  categoryId: string;
  category: StoreCategory | null;
  title: string;
  slug: string;
  reference: string | null;
  barcode: string | null;
  brand: string | null;
  supplierReference: string | null;
  productType: StoreProductType;
  publicPrice: number;
  supplierPrice: number;
  taxRate: number;
  shortDescription: string;
  description: string;
  status: StoreProductStatus;
  trackStock: boolean;
  stockOnHand: number;
  minStockAlert: number;
  internalLocation: string | null;
  onlineVisible: boolean;
  onlineStockPolicy: string;
  onlineReservedMinimum: number;
  active: boolean;
  fieldValues: StoreProductFieldValue[];
  optionPrices: StoreProductOptionPrice[];
  media: StoreProductMedia[];
  files: StoreProductFile[];
  stockMovements: StoreStockMovement[];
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
    throw new Error(es.store.errors.operationFailed);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export function formatMoney(value: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

export function formatDate(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export function categoryDepth(category: StoreCategory) {
  return category.path.split("/").filter(Boolean).length - 1;
}

export function categoryLabel(category: StoreCategory) {
  return `${"— ".repeat(Math.max(0, categoryDepth(category)))}${category.name}`;
}
