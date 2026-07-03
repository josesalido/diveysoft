import { es } from "@/i18n/es";
import { apiRequestUrl, resolveApiBaseUrl } from "@/lib/api";

export type RoleColor = {
  id: string;
  bg_color: string;
  text_color: string;
  border_color: string;
  sort_order: number;
};

export type DivePassPrice = {
  id: string;
  centerId: string;
  divePassId: string;
  startDate: string;
  endDate: string | null;
  priceAmount: number;
  current: boolean;
  createdAt: string;
  updatedAt: string;
};

export type DivePassAddon = {
  id: string;
  centerId: string;
  divePassId: string;
  addonKey: string | null;
  name: string;
  priceAmount: number;
  sortOrder: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type DivePass = {
  id: string;
  centerId: string;
  name: string;
  colorId: string;
  color: RoleColor | null;
  sortOrder: number;
  active: boolean;
  prices: DivePassPrice[];
  addons: DivePassAddon[];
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
    throw new Error(es.divePasses.errors.operationFailed);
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
  if (!value) return es.divePasses.noEndDate;

  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export function currentPriceOf(divePass: DivePass) {
  return divePass.prices.find((price) => price.current) ?? null;
}
