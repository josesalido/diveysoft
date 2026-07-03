import { es } from "@/i18n/es";
import { apiRequestUrl, resolveApiBaseUrl } from "@/lib/api";

export type CustomerStatus = "active" | "archived" | "review_required";
export type CheckinStatus = "draft" | "in_progress" | "completed" | "expired";
export type DocumentInstanceStatus =
  | "pending"
  | "in_progress"
  | "signed"
  | "needs_review"
  | "expired";
export type OtpChannel = "sms" | "email";

export type ExperienceType = {
  id: string;
  centerId: string;
  experienceKey: string | null;
  name: string;
  description: string;
  active: boolean;
};

export type DocumentQuestion = {
  id: string;
  centerId: string;
  templateVersionId: string;
  questionKey: string;
  questionText: string;
  questionType: string;
  helpText: string;
  options: unknown[];
  requiresReviewOn: unknown[];
  sortOrder: number;
  required: boolean;
};

export type DocumentTemplateVersion = {
  id: string;
  centerId: string;
  templateId: string;
  versionNumber: number;
  bodyTemplate: string;
  requiresQuestions: boolean;
  validityMonths: number | null;
  questions: DocumentQuestion[];
  publishedAt: string;
};

export type DocumentInstance = {
  id: string;
  centerId: string;
  customerId: string;
  checkinSessionId: string | null;
  templateId: string;
  templateVersionId: string;
  templateName: string;
  documentTypeKey: string;
  status: DocumentInstanceStatus;
  required: boolean;
  signedAt: string | null;
  expiresAt: string | null;
  pdfUrl: string | null;
  pdfHash: string | null;
  reviewReason: string | null;
  templateVersion: DocumentTemplateVersion | null;
};

export type CustomerSummary = {
  id: string;
  centerId: string;
  firstName: string;
  lastName: string | null;
  documentType: string;
  documentNumber: string | null;
  phone: string | null;
  email: string | null;
  avatarUrl: string | null;
  certificationAgency: string | null;
  certificationLevel: string | null;
  status: CustomerStatus;
  createdAt: string;
  updatedAt: string;
};

export type CustomerCertification = {
  id: string;
  centerId: string;
  customerId: string;
  agency: string;
  level: string;
  certificationNumber: string | null;
  issuedAt: string | null;
  expiresAt: string | null;
  fileUrl: string | null;
  verified: boolean;
  notes: string;
};

export type CustomerCheckinSession = {
  id: string;
  centerId: string;
  customerId: string | null;
  experienceTypeId: string | null;
  token: string;
  firstVisit: boolean | null;
  otpChannel: OtpChannel;
  phone: string | null;
  email: string | null;
  selfieUrl: string | null;
  status: CheckinStatus;
  startedAt: string | null;
  completedAt: string | null;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
  customer: CustomerSummary | null;
  experience: ExperienceType | null;
  documents: DocumentInstance[];
};

export type CustomerDivePassPurchase = {
  id: string;
  customer_id?: string;
  customerId?: string;
  name: string;
  purchased_at?: string;
  purchasedAt?: string;
  total_dives?: number;
  totalDives?: number;
  remaining_dives?: number;
  remainingDives?: number;
  price_amount?: number;
  priceAmount?: number;
  status: string;
};

export type CustomerTimedItem = {
  id: string;
  description?: string;
  site_name?: string;
  siteName?: string;
  item_name?: string;
  itemName?: string;
  note?: string;
  amount?: number;
  status?: string;
  occurred_at?: string;
  occurredAt?: string;
  dived_at?: string;
  divedAt?: string;
  rented_at?: string;
  rentedAt?: string;
  created_at?: string;
  createdAt?: string;
};

export type Customer = CustomerSummary & {
  birthDate: string | null;
  nationality: string | null;
  preferredLocale: string;
  address: string | null;
  city: string | null;
  province: string | null;
  country: string | null;
  postalCode: string | null;
  loggedDives: number | null;
  lastDiveAt: string | null;
  insuranceProvider: string | null;
  insuranceNumber: string | null;
  wetsuitSize: string | null;
  bcdSize: string | null;
  bootSize: string | null;
  finSize: string | null;
  usualWeightKg: number | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  marketingConsent: boolean;
  marketingConsentAt: string | null;
  notes: string;
  certifications: CustomerCertification[];
  documents: DocumentInstance[];
  checkins: CustomerCheckinSession[];
  divePasses: CustomerDivePassPurchase[];
  diveLogs: CustomerTimedItem[];
  rentals: CustomerTimedItem[];
  pendingItems: CustomerTimedItem[];
  notesList: CustomerTimedItem[];
  files: CustomerTimedItem[];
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
    throw new Error(es.customers.errors.operationFailed);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function customerName(customer: Pick<CustomerSummary, "firstName" | "lastName">) {
  return [customer.firstName, customer.lastName].filter(Boolean).join(" ");
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value.slice(0, 10)}T00:00:00`));
}

export function formatMoney(value: number | null | undefined) {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

export function interpolateTemplate(
  template: string,
  customer: CustomerSummary | null,
  centerName = "Divey Demo Center",
) {
  return template
    .replaceAll("{{customer.first_name}}", customer?.firstName ?? "")
    .replaceAll("{{customer.last_name}}", customer?.lastName ?? "")
    .replaceAll("{{customer.document_number}}", customer?.documentNumber ?? "")
    .replaceAll("{{center.name}}", centerName)
    .replaceAll("{{today}}", formatDate(new Date().toISOString().slice(0, 10)));
}
