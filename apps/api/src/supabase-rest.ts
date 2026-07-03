import { createHash, randomInt } from "node:crypto";
import { env } from "./env.js";

type QueryParams = Record<string, string | number | boolean | undefined>;

type SupabaseRequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  query?: QueryParams;
  body?: unknown;
  prefer?: string;
};

export type RoleColor = {
  id: string;
  bg_color: string;
  text_color: string;
  border_color: string;
  sort_order: number;
};

export type RoleRecord = {
  id: string;
  center_id: string;
  name: string;
  color_id: string;
  sort_order: number;
  active: boolean;
  created_at: string;
  updated_at: string;
  color?: RoleColor;
};

export type RoleDto = {
  id: string;
  centerId: string;
  name: string;
  colorId: string;
  color: RoleColor | null;
  createdAt: string;
  updatedAt: string;
};

export type DivePassRecord = {
  id: string;
  center_id: string;
  name: string;
  color_id: string;
  sort_order: number;
  active: boolean;
  created_at: string;
  updated_at: string;
  color?: RoleColor;
};

export type DivePassPriceRecord = {
  id: string;
  center_id: string;
  dive_pass_id: string;
  start_date: string;
  end_date: string | null;
  price_amount: number;
  created_at: string;
  updated_at: string;
};

export type DivePassAddonRecord = {
  id: string;
  center_id: string;
  dive_pass_id: string;
  addon_key: string | null;
  name: string;
  price_amount: number;
  sort_order: number;
  active: boolean;
  created_at: string;
  updated_at: string;
};

type CenterDivePassAddonDefaultRecord = {
  addon_key: string;
  name: string;
  sort_order: number;
};

export type DivePassPriceDto = {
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

export type DivePassAddonDto = {
  id: string;
  centerId: string;
  divePassId: string;
  addonKey: string | null;
  name: string;
  priceAmount: number;
  createdAt: string;
  updatedAt: string;
};

export type DivePassDto = {
  id: string;
  centerId: string;
  name: string;
  colorId: string;
  color: RoleColor | null;
  prices: DivePassPriceDto[];
  addons: DivePassAddonDto[];
  createdAt: string;
  updatedAt: string;
};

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

export type StoreCategoryRecord = {
  id: string;
  center_id: string;
  parent_id: string | null;
  category_key: string | null;
  name: string;
  slug: string;
  description: string;
  image_url: string | null;
  path: string;
  sort_order: number;
  active: boolean;
  online_visible: boolean;
  created_at: string;
  updated_at: string;
};

export type StoreCategoryFieldRecord = {
  id: string;
  center_id: string;
  category_id: string;
  source_field_id: string | null;
  field_key: string;
  label: string;
  field_type: StoreFieldType;
  required: boolean;
  help_text: string;
  placeholder: string;
  unit: string | null;
  default_value: string | null;
  price_driver: boolean;
  sort_order: number;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type StoreCategoryFieldOptionRecord = {
  id: string;
  center_id: string;
  field_id: string;
  option_key: string;
  label: string;
  default_selected: boolean;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type StoreProductRecord = {
  id: string;
  center_id: string;
  category_id: string;
  title: string;
  slug: string;
  reference: string | null;
  barcode: string | null;
  brand: string | null;
  supplier_reference: string | null;
  product_type: StoreProductType;
  public_price: number;
  supplier_price: number;
  tax_rate: number;
  short_description: string;
  description: string;
  status: StoreProductStatus;
  track_stock: boolean;
  stock_on_hand: number;
  min_stock_alert: number;
  internal_location: string | null;
  online_visible: boolean;
  online_stock_policy: string;
  online_reserved_minimum: number;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type StoreProductFileRecord = {
  id: string;
  center_id: string;
  product_id: string;
  file_name: string;
  file_url: string;
  file_type: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
};

export type StoreProductFieldValueRecord = {
  id: string;
  center_id: string;
  product_id: string;
  field_id: string;
  option_id: string | null;
  value_text: string | null;
  value_number: number | null;
  value_boolean: boolean | null;
  file_id: string | null;
  created_at: string;
  updated_at: string;
};

export type StoreProductFieldOptionPriceRecord = {
  id: string;
  center_id: string;
  product_id: string;
  field_id: string;
  option_id: string;
  price_amount: number;
  created_at: string;
  updated_at: string;
};

export type StoreProductMediaRecord = {
  id: string;
  center_id: string;
  product_id: string;
  media_type: StoreMediaType;
  title: string;
  media_url: string;
  youtube_code: string | null;
  alt_text: string;
  cover: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type StoreStockMovementRecord = {
  id: string;
  center_id: string;
  product_id: string;
  movement_type: StoreStockMovementType;
  quantity_delta: number;
  unit_cost: number | null;
  reason: string;
  reference: string | null;
  occurred_at: string;
  created_by: string | null;
  created_at: string;
};

export type StoreCategoryFieldOptionDto = {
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

export type StoreCategoryFieldDto = {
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
  options: StoreCategoryFieldOptionDto[];
  createdAt: string;
  updatedAt: string;
};

export type StoreCategoryDto = {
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
  fields: StoreCategoryFieldDto[];
  productCount: number;
  childCount: number;
  createdAt: string;
  updatedAt: string;
};

export type StoreProductFileDto = {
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

export type StoreProductFieldValueDto = {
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

export type StoreProductFieldOptionPriceDto = {
  id: string;
  centerId: string;
  productId: string;
  fieldId: string;
  optionId: string;
  priceAmount: number;
  createdAt: string;
  updatedAt: string;
};

export type StoreProductMediaDto = {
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

export type StoreStockMovementDto = {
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

export type StoreProductDto = {
  id: string;
  centerId: string;
  categoryId: string;
  category: StoreCategoryDto | null;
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
  fieldValues: StoreProductFieldValueDto[];
  optionPrices: StoreProductFieldOptionPriceDto[];
  media: StoreProductMediaDto[];
  files: StoreProductFileDto[];
  stockMovements: StoreStockMovementDto[];
  createdAt: string;
  updatedAt: string;
};

type UserRoleRecord = {
  id: string;
  name: string;
  color_id: string;
  color?: RoleColor;
};

export type UserRecord = {
  id: string;
  center_id: string;
  role_id: string;
  first_name: string;
  last_name: string | null;
  email: string;
  avatar_url: string | null;
  last_access_at: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
  role?: UserRoleRecord;
};

export type UserDto = {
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

export type PositionRecord = {
  id: string;
  center_id: string;
  name: string;
  description: string;
  assigned_people_count: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type PositionDto = {
  id: string;
  centerId: string;
  name: string;
  description: string;
  assignedPeople: number;
  createdAt: string;
  updatedAt: string;
};

type StaffUserRecord = {
  id: string;
  email: string;
  active: boolean;
};

export type StaffRecord = {
  id: string;
  center_id: string;
  user_id: string | null;
  first_name: string;
  last_name: string | null;
  avatar_url: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
  user?: StaffUserRecord | null;
};

type StaffPositionRecord = {
  staff_id: string;
  position_id: string;
  position?: PositionRecord;
};

export type StaffDto = {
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
  positions: PositionDto[];
  createdAt: string;
  updatedAt: string;
};

export type BoatStatus = "operational" | "maintenance" | "inactive";
export type BoatCapacityBasis = "people_total" | "passengers_only";
export type BoatChecklistStatus = "ok" | "review" | "critical" | "unknown";

export type BoatRecord = {
  id: string;
  center_id: string;
  name: string;
  photo_url: string | null;
  registration_number: string;
  registration_list: string;
  status: BoatStatus;
  home_port: string;
  mooring_location: string;
  length_m: number | null;
  beam_m: number | null;
  engine_count: number;
  engine_power_hp: number | null;
  fuel_tank_liters: number | null;
  capacity_basis: BoatCapacityBasis;
  authorized_people_total: number | null;
  authorized_passengers: number | null;
  required_crew_count: number;
  notes: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type BoatDocumentRecord = {
  id: string;
  center_id: string;
  boat_id: string;
  document_type_key: string;
  name: string;
  file_url: string | null;
  issue_date: string | null;
  expires_at: string | null;
  alert_enabled: boolean;
  alert_days_before: number;
  notes: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type BoatChecklistItemRecord = {
  id: string;
  center_id: string;
  boat_id: string;
  item_key: string | null;
  name: string;
  category_key: string;
  status: BoatChecklistStatus;
  notes: string;
  last_checked_at: string | null;
  next_check_at: string | null;
  sort_order: number;
  custom: boolean;
  created_at: string;
  updated_at: string;
};

export type BoatMaintenanceRecord = {
  id: string;
  center_id: string;
  boat_id: string;
  title: string;
  maintenance_type_key: string;
  performed_at: string;
  provider: string;
  cost_amount: number | null;
  engine_hours: number | null;
  next_due_at: string | null;
  next_due_engine_hours: number | null;
  attachment_url: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
};

export type BoatFuelLogRecord = {
  id: string;
  center_id: string;
  boat_id: string;
  purchased_at: string;
  liters: number;
  unit_price: number | null;
  total_amount: number | null;
  provider: string;
  engine_hours: number | null;
  receipt_url: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
};

type BoatStaffRequirementRecord = {
  center_id: string;
  boat_id: string;
  position_id: string;
  required_count: number;
  position?: PositionRecord;
};

export type BoatEngineHourReadingRecord = {
  id: string;
  center_id: string;
  boat_id: string;
  read_at: string;
  hours: number;
  notes: string;
  created_at: string;
  updated_at: string;
};

type BoatStaffAssignmentRecord = {
  id: string;
  center_id: string;
  boat_id: string;
  staff_id: string;
  primary_skipper: boolean;
  notes: string;
  created_at: string;
  updated_at: string;
  staff?: StaffRecord;
};

type DefaultBoatDocumentTemplateRecord = {
  template_key: string;
  name: string;
  alert_enabled: boolean;
  alert_days_before: number;
  sort_order: number;
};

type DefaultBoatChecklistItemRecord = {
  item_key: string;
  name: string;
  category_key: string;
  sort_order: number;
};

export type BoatDocumentDto = {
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

export type BoatChecklistItemDto = {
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

export type BoatMaintenanceDto = {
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

export type BoatFuelLogDto = {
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

export type BoatStaffRequirementDto = {
  centerId: string;
  boatId: string;
  positionId: string;
  requiredCount: number;
  position: PositionDto | null;
};

export type BoatEngineHourReadingDto = {
  id: string;
  centerId: string;
  boatId: string;
  readAt: string;
  hours: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type BoatStaffAssignmentDto = {
  id: string;
  centerId: string;
  boatId: string;
  staffId: string;
  primarySkipper: boolean;
  notes: string;
  staff: StaffDto | null;
  createdAt: string;
  updatedAt: string;
};

export type BoatDto = {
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
  documents: BoatDocumentDto[];
  checklistItems: BoatChecklistItemDto[];
  maintenanceRecords: BoatMaintenanceDto[];
  fuelLogs: BoatFuelLogDto[];
  staffRequirements: BoatStaffRequirementDto[];
  engineHourReadings: BoatEngineHourReadingDto[];
  staffAssignments: BoatStaffAssignmentDto[];
  createdAt: string;
  updatedAt: string;
};

export type CustomerStatus = "active" | "archived" | "review_required";
export type OtpChannel = "sms" | "email";
export type CheckinStatus = "draft" | "in_progress" | "completed" | "expired";
export type DocumentInstanceStatus =
  | "pending"
  | "in_progress"
  | "signed"
  | "needs_review"
  | "expired";

export type ExperienceTypeRecord = {
  id: string;
  center_id: string;
  experience_key: string | null;
  name: string;
  description: string;
  sort_order: number;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type ExperienceTypeDto = {
  id: string;
  centerId: string;
  experienceKey: string | null;
  name: string;
  description: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type DocumentTemplateRecord = {
  id: string;
  center_id: string;
  template_key: string | null;
  name: string;
  document_type_key: string;
  description: string;
  active: boolean;
  created_at: string;
  updated_at: string;
  latest_version?: DocumentTemplateVersionRecord[];
};

export type DocumentTemplateVersionRecord = {
  id: string;
  center_id: string;
  template_id: string;
  version_number: number;
  body_template: string;
  requires_questions: boolean;
  validity_months: number | null;
  published_at: string;
  created_at: string;
  questions?: DocumentQuestionRecord[];
};

export type DocumentQuestionRecord = {
  id: string;
  center_id: string;
  template_version_id: string;
  question_key: string;
  question_text: string;
  question_type: string;
  help_text: string;
  options: unknown[];
  requires_review_on: unknown[];
  sort_order: number;
  required: boolean;
  active: boolean;
  created_at: string;
};

export type DocumentQuestionDto = {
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

export type DocumentTemplateVersionDto = {
  id: string;
  centerId: string;
  templateId: string;
  versionNumber: number;
  bodyTemplate: string;
  requiresQuestions: boolean;
  validityMonths: number | null;
  questions: DocumentQuestionDto[];
  publishedAt: string;
};

export type DocumentTemplateDto = {
  id: string;
  centerId: string;
  templateKey: string | null;
  name: string;
  documentTypeKey: string;
  description: string;
  active: boolean;
  latestVersion: DocumentTemplateVersionDto | null;
  createdAt: string;
  updatedAt: string;
};

export type CustomerRecord = {
  id: string;
  center_id: string;
  first_name: string;
  last_name: string | null;
  document_type: string;
  document_number: string | null;
  birth_date: string | null;
  nationality: string | null;
  preferred_locale: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  province: string | null;
  country: string | null;
  postal_code: string | null;
  avatar_url: string | null;
  certification_agency: string | null;
  certification_level: string | null;
  logged_dives: number | null;
  last_dive_at: string | null;
  insurance_provider: string | null;
  insurance_number: string | null;
  wetsuit_size: string | null;
  bcd_size: string | null;
  boot_size: string | null;
  fin_size: string | null;
  usual_weight_kg: number | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  marketing_consent: boolean;
  marketing_consent_at: string | null;
  status: CustomerStatus;
  notes: string;
  created_at: string;
  updated_at: string;
};

export type CustomerCertificationRecord = {
  id: string;
  center_id: string;
  customer_id: string;
  agency: string;
  level: string;
  certification_number: string | null;
  issued_at: string | null;
  expires_at: string | null;
  file_url: string | null;
  verified: boolean;
  notes: string;
  created_at: string;
  updated_at: string;
};

export type DocumentInstanceRecord = {
  id: string;
  center_id: string;
  customer_id: string;
  checkin_session_id: string | null;
  template_id: string;
  template_version_id: string;
  status: DocumentInstanceStatus;
  required: boolean;
  signed_at: string | null;
  expires_at: string | null;
  pdf_url: string | null;
  pdf_hash: string | null;
  review_reason: string | null;
  created_at: string;
  updated_at: string;
  template?: DocumentTemplateRecord | null;
  template_version?: DocumentTemplateVersionRecord | null;
};

export type CustomerCheckinSessionRecord = {
  id: string;
  center_id: string;
  customer_id: string | null;
  experience_type_id: string | null;
  token: string;
  first_visit: boolean | null;
  otp_channel: OtpChannel;
  phone: string | null;
  email: string | null;
  selfie_url: string | null;
  status: CheckinStatus;
  started_at: string | null;
  completed_at: string | null;
  expires_at: string;
  created_at: string;
  updated_at: string;
  customer?: CustomerRecord | null;
  experience?: ExperienceTypeRecord | null;
};

export type CustomerDivePassPurchaseRecord = {
  id: string;
  center_id: string;
  customer_id: string;
  dive_pass_id: string | null;
  name: string;
  purchased_at: string;
  total_dives: number;
  remaining_dives: number;
  price_amount: number;
  status: string;
  notes: string;
  created_at: string;
  updated_at: string;
};

export type CustomerDiveLogRecord = {
  id: string;
  center_id: string;
  customer_id: string;
  dived_at: string;
  site_name: string;
  experience_name: string | null;
  linked_dive_pass_purchase_id: string | null;
  depth_m: number | null;
  duration_min: number | null;
  notes: string;
  created_at: string;
  updated_at: string;
};

export type CustomerRentalRecord = {
  id: string;
  center_id: string;
  customer_id: string;
  rented_at: string;
  item_name: string;
  quantity: number;
  returned_at: string | null;
  price_amount: number;
  status: string;
  notes: string;
  created_at: string;
  updated_at: string;
};

export type CustomerPendingItemRecord = {
  id: string;
  center_id: string;
  customer_id: string;
  item_type: string;
  description: string;
  occurred_at: string;
  quantity: number;
  amount: number;
  status: string;
  notes: string;
  created_at: string;
  updated_at: string;
};

export type CustomerNoteRecord = {
  id: string;
  center_id: string;
  customer_id: string;
  note: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type CustomerFileRecord = {
  id: string;
  center_id: string;
  customer_id: string;
  file_name: string;
  file_url: string;
  file_type: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
};

export type CustomerCertificationDto = {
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
  createdAt: string;
  updatedAt: string;
};

export type DocumentInstanceDto = {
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
  templateVersion: DocumentTemplateVersionDto | null;
  createdAt: string;
  updatedAt: string;
};

export type CustomerCheckinSessionDto = {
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
  customer: CustomerSummaryDto | null;
  experience: ExperienceTypeDto | null;
  documents: DocumentInstanceDto[];
  createdAt: string;
  updatedAt: string;
};

export type CustomerSummaryDto = {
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

export type CustomerDto = CustomerSummaryDto & {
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
  certifications: CustomerCertificationDto[];
  documents: DocumentInstanceDto[];
  checkins: CustomerCheckinSessionDto[];
  divePasses: CustomerDivePassPurchaseRecord[];
  diveLogs: CustomerDiveLogRecord[];
  rentals: CustomerRentalRecord[];
  pendingItems: CustomerPendingItemRecord[];
  notesList: CustomerNoteRecord[];
  files: CustomerFileRecord[];
};

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function buildUrl(path: string, query?: QueryParams) {
  const url = new URL(`/rest/v1/${path}`, env.supabaseUrl);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url;
}

async function supabaseRequest<T>(
  path: string,
  options: SupabaseRequestOptions = {},
): Promise<T> {
  const response = await fetch(buildUrl(path, options.query), {
    method: options.method ?? "GET",
    headers: {
      apikey: env.supabaseServiceRoleKey ?? "",
      authorization: `Bearer ${env.supabaseServiceRoleKey}`,
      "content-type": "application/json",
      ...(options.prefer ? { prefer: options.prefer } : {}),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  if (!response.ok) {
    const details = await response.json().catch(() => null) as { message?: string } | null;
    throw new ApiError(
      response.status,
      details?.message ?? `Supabase request failed with ${response.status}`,
      details,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}

export function mapRole(record: RoleRecord): RoleDto {
  return {
    id: record.id,
    centerId: record.center_id,
    name: record.name,
    colorId: record.color_id,
    color: record.color ?? null,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function isCurrentDateRange(startDate: string, endDate: string | null) {
  const today = new Date().toISOString().slice(0, 10);
  return startDate <= today && (!endDate || endDate >= today);
}

function mapDivePassPrice(record: DivePassPriceRecord): DivePassPriceDto {
  return {
    id: record.id,
    centerId: record.center_id,
    divePassId: record.dive_pass_id,
    startDate: record.start_date,
    endDate: record.end_date,
    priceAmount: record.price_amount,
    current: isCurrentDateRange(record.start_date, record.end_date),
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapDivePassAddon(record: DivePassAddonRecord): DivePassAddonDto {
  return {
    id: record.id,
    centerId: record.center_id,
    divePassId: record.dive_pass_id,
    addonKey: record.addon_key,
    name: record.name,
    priceAmount: record.price_amount,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapDivePass(
  record: DivePassRecord,
  relations: { prices?: DivePassPriceDto[]; addons?: DivePassAddonDto[] } = {},
): DivePassDto {
  return {
    id: record.id,
    centerId: record.center_id,
    name: record.name,
    colorId: record.color_id,
    color: record.color ?? null,
    prices: relations.prices ?? [],
    addons: relations.addons ?? [],
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

export function mapUser(record: UserRecord): UserDto {
  return {
    id: record.id,
    centerId: record.center_id,
    roleId: record.role_id,
    firstName: record.first_name,
    lastName: record.last_name,
    email: record.email,
    avatarUrl: record.avatar_url,
    lastAccessAt: record.last_access_at,
    active: record.active,
    role: record.role
      ? {
          id: record.role.id,
          name: record.role.name,
          colorId: record.role.color_id,
          color: record.role.color ?? null,
        }
      : null,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

export function mapPosition(record: PositionRecord): PositionDto {
  return {
    id: record.id,
    centerId: record.center_id,
    name: record.name,
    description: record.description,
    assignedPeople: record.assigned_people_count,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

export function mapStaff(
  record: StaffRecord,
  positions: PositionDto[] = [],
): StaffDto {
  return {
    id: record.id,
    centerId: record.center_id,
    userId: record.user_id,
    firstName: record.first_name,
    lastName: record.last_name,
    avatarUrl: record.avatar_url,
    active: record.active,
    user: record.user
      ? {
          id: record.user.id,
          email: record.user.email,
          active: record.user.active,
        }
      : null,
    positions,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapBoatDocument(record: BoatDocumentRecord): BoatDocumentDto {
  return {
    id: record.id,
    centerId: record.center_id,
    boatId: record.boat_id,
    documentTypeKey: record.document_type_key,
    name: record.name,
    fileUrl: record.file_url,
    issueDate: record.issue_date,
    expiresAt: record.expires_at,
    alertEnabled: record.alert_enabled,
    alertDaysBefore: record.alert_days_before,
    notes: record.notes,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapBoatChecklistItem(record: BoatChecklistItemRecord): BoatChecklistItemDto {
  return {
    id: record.id,
    centerId: record.center_id,
    boatId: record.boat_id,
    itemKey: record.item_key,
    name: record.name,
    categoryKey: record.category_key,
    status: record.status,
    notes: record.notes,
    lastCheckedAt: record.last_checked_at,
    nextCheckAt: record.next_check_at,
    custom: record.custom,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapBoatMaintenance(record: BoatMaintenanceRecord): BoatMaintenanceDto {
  return {
    id: record.id,
    centerId: record.center_id,
    boatId: record.boat_id,
    title: record.title,
    maintenanceTypeKey: record.maintenance_type_key,
    performedAt: record.performed_at,
    provider: record.provider,
    costAmount: record.cost_amount,
    engineHours: record.engine_hours,
    nextDueAt: record.next_due_at,
    nextDueEngineHours: record.next_due_engine_hours,
    attachmentUrl: record.attachment_url,
    notes: record.notes,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapBoatFuelLog(record: BoatFuelLogRecord): BoatFuelLogDto {
  return {
    id: record.id,
    centerId: record.center_id,
    boatId: record.boat_id,
    purchasedAt: record.purchased_at,
    liters: record.liters,
    unitPrice: record.unit_price,
    totalAmount: record.total_amount,
    provider: record.provider,
    engineHours: record.engine_hours,
    receiptUrl: record.receipt_url,
    notes: record.notes,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapBoatStaffRequirement(
  record: BoatStaffRequirementRecord,
): BoatStaffRequirementDto {
  return {
    centerId: record.center_id,
    boatId: record.boat_id,
    positionId: record.position_id,
    requiredCount: record.required_count,
    position: record.position ? mapPosition(record.position) : null,
  };
}

function mapBoatEngineHourReading(
  record: BoatEngineHourReadingRecord,
): BoatEngineHourReadingDto {
  return {
    id: record.id,
    centerId: record.center_id,
    boatId: record.boat_id,
    readAt: record.read_at,
    hours: record.hours,
    notes: record.notes,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapBoatStaffAssignment(record: BoatStaffAssignmentRecord): BoatStaffAssignmentDto {
  return {
    id: record.id,
    centerId: record.center_id,
    boatId: record.boat_id,
    staffId: record.staff_id,
    primarySkipper: record.primary_skipper,
    notes: record.notes,
    staff: record.staff ? mapStaff(record.staff) : null,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapBoat(
  record: BoatRecord,
  relations: {
    documents?: BoatDocumentDto[];
    checklistItems?: BoatChecklistItemDto[];
    maintenanceRecords?: BoatMaintenanceDto[];
    fuelLogs?: BoatFuelLogDto[];
    staffRequirements?: BoatStaffRequirementDto[];
    engineHourReadings?: BoatEngineHourReadingDto[];
    staffAssignments?: BoatStaffAssignmentDto[];
  } = {},
): BoatDto {
  const engineHourReadings = relations.engineHourReadings ?? [];

  return {
    id: record.id,
    centerId: record.center_id,
    name: record.name,
    photoUrl: record.photo_url,
    registrationNumber: record.registration_number,
    registrationList: record.registration_list,
    status: record.status,
    homePort: record.home_port,
    mooringLocation: record.mooring_location,
    lengthM: record.length_m,
    beamM: record.beam_m,
    engineCount: record.engine_count,
    enginePowerHp: record.engine_power_hp,
    fuelTankLiters: record.fuel_tank_liters,
    currentEngineHours: engineHourReadings[0]?.hours ?? null,
    capacityBasis: record.capacity_basis,
    authorizedPeopleTotal: record.authorized_people_total,
    authorizedPassengers: record.authorized_passengers,
    requiredCrewCount: record.required_crew_count,
    notes: record.notes,
    documents: relations.documents ?? [],
    checklistItems: relations.checklistItems ?? [],
    maintenanceRecords: relations.maintenanceRecords ?? [],
    fuelLogs: relations.fuelLogs ?? [],
    staffRequirements: relations.staffRequirements ?? [],
    engineHourReadings,
    staffAssignments: relations.staffAssignments ?? [],
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapExperienceType(record: ExperienceTypeRecord): ExperienceTypeDto {
  return {
    id: record.id,
    centerId: record.center_id,
    experienceKey: record.experience_key,
    name: record.name,
    description: record.description,
    active: record.active,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapDocumentQuestion(record: DocumentQuestionRecord): DocumentQuestionDto {
  return {
    id: record.id,
    centerId: record.center_id,
    templateVersionId: record.template_version_id,
    questionKey: record.question_key,
    questionText: record.question_text,
    questionType: record.question_type,
    helpText: record.help_text,
    options: Array.isArray(record.options) ? record.options : [],
    requiresReviewOn: Array.isArray(record.requires_review_on)
      ? record.requires_review_on
      : [],
    sortOrder: record.sort_order,
    required: record.required,
  };
}

function mapDocumentTemplateVersion(
  record: DocumentTemplateVersionRecord,
): DocumentTemplateVersionDto {
  return {
    id: record.id,
    centerId: record.center_id,
    templateId: record.template_id,
    versionNumber: record.version_number,
    bodyTemplate: record.body_template,
    requiresQuestions: record.requires_questions,
    validityMonths: record.validity_months,
    questions: (record.questions ?? []).map(mapDocumentQuestion),
    publishedAt: record.published_at,
  };
}

function mapDocumentTemplate(record: DocumentTemplateRecord): DocumentTemplateDto {
  const latestVersion = record.latest_version?.[0] ?? null;

  return {
    id: record.id,
    centerId: record.center_id,
    templateKey: record.template_key,
    name: record.name,
    documentTypeKey: record.document_type_key,
    description: record.description,
    active: record.active,
    latestVersion: latestVersion ? mapDocumentTemplateVersion(latestVersion) : null,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapCustomerSummary(record: CustomerRecord): CustomerSummaryDto {
  return {
    id: record.id,
    centerId: record.center_id,
    firstName: record.first_name,
    lastName: record.last_name,
    documentType: record.document_type,
    documentNumber: record.document_number,
    phone: record.phone,
    email: record.email,
    avatarUrl: record.avatar_url,
    certificationAgency: record.certification_agency,
    certificationLevel: record.certification_level,
    status: record.status,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapCustomerCertification(
  record: CustomerCertificationRecord,
): CustomerCertificationDto {
  return {
    id: record.id,
    centerId: record.center_id,
    customerId: record.customer_id,
    agency: record.agency,
    level: record.level,
    certificationNumber: record.certification_number,
    issuedAt: record.issued_at,
    expiresAt: record.expires_at,
    fileUrl: record.file_url,
    verified: record.verified,
    notes: record.notes,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapDocumentInstance(record: DocumentInstanceRecord): DocumentInstanceDto {
  return {
    id: record.id,
    centerId: record.center_id,
    customerId: record.customer_id,
    checkinSessionId: record.checkin_session_id,
    templateId: record.template_id,
    templateVersionId: record.template_version_id,
    templateName: record.template?.name ?? "Documento",
    documentTypeKey: record.template?.document_type_key ?? "custom",
    status: record.status,
    required: record.required,
    signedAt: record.signed_at,
    expiresAt: record.expires_at,
    pdfUrl: record.pdf_url,
    pdfHash: record.pdf_hash,
    reviewReason: record.review_reason,
    templateVersion: record.template_version
      ? mapDocumentTemplateVersion(record.template_version)
      : null,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapCheckinSession(
  record: CustomerCheckinSessionRecord,
  documents: DocumentInstanceDto[] = [],
): CustomerCheckinSessionDto {
  return {
    id: record.id,
    centerId: record.center_id,
    customerId: record.customer_id,
    experienceTypeId: record.experience_type_id,
    token: record.token,
    firstVisit: record.first_visit,
    otpChannel: record.otp_channel,
    phone: record.phone,
    email: record.email,
    selfieUrl: record.selfie_url,
    status: record.status,
    startedAt: record.started_at,
    completedAt: record.completed_at,
    expiresAt: record.expires_at,
    customer: record.customer ? mapCustomerSummary(record.customer) : null,
    experience: record.experience ? mapExperienceType(record.experience) : null,
    documents,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapCustomer(
  record: CustomerRecord,
  relations: {
    certifications?: CustomerCertificationDto[];
    documents?: DocumentInstanceDto[];
    checkins?: CustomerCheckinSessionDto[];
    divePasses?: CustomerDivePassPurchaseRecord[];
    diveLogs?: CustomerDiveLogRecord[];
    rentals?: CustomerRentalRecord[];
    pendingItems?: CustomerPendingItemRecord[];
    notesList?: CustomerNoteRecord[];
    files?: CustomerFileRecord[];
  } = {},
): CustomerDto {
  return {
    ...mapCustomerSummary(record),
    birthDate: record.birth_date,
    nationality: record.nationality,
    preferredLocale: record.preferred_locale,
    address: record.address,
    city: record.city,
    province: record.province,
    country: record.country,
    postalCode: record.postal_code,
    loggedDives: record.logged_dives,
    lastDiveAt: record.last_dive_at,
    insuranceProvider: record.insurance_provider,
    insuranceNumber: record.insurance_number,
    wetsuitSize: record.wetsuit_size,
    bcdSize: record.bcd_size,
    bootSize: record.boot_size,
    finSize: record.fin_size,
    usualWeightKg: record.usual_weight_kg,
    emergencyContactName: record.emergency_contact_name,
    emergencyContactPhone: record.emergency_contact_phone,
    marketingConsent: record.marketing_consent,
    marketingConsentAt: record.marketing_consent_at,
    notes: record.notes,
    certifications: relations.certifications ?? [],
    documents: relations.documents ?? [],
    checkins: relations.checkins ?? [],
    divePasses: relations.divePasses ?? [],
    diveLogs: relations.diveLogs ?? [],
    rentals: relations.rentals ?? [],
    pendingItems: relations.pendingItems ?? [],
    notesList: relations.notesList ?? [],
    files: relations.files ?? [],
  };
}

function mapStoreCategoryFieldOption(
  record: StoreCategoryFieldOptionRecord,
): StoreCategoryFieldOptionDto {
  return {
    id: record.id,
    centerId: record.center_id,
    fieldId: record.field_id,
    optionKey: record.option_key,
    label: record.label,
    defaultSelected: record.default_selected,
    active: record.active,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapStoreCategoryField(
  record: StoreCategoryFieldRecord,
  options: StoreCategoryFieldOptionDto[] = [],
): StoreCategoryFieldDto {
  return {
    id: record.id,
    centerId: record.center_id,
    categoryId: record.category_id,
    sourceFieldId: record.source_field_id,
    fieldKey: record.field_key,
    label: record.label,
    fieldType: record.field_type,
    required: record.required,
    helpText: record.help_text,
    placeholder: record.placeholder,
    unit: record.unit,
    defaultValue: record.default_value,
    priceDriver: record.price_driver,
    sortOrder: record.sort_order,
    active: record.active,
    options,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapStoreCategory(
  record: StoreCategoryRecord,
  relations: {
    fields?: StoreCategoryFieldDto[];
    productCount?: number;
    childCount?: number;
  } = {},
): StoreCategoryDto {
  return {
    id: record.id,
    centerId: record.center_id,
    parentId: record.parent_id,
    categoryKey: record.category_key,
    name: record.name,
    slug: record.slug,
    description: record.description,
    imageUrl: record.image_url,
    path: record.path,
    sortOrder: record.sort_order,
    active: record.active,
    onlineVisible: record.online_visible,
    fields: relations.fields ?? [],
    productCount: relations.productCount ?? 0,
    childCount: relations.childCount ?? 0,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapStoreProductFile(record: StoreProductFileRecord): StoreProductFileDto {
  return {
    id: record.id,
    centerId: record.center_id,
    productId: record.product_id,
    fileName: record.file_name,
    fileUrl: record.file_url,
    fileType: record.file_type,
    notes: record.notes,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapStoreProductFieldValue(
  record: StoreProductFieldValueRecord,
): StoreProductFieldValueDto {
  return {
    id: record.id,
    centerId: record.center_id,
    productId: record.product_id,
    fieldId: record.field_id,
    optionId: record.option_id,
    valueText: record.value_text,
    valueNumber: record.value_number,
    valueBoolean: record.value_boolean,
    fileId: record.file_id,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapStoreProductFieldOptionPrice(
  record: StoreProductFieldOptionPriceRecord,
): StoreProductFieldOptionPriceDto {
  return {
    id: record.id,
    centerId: record.center_id,
    productId: record.product_id,
    fieldId: record.field_id,
    optionId: record.option_id,
    priceAmount: record.price_amount,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapStoreProductMedia(record: StoreProductMediaRecord): StoreProductMediaDto {
  return {
    id: record.id,
    centerId: record.center_id,
    productId: record.product_id,
    mediaType: record.media_type,
    title: record.title,
    mediaUrl: record.media_url,
    youtubeCode: record.youtube_code,
    altText: record.alt_text,
    cover: record.cover,
    sortOrder: record.sort_order,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function mapStoreStockMovement(record: StoreStockMovementRecord): StoreStockMovementDto {
  return {
    id: record.id,
    centerId: record.center_id,
    productId: record.product_id,
    movementType: record.movement_type,
    quantityDelta: record.quantity_delta,
    unitCost: record.unit_cost,
    reason: record.reason,
    reference: record.reference,
    occurredAt: record.occurred_at,
    createdBy: record.created_by,
    createdAt: record.created_at,
  };
}

function mapStoreProduct(
  record: StoreProductRecord,
  relations: {
    category?: StoreCategoryDto | null;
    fieldValues?: StoreProductFieldValueDto[];
    optionPrices?: StoreProductFieldOptionPriceDto[];
    media?: StoreProductMediaDto[];
    files?: StoreProductFileDto[];
    stockMovements?: StoreStockMovementDto[];
  } = {},
): StoreProductDto {
  return {
    id: record.id,
    centerId: record.center_id,
    categoryId: record.category_id,
    category: relations.category ?? null,
    title: record.title,
    slug: record.slug,
    reference: record.reference,
    barcode: record.barcode,
    brand: record.brand,
    supplierReference: record.supplier_reference,
    productType: record.product_type,
    publicPrice: record.public_price,
    supplierPrice: record.supplier_price,
    taxRate: record.tax_rate,
    shortDescription: record.short_description,
    description: record.description,
    status: record.status,
    trackStock: record.track_stock,
    stockOnHand: record.stock_on_hand,
    minStockAlert: record.min_stock_alert,
    internalLocation: record.internal_location,
    onlineVisible: record.online_visible,
    onlineStockPolicy: record.online_stock_policy,
    onlineReservedMinimum: record.online_reserved_minimum,
    active: record.active,
    fieldValues: relations.fieldValues ?? [],
    optionPrices: relations.optionPrices ?? [],
    media: relations.media ?? [],
    files: relations.files ?? [],
    stockMovements: relations.stockMovements ?? [],
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

const userSelect =
  "id,center_id,role_id,first_name,last_name,email,avatar_url,last_access_at,active,created_at,updated_at,role:roles!users_role_center_fk(id,name,color_id,color:role_colors(id,bg_color,text_color,border_color,sort_order))";

const staffSelect =
  "id,center_id,user_id,first_name,last_name,avatar_url,active,created_at,updated_at,user:users!staff_user_center_fk(id,email,active)";

const positionSelect =
  "id,center_id,name,description,assigned_people_count,sort_order,created_at,updated_at";

const divePassSelect =
  "id,center_id,name,color_id,sort_order,active,created_at,updated_at,color:role_colors(id,bg_color,text_color,border_color,sort_order)";

const divePassPriceSelect =
  "id,center_id,dive_pass_id,start_date,end_date,price_amount,created_at,updated_at";

const divePassAddonSelect =
  "id,center_id,dive_pass_id,addon_key,name,price_amount,sort_order,active,created_at,updated_at";

const boatSelect =
  "id,center_id,name,photo_url,registration_number,registration_list,status,home_port,mooring_location,length_m,beam_m,engine_count,engine_power_hp,fuel_tank_liters,capacity_basis,authorized_people_total,authorized_passengers,required_crew_count,notes,sort_order,created_at,updated_at";

const boatDocumentSelect =
  "id,center_id,boat_id,document_type_key,name,file_url,issue_date,expires_at,alert_enabled,alert_days_before,notes,sort_order,created_at,updated_at";

const boatChecklistSelect =
  "id,center_id,boat_id,item_key,name,category_key,status,notes,last_checked_at,next_check_at,sort_order,custom,created_at,updated_at";

const boatMaintenanceSelect =
  "id,center_id,boat_id,title,maintenance_type_key,performed_at,provider,cost_amount,engine_hours,next_due_at,next_due_engine_hours,attachment_url,notes,created_at,updated_at";

const boatFuelLogSelect =
  "id,center_id,boat_id,purchased_at,liters,unit_price,total_amount,provider,engine_hours,receipt_url,notes,created_at,updated_at";

const boatEngineHourReadingSelect =
  "id,center_id,boat_id,read_at,hours,notes,created_at,updated_at";

const boatStaffAssignmentSelect =
  `id,center_id,boat_id,staff_id,primary_skipper,notes,created_at,updated_at,staff:staff!boat_staff_assignments_staff_center_fk(${staffSelect})`;

const experienceTypeSelect =
  "id,center_id,experience_key,name,description,sort_order,active,created_at,updated_at";

const documentQuestionSelect =
  "id,center_id,template_version_id,question_key,question_text,question_type,help_text,options,requires_review_on,sort_order,required,active,created_at";

const documentTemplateVersionSelect =
  `id,center_id,template_id,version_number,body_template,requires_questions,validity_months,published_at,created_at,questions:document_questions(${documentQuestionSelect})`;

const documentTemplateSelect =
  `id,center_id,template_key,name,document_type_key,description,active,created_at,updated_at,latest_version:document_template_versions(${documentTemplateVersionSelect})`;

const customerSelect =
  "id,center_id,first_name,last_name,document_type,document_number,birth_date,nationality,preferred_locale,phone,email,address,city,province,country,postal_code,avatar_url,certification_agency,certification_level,logged_dives,last_dive_at,insurance_provider,insurance_number,wetsuit_size,bcd_size,boot_size,fin_size,usual_weight_kg,emergency_contact_name,emergency_contact_phone,marketing_consent,marketing_consent_at,status,notes,created_at,updated_at";

const customerCertificationSelect =
  "id,center_id,customer_id,agency,level,certification_number,issued_at,expires_at,file_url,verified,notes,created_at,updated_at";

const documentInstanceSelect =
  `id,center_id,customer_id,checkin_session_id,template_id,template_version_id,status,required,signed_at,expires_at,pdf_url,pdf_hash,review_reason,created_at,updated_at,template:document_templates(${documentTemplateSelect}),template_version:document_template_versions(${documentTemplateVersionSelect})`;

const checkinSessionSelect =
  `id,center_id,customer_id,experience_type_id,token,first_visit,otp_channel,phone,email,selfie_url,status,started_at,completed_at,expires_at,created_at,updated_at,customer:customers(${customerSelect}),experience:experience_types(${experienceTypeSelect})`;

const customerDivePassPurchaseSelect =
  "id,center_id,customer_id,dive_pass_id,name,purchased_at,total_dives,remaining_dives,price_amount,status,notes,created_at,updated_at";

const customerDiveLogSelect =
  "id,center_id,customer_id,dived_at,site_name,experience_name,linked_dive_pass_purchase_id,depth_m,duration_min,notes,created_at,updated_at";

const customerRentalSelect =
  "id,center_id,customer_id,rented_at,item_name,quantity,returned_at,price_amount,status,notes,created_at,updated_at";

const customerPendingItemSelect =
  "id,center_id,customer_id,item_type,description,occurred_at,quantity,amount,status,notes,created_at,updated_at";

const customerNoteSelect =
  "id,center_id,customer_id,note,created_by,created_at,updated_at";

const customerFileSelect =
  "id,center_id,customer_id,file_name,file_url,file_type,notes,created_at,updated_at";

const storeCategorySelect =
  "id,center_id,parent_id,category_key,name,slug,description,image_url,path,sort_order,active,online_visible,created_at,updated_at";

const storeCategoryFieldSelect =
  "id,center_id,category_id,source_field_id,field_key,label,field_type,required,help_text,placeholder,unit,default_value,price_driver,sort_order,active,created_at,updated_at";

const storeCategoryFieldOptionSelect =
  "id,center_id,field_id,option_key,label,default_selected,active,created_at,updated_at";

const storeProductSelect =
  "id,center_id,category_id,title,slug,reference,barcode,brand,supplier_reference,product_type,public_price,supplier_price,tax_rate,short_description,description,status,track_stock,stock_on_hand,min_stock_alert,internal_location,online_visible,online_stock_policy,online_reserved_minimum,active,created_at,updated_at";

const storeProductFileSelect =
  "id,center_id,product_id,file_name,file_url,file_type,notes,created_at,updated_at";

const storeProductFieldValueSelect =
  "id,center_id,product_id,field_id,option_id,value_text,value_number,value_boolean,file_id,created_at,updated_at";

const storeProductFieldOptionPriceSelect =
  "id,center_id,product_id,field_id,option_id,price_amount,created_at,updated_at";

const storeProductMediaSelect =
  "id,center_id,product_id,media_type,title,media_url,youtube_code,alt_text,cover,sort_order,created_at,updated_at";

const storeStockMovementSelect =
  "id,center_id,product_id,movement_type,quantity_delta,unit_cost,reason,reference,occurred_at,created_by,created_at";

export async function listRoleColors() {
  return supabaseRequest<RoleColor[]>("role_colors", {
    query: {
      select: "id,bg_color,text_color,border_color,sort_order",
      active: "eq.true",
      order: "sort_order.asc",
    },
  });
}

export async function listRoles(centerId: string) {
  const records = await supabaseRequest<RoleRecord[]>("roles", {
    query: {
      select:
        "id,center_id,name,color_id,sort_order,active,created_at,updated_at,color:role_colors(id,bg_color,text_color,border_color,sort_order)",
      center_id: `eq.${centerId}`,
      active: "eq.true",
      order: "sort_order.asc,name.asc",
    },
  });

  return records.map(mapRole);
}

export async function createRole(input: {
  centerId: string;
  name: string;
  colorId: string;
}) {
  const records = await supabaseRequest<RoleRecord[]>("roles", {
    method: "POST",
    prefer: "return=representation",
    query: {
      select:
        "id,center_id,name,color_id,sort_order,active,created_at,updated_at,color:role_colors(id,bg_color,text_color,border_color,sort_order)",
    },
    body: {
      center_id: input.centerId,
      name: input.name,
      color_id: input.colorId,
      active: true,
    },
  });

  return mapRole(records[0]);
}

export async function updateRole(input: {
  id: string;
  centerId: string;
  name: string;
  colorId: string;
}) {
  const records = await supabaseRequest<RoleRecord[]>("roles", {
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${input.id}`,
      center_id: `eq.${input.centerId}`,
      select:
        "id,center_id,name,color_id,sort_order,active,created_at,updated_at,color:role_colors(id,bg_color,text_color,border_color,sort_order)",
    },
    body: {
      name: input.name,
      color_id: input.colorId,
    },
  });

  if (!records[0]) {
    throw new ApiError(404, "Role not found");
  }

  return mapRole(records[0]);
}

export async function deleteRole(id: string, centerId: string) {
  await supabaseRequest<void>("roles", {
    method: "DELETE",
    query: {
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
    },
  });
}

function addDaysIso(date: string, days: number) {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

function groupByDivePass<T extends { divePassId: string }>(items: T[]) {
  const grouped = new Map<string, T[]>();

  for (const item of items) {
    const current = grouped.get(item.divePassId) ?? [];
    current.push(item);
    grouped.set(item.divePassId, current);
  }

  return grouped;
}

async function listDivePassPrices(centerId: string, divePassIds: string[]) {
  if (divePassIds.length === 0) return [];

  const records = await supabaseRequest<DivePassPriceRecord[]>("dive_pass_prices", {
    query: {
      select: divePassPriceSelect,
      center_id: `eq.${centerId}`,
      dive_pass_id: `in.(${divePassIds.join(",")})`,
      order: "start_date.asc",
    },
  });

  return records.map(mapDivePassPrice);
}

async function listDivePassAddons(centerId: string, divePassIds: string[]) {
  if (divePassIds.length === 0) return [];

  const records = await supabaseRequest<DivePassAddonRecord[]>("dive_pass_addons", {
    query: {
      select: divePassAddonSelect,
      center_id: `eq.${centerId}`,
      dive_pass_id: `in.(${divePassIds.join(",")})`,
      active: "eq.true",
      order: "sort_order.asc,name.asc",
    },
  });

  return records.map(mapDivePassAddon);
}

async function getDivePassRelations(centerId: string, divePassIds: string[]) {
  const [prices, addons] = await Promise.all([
    listDivePassPrices(centerId, divePassIds),
    listDivePassAddons(centerId, divePassIds),
  ]);

  return {
    prices: groupByDivePass(prices),
    addons: groupByDivePass(addons),
  };
}

async function seedDivePassAddons(centerId: string, divePassId: string) {
  const defaults = await supabaseRequest<CenterDivePassAddonDefaultRecord[]>(
    "center_dive_pass_addon_defaults",
    {
      query: {
        select: "addon_key,name,sort_order",
        center_id: `eq.${centerId}`,
        active: "eq.true",
        order: "sort_order.asc",
      },
    },
  );

  if (defaults.length === 0) return;

  await supabaseRequest<DivePassAddonRecord[]>("dive_pass_addons", {
    method: "POST",
    prefer: "return=representation",
    body: defaults.map((addon) => ({
      center_id: centerId,
      dive_pass_id: divePassId,
      addon_key: addon.addon_key,
      name: addon.name,
      sort_order: addon.sort_order,
      price_amount: 0,
      active: true,
    })),
  });
}

async function normalizeDivePassPrices(centerId: string, divePassId: string) {
  const records = await supabaseRequest<DivePassPriceRecord[]>("dive_pass_prices", {
    query: {
      select: divePassPriceSelect,
      center_id: `eq.${centerId}`,
      dive_pass_id: `eq.${divePassId}`,
      order: "start_date.asc",
    },
  });

  for (let index = 0; index < records.length; index += 1) {
    const record = records[index];
    const next = records[index + 1];
    const endDate = next ? addDaysIso(next.start_date, -1) : null;

    if (record.end_date !== endDate) {
      await supabaseRequest<DivePassPriceRecord[]>("dive_pass_prices", {
        method: "PATCH",
        prefer: "return=representation",
        query: {
          id: `eq.${record.id}`,
          center_id: `eq.${centerId}`,
          dive_pass_id: `eq.${divePassId}`,
          select: divePassPriceSelect,
        },
        body: { end_date: endDate },
      });
    }
  }
}

export async function listDivePasses(centerId: string) {
  const records = await supabaseRequest<DivePassRecord[]>("dive_passes", {
    query: {
      select: divePassSelect,
      center_id: `eq.${centerId}`,
      active: "eq.true",
      order: "sort_order.asc,name.asc",
    },
  });

  const relations = await getDivePassRelations(
    centerId,
    records.map((record) => record.id),
  );

  return records.map((record) =>
    mapDivePass(record, {
      prices: relations.prices.get(record.id),
      addons: relations.addons.get(record.id),
    }),
  );
}

export async function getDivePass(id: string, centerId: string) {
  const records = await supabaseRequest<DivePassRecord[]>("dive_passes", {
    query: {
      select: divePassSelect,
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
      active: "eq.true",
      limit: 1,
    },
  });

  if (!records[0]) {
    throw new ApiError(404, "Dive pass not found");
  }

  const relations = await getDivePassRelations(centerId, [records[0].id]);

  return mapDivePass(records[0], {
    prices: relations.prices.get(records[0].id),
    addons: relations.addons.get(records[0].id),
  });
}

export async function createDivePass(input: {
  centerId: string;
  name: string;
  colorId?: string;
}) {
  const colorId = input.colorId || (await listRoleColors())[0]?.id;

  if (!colorId) {
    throw new ApiError(400, "Dive pass color is required");
  }

  const records = await supabaseRequest<DivePassRecord[]>("dive_passes", {
    method: "POST",
    prefer: "return=representation",
    query: { select: divePassSelect },
    body: {
      center_id: input.centerId,
      name: input.name,
      color_id: colorId,
      active: true,
    },
  });

  await seedDivePassAddons(input.centerId, records[0].id);

  return getDivePass(records[0].id, input.centerId);
}

export async function updateDivePass(input: {
  id: string;
  centerId: string;
  name: string;
  colorId: string;
}) {
  const records = await supabaseRequest<DivePassRecord[]>("dive_passes", {
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${input.id}`,
      center_id: `eq.${input.centerId}`,
      select: divePassSelect,
    },
    body: {
      name: input.name,
      color_id: input.colorId,
    },
  });

  if (!records[0]) {
    throw new ApiError(404, "Dive pass not found");
  }

  return getDivePass(records[0].id, input.centerId);
}

export async function deleteDivePass(id: string, centerId: string) {
  await supabaseRequest<void>("dive_passes", {
    method: "DELETE",
    query: {
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
    },
  });
}

export async function listDivePassRelation(
  centerId: string,
  divePassId: string,
  relation: "prices" | "addons",
) {
  if (relation === "prices") {
    return { prices: await listDivePassPrices(centerId, [divePassId]) };
  }

  return { addons: await listDivePassAddons(centerId, [divePassId]) };
}

export async function createDivePassPrice(input: {
  centerId: string;
  divePassId: string;
  startDate: string;
  priceAmount: number;
}) {
  const records = await supabaseRequest<DivePassPriceRecord[]>("dive_pass_prices", {
    method: "POST",
    prefer: "return=representation",
    query: { select: divePassPriceSelect },
    body: {
      center_id: input.centerId,
      dive_pass_id: input.divePassId,
      start_date: input.startDate,
      price_amount: input.priceAmount,
    },
  });

  await normalizeDivePassPrices(input.centerId, input.divePassId);
  return mapDivePassPrice(records[0]);
}

export async function updateDivePassPrice(input: {
  id: string;
  centerId: string;
  divePassId: string;
  startDate: string;
  priceAmount: number;
}) {
  const records = await supabaseRequest<DivePassPriceRecord[]>("dive_pass_prices", {
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${input.id}`,
      center_id: `eq.${input.centerId}`,
      dive_pass_id: `eq.${input.divePassId}`,
      select: divePassPriceSelect,
    },
    body: {
      start_date: input.startDate,
      price_amount: input.priceAmount,
    },
  });

  if (!records[0]) {
    throw new ApiError(404, "Dive pass price not found");
  }

  await normalizeDivePassPrices(input.centerId, input.divePassId);
  return mapDivePassPrice(records[0]);
}

export async function deleteDivePassPrice(id: string, centerId: string, divePassId: string) {
  await supabaseRequest<void>("dive_pass_prices", {
    method: "DELETE",
    query: {
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
      dive_pass_id: `eq.${divePassId}`,
    },
  });

  await normalizeDivePassPrices(centerId, divePassId);
}

export async function createDivePassAddon(input: {
  centerId: string;
  divePassId: string;
  name: string;
  priceAmount: number;
}) {
  const records = await supabaseRequest<DivePassAddonRecord[]>("dive_pass_addons", {
    method: "POST",
    prefer: "return=representation",
    query: { select: divePassAddonSelect },
    body: {
      center_id: input.centerId,
      dive_pass_id: input.divePassId,
      addon_key: null,
      name: input.name,
      price_amount: input.priceAmount,
      active: true,
    },
  });

  return mapDivePassAddon(records[0]);
}

export async function updateDivePassAddon(input: {
  id: string;
  centerId: string;
  divePassId: string;
  name: string;
  priceAmount: number;
}) {
  const records = await supabaseRequest<DivePassAddonRecord[]>("dive_pass_addons", {
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${input.id}`,
      center_id: `eq.${input.centerId}`,
      dive_pass_id: `eq.${input.divePassId}`,
      select: divePassAddonSelect,
    },
    body: {
      name: input.name,
      price_amount: input.priceAmount,
    },
  });

  if (!records[0]) {
    throw new ApiError(404, "Dive pass addon not found");
  }

  return mapDivePassAddon(records[0]);
}

export async function deleteDivePassAddon(id: string, centerId: string, divePassId: string) {
  await supabaseRequest<void>("dive_pass_addons", {
    method: "DELETE",
    query: {
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
      dive_pass_id: `eq.${divePassId}`,
    },
  });
}

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "item";
}

function groupByStoreField<T extends { fieldId?: string; field_id?: string }>(items: T[]) {
  const grouped = new Map<string, T[]>();
  for (const item of items) {
    const fieldId = item.fieldId ?? item.field_id;
    if (!fieldId) continue;
    const current = grouped.get(fieldId) ?? [];
    current.push(item);
    grouped.set(fieldId, current);
  }
  return grouped;
}

function groupByStoreCategory<T extends { categoryId?: string; category_id?: string }>(items: T[]) {
  const grouped = new Map<string, T[]>();
  for (const item of items) {
    const categoryId = item.categoryId ?? item.category_id;
    if (!categoryId) continue;
    const current = grouped.get(categoryId) ?? [];
    current.push(item);
    grouped.set(categoryId, current);
  }
  return grouped;
}

function groupByStoreProduct<T extends { productId?: string; product_id?: string }>(items: T[]) {
  const grouped = new Map<string, T[]>();
  for (const item of items) {
    const productId = item.productId ?? item.product_id;
    if (!productId) continue;
    const current = grouped.get(productId) ?? [];
    current.push(item);
    grouped.set(productId, current);
  }
  return grouped;
}

async function getStoreFields(centerId: string, categoryIds: string[]) {
  if (categoryIds.length === 0) return new Map<string, StoreCategoryFieldDto[]>();

  const [fieldRecords, optionRecords] = await Promise.all([
    supabaseRequest<StoreCategoryFieldRecord[]>("store_category_fields", {
      query: {
        select: storeCategoryFieldSelect,
        center_id: `eq.${centerId}`,
        category_id: `in.(${categoryIds.join(",")})`,
        active: "eq.true",
        order: "sort_order.asc,label.asc",
      },
    }),
    supabaseRequest<StoreCategoryFieldOptionRecord[]>("store_category_field_options", {
      query: {
        select: storeCategoryFieldOptionSelect,
        center_id: `eq.${centerId}`,
        active: "eq.true",
        order: "label.asc",
      },
    }),
  ]);

  const optionsByField = groupByStoreField(optionRecords.map(mapStoreCategoryFieldOption));
  return groupByStoreCategory(
    fieldRecords.map((field) =>
      mapStoreCategoryField(field, optionsByField.get(field.id) ?? []),
    ),
  );
}

async function getStoreCategoryCounts(centerId: string) {
  const [categories, products] = await Promise.all([
    supabaseRequest<StoreCategoryRecord[]>("store_categories", {
      query: {
        select: "id,parent_id",
        center_id: `eq.${centerId}`,
        active: "eq.true",
      },
    }),
    supabaseRequest<StoreProductRecord[]>("store_products", {
      query: {
        select: "id,category_id",
        center_id: `eq.${centerId}`,
        active: "eq.true",
      },
    }),
  ]);

  const childCounts = new Map<string, number>();
  for (const category of categories) {
    if (!category.parent_id) continue;
    childCounts.set(category.parent_id, (childCounts.get(category.parent_id) ?? 0) + 1);
  }

  const productCounts = new Map<string, number>();
  for (const product of products) {
    productCounts.set(product.category_id, (productCounts.get(product.category_id) ?? 0) + 1);
  }

  return { childCounts, productCounts };
}

export async function listStoreCategories(centerId: string) {
  const records = await supabaseRequest<StoreCategoryRecord[]>("store_categories", {
    query: {
      select: storeCategorySelect,
      center_id: `eq.${centerId}`,
      active: "eq.true",
      order: "path.asc,sort_order.asc,name.asc",
    },
  });

  const [fieldsByCategory, counts] = await Promise.all([
    getStoreFields(centerId, records.map((record) => record.id)),
    getStoreCategoryCounts(centerId),
  ]);

  return records.map((record) =>
    mapStoreCategory(record, {
      fields: fieldsByCategory.get(record.id) ?? [],
      childCount: counts.childCounts.get(record.id) ?? 0,
      productCount: counts.productCounts.get(record.id) ?? 0,
    }),
  );
}

export async function getStoreCategory(id: string, centerId: string) {
  const records = await supabaseRequest<StoreCategoryRecord[]>("store_categories", {
    query: {
      select: storeCategorySelect,
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
      active: "eq.true",
      limit: 1,
    },
  });

  if (!records[0]) throw new ApiError(404, "Store category not found");

  const [fieldsByCategory, counts] = await Promise.all([
    getStoreFields(centerId, [records[0].id]),
    getStoreCategoryCounts(centerId),
  ]);

  return mapStoreCategory(records[0], {
    fields: fieldsByCategory.get(records[0].id) ?? [],
    childCount: counts.childCounts.get(records[0].id) ?? 0,
    productCount: counts.productCounts.get(records[0].id) ?? 0,
  });
}

async function getCategoryPath(centerId: string, parentId: string | null, name: string) {
  const slug = slugify(name);
  if (!parentId) return { slug, path: slug };

  const records = await supabaseRequest<StoreCategoryRecord[]>("store_categories", {
    query: {
      select: storeCategorySelect,
      id: `eq.${parentId}`,
      center_id: `eq.${centerId}`,
      limit: 1,
    },
  });

  if (!records[0]) throw new ApiError(404, "Parent store category not found");
  return { slug, path: `${records[0].path}/${slug}` };
}

export async function createStoreCategory(input: {
  centerId: string;
  parentId: string | null;
  name: string;
  description: string;
  imageUrl: string | null;
  onlineVisible: boolean;
}) {
  const { slug, path } = await getCategoryPath(input.centerId, input.parentId, input.name);
  const records = await supabaseRequest<StoreCategoryRecord[]>("store_categories", {
    method: "POST",
    prefer: "return=representation",
    query: { select: storeCategorySelect },
    body: {
      center_id: input.centerId,
      parent_id: input.parentId,
      category_key: null,
      name: input.name,
      slug,
      path,
      description: input.description,
      image_url: input.imageUrl,
      online_visible: input.onlineVisible,
      active: true,
    },
  });

  return getStoreCategory(records[0].id, input.centerId);
}

export async function updateStoreCategory(input: {
  id: string;
  centerId: string;
  parentId: string | null;
  name: string;
  description: string;
  imageUrl: string | null;
  onlineVisible: boolean;
}) {
  const { slug, path } = await getCategoryPath(input.centerId, input.parentId, input.name);
  const records = await supabaseRequest<StoreCategoryRecord[]>("store_categories", {
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${input.id}`,
      center_id: `eq.${input.centerId}`,
      select: storeCategorySelect,
    },
    body: {
      parent_id: input.parentId,
      name: input.name,
      slug,
      path,
      description: input.description,
      image_url: input.imageUrl,
      online_visible: input.onlineVisible,
    },
  });

  if (!records[0]) throw new ApiError(404, "Store category not found");
  return getStoreCategory(records[0].id, input.centerId);
}

export async function deleteStoreCategory(id: string, centerId: string) {
  await supabaseRequest<void>("store_categories", {
    method: "DELETE",
    query: { id: `eq.${id}`, center_id: `eq.${centerId}` },
  });
}

export async function createStoreCategoryField(input: {
  centerId: string;
  categoryId: string;
  label: string;
  fieldType: StoreFieldType;
  required: boolean;
  helpText: string;
  placeholder: string;
  unit: string | null;
  defaultValue: string | null;
  priceDriver: boolean;
}) {
  if (input.priceDriver) {
    await supabaseRequest<void>("store_category_fields", {
      method: "PATCH",
      query: {
        center_id: `eq.${input.centerId}`,
        category_id: `eq.${input.categoryId}`,
        price_driver: "eq.true",
      },
      body: { price_driver: false },
    });
  }

  const records = await supabaseRequest<StoreCategoryFieldRecord[]>("store_category_fields", {
    method: "POST",
    prefer: "return=representation",
    query: { select: storeCategoryFieldSelect },
    body: {
      center_id: input.centerId,
      category_id: input.categoryId,
      field_key: slugify(input.label).replace(/-/g, "_"),
      label: input.label,
      field_type: input.fieldType,
      required: input.required,
      help_text: input.helpText,
      placeholder: input.placeholder,
      unit: input.unit,
      default_value: input.defaultValue,
      price_driver: input.priceDriver,
      active: true,
    },
  });

  return mapStoreCategoryField(records[0]);
}

export async function updateStoreCategoryField(input: {
  id: string;
  centerId: string;
  categoryId: string;
  label: string;
  fieldType: StoreFieldType;
  required: boolean;
  helpText: string;
  placeholder: string;
  unit: string | null;
  defaultValue: string | null;
  priceDriver: boolean;
}) {
  if (input.priceDriver) {
    await supabaseRequest<void>("store_category_fields", {
      method: "PATCH",
      query: {
        center_id: `eq.${input.centerId}`,
        category_id: `eq.${input.categoryId}`,
        id: `neq.${input.id}`,
        price_driver: "eq.true",
      },
      body: { price_driver: false },
    });
  }

  const records = await supabaseRequest<StoreCategoryFieldRecord[]>("store_category_fields", {
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${input.id}`,
      center_id: `eq.${input.centerId}`,
      category_id: `eq.${input.categoryId}`,
      select: storeCategoryFieldSelect,
    },
    body: {
      label: input.label,
      field_type: input.fieldType,
      required: input.required,
      help_text: input.helpText,
      placeholder: input.placeholder,
      unit: input.unit,
      default_value: input.defaultValue,
      price_driver: input.priceDriver,
    },
  });

  if (!records[0]) throw new ApiError(404, "Store category field not found");
  return mapStoreCategoryField(records[0]);
}

export async function deleteStoreCategoryField(id: string, centerId: string, categoryId: string) {
  await supabaseRequest<void>("store_category_fields", {
    method: "DELETE",
    query: {
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
      category_id: `eq.${categoryId}`,
    },
  });
}

export async function createStoreCategoryFieldOption(input: {
  centerId: string;
  fieldId: string;
  label: string;
  defaultSelected: boolean;
}) {
  if (input.defaultSelected) {
    await supabaseRequest<void>("store_category_field_options", {
      method: "PATCH",
      query: {
        center_id: `eq.${input.centerId}`,
        field_id: `eq.${input.fieldId}`,
        default_selected: "eq.true",
      },
      body: { default_selected: false },
    });
  }

  const records = await supabaseRequest<StoreCategoryFieldOptionRecord[]>(
    "store_category_field_options",
    {
      method: "POST",
      prefer: "return=representation",
      query: { select: storeCategoryFieldOptionSelect },
      body: {
        center_id: input.centerId,
        field_id: input.fieldId,
        option_key: slugify(input.label).replace(/-/g, "_"),
        label: input.label,
        default_selected: input.defaultSelected,
        active: true,
      },
    },
  );

  return mapStoreCategoryFieldOption(records[0]);
}

export async function updateStoreCategoryFieldOption(input: {
  id: string;
  centerId: string;
  fieldId: string;
  label: string;
  defaultSelected: boolean;
}) {
  if (input.defaultSelected) {
    await supabaseRequest<void>("store_category_field_options", {
      method: "PATCH",
      query: {
        center_id: `eq.${input.centerId}`,
        field_id: `eq.${input.fieldId}`,
        id: `neq.${input.id}`,
        default_selected: "eq.true",
      },
      body: { default_selected: false },
    });
  }

  const records = await supabaseRequest<StoreCategoryFieldOptionRecord[]>(
    "store_category_field_options",
    {
      method: "PATCH",
      prefer: "return=representation",
      query: {
        id: `eq.${input.id}`,
        center_id: `eq.${input.centerId}`,
        field_id: `eq.${input.fieldId}`,
        select: storeCategoryFieldOptionSelect,
      },
      body: { label: input.label, default_selected: input.defaultSelected },
    },
  );

  if (!records[0]) throw new ApiError(404, "Store category field option not found");
  return mapStoreCategoryFieldOption(records[0]);
}

export async function deleteStoreCategoryFieldOption(id: string, centerId: string, fieldId: string) {
  await supabaseRequest<void>("store_category_field_options", {
    method: "DELETE",
    query: { id: `eq.${id}`, center_id: `eq.${centerId}`, field_id: `eq.${fieldId}` },
  });
}

export async function copyStoreParentFields(centerId: string, categoryId: string) {
  const category = await getStoreCategory(categoryId, centerId);
  if (!category.parentId) return getStoreCategory(categoryId, centerId);
  const parent = await getStoreCategory(category.parentId, centerId);

  for (const field of parent.fields) {
    const created = await createStoreCategoryField({
      centerId,
      categoryId,
      label: field.label,
      fieldType: field.fieldType,
      required: field.required,
      helpText: field.helpText,
      placeholder: field.placeholder,
      unit: field.unit,
      defaultValue: field.defaultValue,
      priceDriver: field.priceDriver,
    });

    await supabaseRequest<void>("store_category_fields", {
      method: "PATCH",
      query: { id: `eq.${created.id}`, center_id: `eq.${centerId}` },
      body: { source_field_id: field.id, field_key: field.fieldKey },
    });

    for (const option of field.options) {
      await createStoreCategoryFieldOption({
        centerId,
        fieldId: created.id,
        label: option.label,
        defaultSelected: option.defaultSelected,
      });
    }
  }

  return getStoreCategory(categoryId, centerId);
}

async function getStoreProductRelations(centerId: string, productIds: string[]) {
  if (productIds.length === 0) {
    return {
      fieldValues: new Map<string, StoreProductFieldValueDto[]>(),
      optionPrices: new Map<string, StoreProductFieldOptionPriceDto[]>(),
      media: new Map<string, StoreProductMediaDto[]>(),
      files: new Map<string, StoreProductFileDto[]>(),
      stockMovements: new Map<string, StoreStockMovementDto[]>(),
    };
  }

  const [fieldValues, optionPrices, media, files, stockMovements] = await Promise.all([
    supabaseRequest<StoreProductFieldValueRecord[]>("store_product_field_values", {
      query: {
        select: storeProductFieldValueSelect,
        center_id: `eq.${centerId}`,
        product_id: `in.(${productIds.join(",")})`,
      },
    }),
    supabaseRequest<StoreProductFieldOptionPriceRecord[]>("store_product_field_option_prices", {
      query: {
        select: storeProductFieldOptionPriceSelect,
        center_id: `eq.${centerId}`,
        product_id: `in.(${productIds.join(",")})`,
      },
    }),
    supabaseRequest<StoreProductMediaRecord[]>("store_product_media", {
      query: {
        select: storeProductMediaSelect,
        center_id: `eq.${centerId}`,
        product_id: `in.(${productIds.join(",")})`,
        order: "sort_order.asc,created_at.asc",
      },
    }),
    supabaseRequest<StoreProductFileRecord[]>("store_product_files", {
      query: {
        select: storeProductFileSelect,
        center_id: `eq.${centerId}`,
        product_id: `in.(${productIds.join(",")})`,
        order: "created_at.asc",
      },
    }),
    supabaseRequest<StoreStockMovementRecord[]>("store_stock_movements", {
      query: {
        select: storeStockMovementSelect,
        center_id: `eq.${centerId}`,
        product_id: `in.(${productIds.join(",")})`,
        order: "occurred_at.desc,created_at.desc",
      },
    }),
  ]);

  return {
    fieldValues: groupByStoreProduct(fieldValues.map(mapStoreProductFieldValue)),
    optionPrices: groupByStoreProduct(optionPrices.map(mapStoreProductFieldOptionPrice)),
    media: groupByStoreProduct(media.map(mapStoreProductMedia)),
    files: groupByStoreProduct(files.map(mapStoreProductFile)),
    stockMovements: groupByStoreProduct(stockMovements.map(mapStoreStockMovement)),
  };
}

export async function listStoreProducts(centerId: string) {
  const records = await supabaseRequest<StoreProductRecord[]>("store_products", {
    query: {
      select: storeProductSelect,
      center_id: `eq.${centerId}`,
      active: "eq.true",
      order: "title.asc",
    },
  });

  const [categories, relations] = await Promise.all([
    listStoreCategories(centerId),
    getStoreProductRelations(centerId, records.map((record) => record.id)),
  ]);
  const categoryById = new Map(categories.map((category) => [category.id, category]));

  return records.map((record) =>
    mapStoreProduct(record, {
      category: categoryById.get(record.category_id) ?? null,
      fieldValues: relations.fieldValues.get(record.id) ?? [],
      optionPrices: relations.optionPrices.get(record.id) ?? [],
      media: relations.media.get(record.id) ?? [],
      files: relations.files.get(record.id) ?? [],
      stockMovements: relations.stockMovements.get(record.id) ?? [],
    }),
  );
}

export async function getStoreProduct(id: string, centerId: string) {
  const records = await supabaseRequest<StoreProductRecord[]>("store_products", {
    query: {
      select: storeProductSelect,
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
      active: "eq.true",
      limit: 1,
    },
  });

  if (!records[0]) throw new ApiError(404, "Store product not found");

  const [category, relations] = await Promise.all([
    getStoreCategory(records[0].category_id, centerId),
    getStoreProductRelations(centerId, [records[0].id]),
  ]);

  return mapStoreProduct(records[0], {
    category,
    fieldValues: relations.fieldValues.get(records[0].id) ?? [],
    optionPrices: relations.optionPrices.get(records[0].id) ?? [],
    media: relations.media.get(records[0].id) ?? [],
    files: relations.files.get(records[0].id) ?? [],
    stockMovements: relations.stockMovements.get(records[0].id) ?? [],
  });
}

export async function createStoreProduct(input: {
  centerId: string;
  categoryId: string;
  title: string;
}) {
  const records = await supabaseRequest<StoreProductRecord[]>("store_products", {
    method: "POST",
    prefer: "return=representation",
    query: { select: storeProductSelect },
    body: {
      center_id: input.centerId,
      category_id: input.categoryId,
      title: input.title,
      slug: slugify(input.title),
      product_type: "physical",
      public_price: 0,
      supplier_price: 0,
      tax_rate: 21,
      status: "draft",
      active: true,
    },
  });

  return getStoreProduct(records[0].id, input.centerId);
}

export async function updateStoreProduct(input: {
  id: string;
  centerId: string;
  categoryId: string;
  title: string;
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
  minStockAlert: number;
  internalLocation: string | null;
  onlineVisible: boolean;
  onlineStockPolicy: string;
  onlineReservedMinimum: number;
  fieldValues: {
    fieldId: string;
    optionId: string | null;
    valueText: string | null;
    valueNumber: number | null;
    valueBoolean: boolean | null;
    fileId: string | null;
  }[];
  optionPrices: { fieldId: string; optionId: string; priceAmount: number }[];
}) {
  const records = await supabaseRequest<StoreProductRecord[]>("store_products", {
    method: "PATCH",
    prefer: "return=representation",
    query: { id: `eq.${input.id}`, center_id: `eq.${input.centerId}`, select: storeProductSelect },
    body: {
      category_id: input.categoryId,
      title: input.title,
      slug: slugify(input.title),
      reference: input.reference,
      barcode: input.barcode,
      brand: input.brand,
      supplier_reference: input.supplierReference,
      product_type: input.productType,
      public_price: input.publicPrice,
      supplier_price: input.supplierPrice,
      tax_rate: input.taxRate,
      short_description: input.shortDescription,
      description: input.description,
      status: input.status,
      track_stock: input.trackStock,
      min_stock_alert: input.minStockAlert,
      internal_location: input.internalLocation,
      online_visible: input.onlineVisible,
      online_stock_policy: input.onlineStockPolicy,
      online_reserved_minimum: input.onlineReservedMinimum,
    },
  });

  if (!records[0]) throw new ApiError(404, "Store product not found");

  await supabaseRequest<void>("store_product_field_values", {
    method: "DELETE",
    query: { center_id: `eq.${input.centerId}`, product_id: `eq.${input.id}` },
  });
  await supabaseRequest<void>("store_product_field_option_prices", {
    method: "DELETE",
    query: { center_id: `eq.${input.centerId}`, product_id: `eq.${input.id}` },
  });

  const fieldValues = input.fieldValues.filter((value) =>
    value.valueText || value.valueNumber !== null || value.valueBoolean !== null || value.optionId || value.fileId,
  );
  if (fieldValues.length > 0) {
    await supabaseRequest<StoreProductFieldValueRecord[]>("store_product_field_values", {
      method: "POST",
      prefer: "return=representation",
      body: fieldValues.map((value) => ({
        center_id: input.centerId,
        product_id: input.id,
        field_id: value.fieldId,
        option_id: value.optionId,
        value_text: value.valueText,
        value_number: value.valueNumber,
        value_boolean: value.valueBoolean,
        file_id: value.fileId,
      })),
    });
  }

  const optionPrices = input.optionPrices.filter((price) => price.priceAmount >= 0);
  if (optionPrices.length > 0) {
    await supabaseRequest<StoreProductFieldOptionPriceRecord[]>(
      "store_product_field_option_prices",
      {
        method: "POST",
        prefer: "return=representation",
        body: optionPrices.map((price) => ({
          center_id: input.centerId,
          product_id: input.id,
          field_id: price.fieldId,
          option_id: price.optionId,
          price_amount: price.priceAmount,
        })),
      },
    );
  }

  return getStoreProduct(input.id, input.centerId);
}

export async function deleteStoreProduct(id: string, centerId: string) {
  await supabaseRequest<void>("store_products", {
    method: "DELETE",
    query: { id: `eq.${id}`, center_id: `eq.${centerId}` },
  });
}

export async function duplicateStoreProduct(id: string, centerId: string) {
  const source = await getStoreProduct(id, centerId);
  const existing = await listStoreProducts(centerId);
  let copyIndex = 1;
  let title = `${source.title} Copia ${copyIndex}`;
  const names = new Set(existing.map((product) => product.title.toLowerCase()));
  while (names.has(title.toLowerCase())) {
    copyIndex += 1;
    title = `${source.title} Copia ${copyIndex}`;
  }

  const created = await createStoreProduct({ centerId, categoryId: source.categoryId, title });
  const updated = await updateStoreProduct({
    ...source,
    id: created.id,
    centerId,
    title,
    reference: null,
    fieldValues: source.fieldValues.map((value) => ({
      fieldId: value.fieldId,
      optionId: value.optionId,
      valueText: value.valueText,
      valueNumber: value.valueNumber,
      valueBoolean: value.valueBoolean,
      fileId: null,
    })),
    optionPrices: source.optionPrices.map((price) => ({
      fieldId: price.fieldId,
      optionId: price.optionId,
      priceAmount: price.priceAmount,
    })),
  });

  for (const file of source.files) {
    await createStoreProductFile({
      centerId,
      productId: updated.id,
      fileName: file.fileName,
      fileUrl: file.fileUrl,
      fileType: file.fileType,
      notes: file.notes,
    });
  }

  for (const media of source.media) {
    await createStoreProductMedia({
      centerId,
      productId: updated.id,
      mediaType: media.mediaType,
      title: media.title,
      mediaUrl: media.mediaUrl,
      youtubeCode: media.youtubeCode,
      altText: media.altText,
      cover: media.cover,
    });
  }

  return getStoreProduct(updated.id, centerId);
}

export async function createStoreProductFile(input: {
  centerId: string;
  productId: string;
  fileName: string;
  fileUrl: string;
  fileType: string | null;
  notes: string;
}) {
  const records = await supabaseRequest<StoreProductFileRecord[]>("store_product_files", {
    method: "POST",
    prefer: "return=representation",
    query: { select: storeProductFileSelect },
    body: {
      center_id: input.centerId,
      product_id: input.productId,
      file_name: input.fileName,
      file_url: input.fileUrl,
      file_type: input.fileType,
      notes: input.notes,
    },
  });
  return mapStoreProductFile(records[0]);
}

export async function updateStoreProductFile(input: {
  id: string;
  centerId: string;
  productId: string;
  fileName: string;
  fileUrl: string;
  fileType: string | null;
  notes: string;
}) {
  const records = await supabaseRequest<StoreProductFileRecord[]>("store_product_files", {
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${input.id}`,
      center_id: `eq.${input.centerId}`,
      product_id: `eq.${input.productId}`,
      select: storeProductFileSelect,
    },
    body: {
      file_name: input.fileName,
      file_url: input.fileUrl,
      file_type: input.fileType,
      notes: input.notes,
    },
  });
  if (!records[0]) throw new ApiError(404, "Store product file not found");
  return mapStoreProductFile(records[0]);
}

export async function deleteStoreProductFile(id: string, centerId: string, productId: string) {
  await supabaseRequest<void>("store_product_files", {
    method: "DELETE",
    query: { id: `eq.${id}`, center_id: `eq.${centerId}`, product_id: `eq.${productId}` },
  });
}

export async function createStoreProductMedia(input: {
  centerId: string;
  productId: string;
  mediaType: StoreMediaType;
  title: string;
  mediaUrl: string;
  youtubeCode: string | null;
  altText: string;
  cover: boolean;
}) {
  if (input.cover) {
    await supabaseRequest<void>("store_product_media", {
      method: "PATCH",
      query: { center_id: `eq.${input.centerId}`, product_id: `eq.${input.productId}`, cover: "eq.true" },
      body: { cover: false },
    });
  }

  const records = await supabaseRequest<StoreProductMediaRecord[]>("store_product_media", {
    method: "POST",
    prefer: "return=representation",
    query: { select: storeProductMediaSelect },
    body: {
      center_id: input.centerId,
      product_id: input.productId,
      media_type: input.mediaType,
      title: input.title,
      media_url: input.mediaUrl,
      youtube_code: input.youtubeCode,
      alt_text: input.altText,
      cover: input.cover,
    },
  });
  return mapStoreProductMedia(records[0]);
}

export async function updateStoreProductMedia(input: {
  id: string;
  centerId: string;
  productId: string;
  mediaType: StoreMediaType;
  title: string;
  mediaUrl: string;
  youtubeCode: string | null;
  altText: string;
  cover: boolean;
}) {
  if (input.cover) {
    await supabaseRequest<void>("store_product_media", {
      method: "PATCH",
      query: {
        center_id: `eq.${input.centerId}`,
        product_id: `eq.${input.productId}`,
        id: `neq.${input.id}`,
        cover: "eq.true",
      },
      body: { cover: false },
    });
  }

  const records = await supabaseRequest<StoreProductMediaRecord[]>("store_product_media", {
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${input.id}`,
      center_id: `eq.${input.centerId}`,
      product_id: `eq.${input.productId}`,
      select: storeProductMediaSelect,
    },
    body: {
      media_type: input.mediaType,
      title: input.title,
      media_url: input.mediaUrl,
      youtube_code: input.youtubeCode,
      alt_text: input.altText,
      cover: input.cover,
    },
  });
  if (!records[0]) throw new ApiError(404, "Store product media not found");
  return mapStoreProductMedia(records[0]);
}

export async function deleteStoreProductMedia(id: string, centerId: string, productId: string) {
  await supabaseRequest<void>("store_product_media", {
    method: "DELETE",
    query: { id: `eq.${id}`, center_id: `eq.${centerId}`, product_id: `eq.${productId}` },
  });
}

export async function createStoreStockMovement(input: {
  centerId: string;
  productId: string;
  movementType: StoreStockMovementType;
  quantityDelta: number;
  unitCost: number | null;
  reason: string;
  reference: string | null;
  occurredAt: string;
}) {
  const records = await supabaseRequest<StoreStockMovementRecord[]>("store_stock_movements", {
    method: "POST",
    prefer: "return=representation",
    query: { select: storeStockMovementSelect },
    body: {
      center_id: input.centerId,
      product_id: input.productId,
      movement_type: input.movementType,
      quantity_delta: input.quantityDelta,
      unit_cost: input.unitCost,
      reason: input.reason,
      reference: input.reference,
      occurred_at: input.occurredAt,
    },
  });

  await supabaseRequest<StoreProductRecord[]>("store_products", {
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${input.productId}`,
      center_id: `eq.${input.centerId}`,
      select: storeProductSelect,
    },
    body: {
      stock_on_hand: (await getStoreProduct(input.productId, input.centerId)).stockOnHand + input.quantityDelta,
    },
  });

  return mapStoreStockMovement(records[0]);
}

type StoreImportCategory = {
  name: string;
  description?: string;
  imageUrl?: string | null;
  fields?: {
    label: string;
    fieldType: StoreFieldType;
    required?: boolean;
    priceDriver?: boolean;
    options?: { label: string; defaultSelected?: boolean }[];
  }[];
  products?: { title: string; publicPrice?: number; productType?: StoreProductType }[];
  children?: StoreImportCategory[];
};

type StoreImportPayload = {
  clearFirst?: boolean;
  categories?: StoreImportCategory[];
};

function summarizeImportCategories(categories: StoreImportCategory[] = []) {
  let categoryCount = 0;
  let productCount = 0;
  let fieldCount = 0;

  const walk = (items: StoreImportCategory[]) => {
    for (const item of items) {
      categoryCount += 1;
      productCount += item.products?.length ?? 0;
      fieldCount += item.fields?.length ?? 0;
      walk(item.children ?? []);
    }
  };
  walk(categories);
  return { categoryCount, productCount, fieldCount };
}

export async function previewStoreImport(payload: StoreImportPayload) {
  return {
    clearFirst: Boolean(payload.clearFirst),
    categories: payload.categories ?? [],
    summary: summarizeImportCategories(payload.categories ?? []),
  };
}

export async function executeStoreImport(centerId: string, payload: StoreImportPayload) {
  if (payload.clearFirst) {
    await supabaseRequest<void>("store_products", {
      method: "DELETE",
      query: { center_id: `eq.${centerId}` },
    });
    await supabaseRequest<void>("store_categories", {
      method: "DELETE",
      query: { center_id: `eq.${centerId}` },
    });
  }

  const createTree = async (categories: StoreImportCategory[], parentId: string | null = null) => {
    for (const category of categories) {
      const created = await createStoreCategory({
        centerId,
        parentId,
        name: category.name,
        description: category.description ?? "",
        imageUrl: category.imageUrl ?? null,
        onlineVisible: false,
      });

      for (const field of category.fields ?? []) {
        const createdField = await createStoreCategoryField({
          centerId,
          categoryId: created.id,
          label: field.label,
          fieldType: field.fieldType,
          required: Boolean(field.required),
          helpText: "",
          placeholder: "",
          unit: null,
          defaultValue: null,
          priceDriver: Boolean(field.priceDriver),
        });

        for (const option of field.options ?? []) {
          await createStoreCategoryFieldOption({
            centerId,
            fieldId: createdField.id,
            label: option.label,
            defaultSelected: Boolean(option.defaultSelected),
          });
        }
      }

      for (const product of category.products ?? []) {
        const createdProduct = await createStoreProduct({
          centerId,
          categoryId: created.id,
          title: product.title,
        });
        await updateStoreProduct({
          ...createdProduct,
          centerId,
          categoryId: created.id,
          title: product.title,
          reference: createdProduct.reference,
          productType: product.productType ?? "physical",
          publicPrice: product.publicPrice ?? 0,
          supplierPrice: createdProduct.supplierPrice,
          taxRate: createdProduct.taxRate,
          status: "draft",
          fieldValues: [],
          optionPrices: [],
        });
      }

      await createTree(category.children ?? [], created.id);
    }
  };

  await createTree(payload.categories ?? []);
  return {
    categories: await listStoreCategories(centerId),
    products: await listStoreProducts(centerId),
    summary: summarizeImportCategories(payload.categories ?? []),
  };
}

function groupByCustomer<T extends { customer_id?: string | null; customerId?: string | null }>(
  items: T[],
) {
  const grouped = new Map<string, T[]>();

  for (const item of items) {
    const customerId = item.customerId ?? item.customer_id;
    if (!customerId) continue;
    const current = grouped.get(customerId) ?? [];
    current.push(item);
    grouped.set(customerId, current);
  }

  return grouped;
}

function maskDestination(destination: string, channel: OtpChannel) {
  if (channel === "email") {
    const [name, domain] = destination.split("@");
    return `${name?.slice(0, 2) ?? ""}***@${domain ?? "***"}`;
  }

  return destination.replace(/\d(?=\d{3})/g, "*");
}

function hashValue(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function addMonthsIso(date: Date, months: number) {
  const value = new Date(date);
  value.setUTCMonth(value.getUTCMonth() + months);
  return value.toISOString().slice(0, 10);
}

export async function listExperienceTypes(centerId: string) {
  const records = await supabaseRequest<ExperienceTypeRecord[]>("experience_types", {
    query: {
      select: experienceTypeSelect,
      center_id: `eq.${centerId}`,
      active: "eq.true",
      order: "sort_order.asc,name.asc",
    },
  });

  return records.map(mapExperienceType);
}

export async function listDocumentTemplates(centerId: string) {
  const records = await supabaseRequest<DocumentTemplateRecord[]>("document_templates", {
    query: {
      select: documentTemplateSelect,
      center_id: `eq.${centerId}`,
      active: "eq.true",
      order: "name.asc",
    },
  });

  return records.map(mapDocumentTemplate);
}

async function listCustomerCertifications(centerId: string, customerIds: string[]) {
  if (customerIds.length === 0) return [];

  const records = await supabaseRequest<CustomerCertificationRecord[]>(
    "customer_certifications",
    {
      query: {
        select: customerCertificationSelect,
        center_id: `eq.${centerId}`,
        customer_id: `in.(${customerIds.join(",")})`,
        order: "issued_at.desc,created_at.desc",
      },
    },
  );

  return records.map(mapCustomerCertification);
}

async function listCustomerDocuments(centerId: string, customerIds: string[]) {
  if (customerIds.length === 0) return [];

  const records = await supabaseRequest<DocumentInstanceRecord[]>("document_instances", {
    query: {
      select: documentInstanceSelect,
      center_id: `eq.${centerId}`,
      customer_id: `in.(${customerIds.join(",")})`,
      order: "created_at.desc",
    },
  });

  return records.map(mapDocumentInstance);
}

async function listCustomerCheckins(centerId: string, customerIds: string[]) {
  if (customerIds.length === 0) return [];

  const records = await supabaseRequest<CustomerCheckinSessionRecord[]>(
    "customer_checkin_sessions",
    {
      query: {
        select: checkinSessionSelect,
        center_id: `eq.${centerId}`,
        customer_id: `in.(${customerIds.join(",")})`,
        order: "created_at.desc",
      },
    },
  );

  return records.map((record) => mapCheckinSession(record));
}

async function getCustomerRelations(centerId: string, customerIds: string[]) {
  const [
    certifications,
    documents,
    checkins,
    divePasses,
    diveLogs,
    rentals,
    pendingItems,
    notesList,
    files,
  ] = await Promise.all([
    listCustomerCertifications(centerId, customerIds),
    listCustomerDocuments(centerId, customerIds),
    listCustomerCheckins(centerId, customerIds),
    customerIds.length === 0
      ? []
      : supabaseRequest<CustomerDivePassPurchaseRecord[]>("customer_dive_pass_purchases", {
          query: {
            select: customerDivePassPurchaseSelect,
            center_id: `eq.${centerId}`,
            customer_id: `in.(${customerIds.join(",")})`,
            order: "purchased_at.desc",
          },
        }),
    customerIds.length === 0
      ? []
      : supabaseRequest<CustomerDiveLogRecord[]>("customer_dive_logs", {
          query: {
            select: customerDiveLogSelect,
            center_id: `eq.${centerId}`,
            customer_id: `in.(${customerIds.join(",")})`,
            order: "dived_at.desc",
          },
        }),
    customerIds.length === 0
      ? []
      : supabaseRequest<CustomerRentalRecord[]>("customer_rentals", {
          query: {
            select: customerRentalSelect,
            center_id: `eq.${centerId}`,
            customer_id: `in.(${customerIds.join(",")})`,
            order: "rented_at.desc",
          },
        }),
    customerIds.length === 0
      ? []
      : supabaseRequest<CustomerPendingItemRecord[]>("customer_pending_items", {
          query: {
            select: customerPendingItemSelect,
            center_id: `eq.${centerId}`,
            customer_id: `in.(${customerIds.join(",")})`,
            order: "occurred_at.desc",
          },
        }),
    customerIds.length === 0
      ? []
      : supabaseRequest<CustomerNoteRecord[]>("customer_notes", {
          query: {
            select: customerNoteSelect,
            center_id: `eq.${centerId}`,
            customer_id: `in.(${customerIds.join(",")})`,
            order: "created_at.desc",
          },
        }),
    customerIds.length === 0
      ? []
      : supabaseRequest<CustomerFileRecord[]>("customer_files", {
          query: {
            select: customerFileSelect,
            center_id: `eq.${centerId}`,
            customer_id: `in.(${customerIds.join(",")})`,
            order: "created_at.desc",
          },
        }),
  ]);

  return {
    certifications: groupByCustomer(certifications),
    documents: groupByCustomer(documents),
    checkins: groupByCustomer(checkins),
    divePasses: groupByCustomer(divePasses),
    diveLogs: groupByCustomer(diveLogs),
    rentals: groupByCustomer(rentals),
    pendingItems: groupByCustomer(pendingItems),
    notesList: groupByCustomer(notesList),
    files: groupByCustomer(files),
  };
}

export async function listCustomers(centerId: string) {
  const records = await supabaseRequest<CustomerRecord[]>("customers", {
    query: {
      select: customerSelect,
      center_id: `eq.${centerId}`,
      order: "first_name.asc,last_name.asc",
    },
  });

  const relations = await getCustomerRelations(centerId, records.map((record) => record.id));

  return records.map((record) =>
    mapCustomer(record, {
      certifications: relations.certifications.get(record.id),
      documents: relations.documents.get(record.id),
      checkins: relations.checkins.get(record.id),
      divePasses: relations.divePasses.get(record.id),
      diveLogs: relations.diveLogs.get(record.id),
      rentals: relations.rentals.get(record.id),
      pendingItems: relations.pendingItems.get(record.id),
      notesList: relations.notesList.get(record.id),
      files: relations.files.get(record.id),
    }),
  );
}

export async function getCustomer(id: string, centerId: string) {
  const records = await supabaseRequest<CustomerRecord[]>("customers", {
    query: {
      select: customerSelect,
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
      limit: 1,
    },
  });

  if (!records[0]) throw new ApiError(404, "Customer not found");

  const relations = await getCustomerRelations(centerId, [records[0].id]);
  return mapCustomer(records[0], {
    certifications: relations.certifications.get(records[0].id),
    documents: relations.documents.get(records[0].id),
    checkins: relations.checkins.get(records[0].id),
    divePasses: relations.divePasses.get(records[0].id),
    diveLogs: relations.diveLogs.get(records[0].id),
    rentals: relations.rentals.get(records[0].id),
    pendingItems: relations.pendingItems.get(records[0].id),
    notesList: relations.notesList.get(records[0].id),
    files: relations.files.get(records[0].id),
  });
}

export async function createCustomer(input: {
  centerId: string;
  firstName: string;
  lastName: string | null;
  documentType: string;
  documentNumber: string | null;
  phone: string | null;
  email: string | null;
  avatarUrl: string | null;
}) {
  const records = await supabaseRequest<CustomerRecord[]>("customers", {
    method: "POST",
    prefer: "return=representation",
    query: { select: customerSelect },
    body: {
      center_id: input.centerId,
      first_name: input.firstName,
      last_name: input.lastName,
      document_type: input.documentType,
      document_number: input.documentNumber,
      phone: input.phone,
      email: input.email,
      avatar_url: input.avatarUrl,
      status: "active",
    },
  });

  return getCustomer(records[0].id, input.centerId);
}

export async function updateCustomer(input: {
  id: string;
  centerId: string;
  firstName: string;
  lastName: string | null;
  documentType: string;
  documentNumber: string | null;
  birthDate: string | null;
  nationality: string | null;
  preferredLocale: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  province: string | null;
  country: string | null;
  postalCode: string | null;
  avatarUrl: string | null;
  certificationAgency: string | null;
  certificationLevel: string | null;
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
  status: CustomerStatus;
  notes: string;
}) {
  const records = await supabaseRequest<CustomerRecord[]>("customers", {
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${input.id}`,
      center_id: `eq.${input.centerId}`,
      select: customerSelect,
    },
    body: {
      first_name: input.firstName,
      last_name: input.lastName,
      document_type: input.documentType,
      document_number: input.documentNumber,
      birth_date: input.birthDate,
      nationality: input.nationality,
      preferred_locale: input.preferredLocale,
      phone: input.phone,
      email: input.email,
      address: input.address,
      city: input.city,
      province: input.province,
      country: input.country,
      postal_code: input.postalCode,
      avatar_url: input.avatarUrl,
      certification_agency: input.certificationAgency,
      certification_level: input.certificationLevel,
      logged_dives: input.loggedDives,
      last_dive_at: input.lastDiveAt,
      insurance_provider: input.insuranceProvider,
      insurance_number: input.insuranceNumber,
      wetsuit_size: input.wetsuitSize,
      bcd_size: input.bcdSize,
      boot_size: input.bootSize,
      fin_size: input.finSize,
      usual_weight_kg: input.usualWeightKg,
      emergency_contact_name: input.emergencyContactName,
      emergency_contact_phone: input.emergencyContactPhone,
      marketing_consent: input.marketingConsent,
      marketing_consent_at: input.marketingConsent ? new Date().toISOString() : null,
      status: input.status,
      notes: input.notes,
    },
  });

  if (!records[0]) throw new ApiError(404, "Customer not found");
  return getCustomer(records[0].id, input.centerId);
}

export async function deleteCustomer(id: string, centerId: string) {
  await supabaseRequest<void>("customers", {
    method: "DELETE",
    query: { id: `eq.${id}`, center_id: `eq.${centerId}` },
  });
}

async function latestTemplateVersion(centerId: string, templateId: string) {
  const records = await supabaseRequest<DocumentTemplateVersionRecord[]>(
    "document_template_versions",
    {
      query: {
        select: documentTemplateVersionSelect,
        center_id: `eq.${centerId}`,
        template_id: `eq.${templateId}`,
        order: "version_number.desc",
        limit: 1,
      },
    },
  );

  if (!records[0]) throw new ApiError(404, "Document template version not found");
  return records[0];
}

async function ensureCheckinDocuments(centerId: string, checkinId: string) {
  const checkinRecords = await supabaseRequest<CustomerCheckinSessionRecord[]>(
    "customer_checkin_sessions",
    {
      query: {
        select: checkinSessionSelect,
        id: `eq.${checkinId}`,
        center_id: `eq.${centerId}`,
        limit: 1,
      },
    },
  );
  const checkin = checkinRecords[0];

  if (!checkin?.customer_id || !checkin.experience_type_id) return;

  const requirements = await supabaseRequest<{
    template_id: string;
    required: boolean;
    template?: DocumentTemplateRecord | null;
  }[]>("experience_document_requirements", {
    query: {
      select: `template_id,required,template:document_templates(${documentTemplateSelect})`,
      center_id: `eq.${centerId}`,
      experience_type_id: `eq.${checkin.experience_type_id}`,
      active: "eq.true",
      order: "sort_order.asc",
    },
  });

  for (const requirement of requirements) {
    const existingSigned = await supabaseRequest<DocumentInstanceRecord[]>("document_instances", {
      query: {
        select: documentInstanceSelect,
        center_id: `eq.${centerId}`,
        customer_id: `eq.${checkin.customer_id}`,
        template_id: `eq.${requirement.template_id}`,
        status: "eq.signed",
        or: "(expires_at.is.null,expires_at.gte." + new Date().toISOString().slice(0, 10) + ")",
        limit: 1,
      },
    });
    if (existingSigned[0]) continue;

    const existingForSession = await supabaseRequest<DocumentInstanceRecord[]>(
      "document_instances",
      {
        query: {
          select: "id",
          center_id: `eq.${centerId}`,
          checkin_session_id: `eq.${checkinId}`,
          template_id: `eq.${requirement.template_id}`,
          limit: 1,
        },
      },
    );
    if (existingForSession[0]) continue;

    const version = await latestTemplateVersion(centerId, requirement.template_id);
    await supabaseRequest<DocumentInstanceRecord[]>("document_instances", {
      method: "POST",
      prefer: "return=representation",
      body: {
        center_id: centerId,
        customer_id: checkin.customer_id,
        checkin_session_id: checkinId,
        template_id: requirement.template_id,
        template_version_id: version.id,
        required: requirement.required,
        status: "pending",
      },
    });
  }
}

async function getCheckinById(centerId: string, id: string) {
  const records = await supabaseRequest<CustomerCheckinSessionRecord[]>(
    "customer_checkin_sessions",
    {
      query: {
        select: checkinSessionSelect,
        id: `eq.${id}`,
        center_id: `eq.${centerId}`,
        limit: 1,
      },
    },
  );

  if (!records[0]) throw new ApiError(404, "Check-in session not found");

  const documents = records[0].customer_id
    ? await listCustomerDocuments(centerId, [records[0].customer_id])
    : [];

  return mapCheckinSession(
    records[0],
    documents.filter((document) => document.checkinSessionId === records[0].id),
  );
}

export async function createCustomerCheckin(input: {
  centerId: string;
  customerId: string;
  experienceTypeId: string | null;
}) {
  const records = await supabaseRequest<CustomerCheckinSessionRecord[]>(
    "customer_checkin_sessions",
    {
      method: "POST",
      prefer: "return=representation",
      query: { select: checkinSessionSelect },
      body: {
        center_id: input.centerId,
        customer_id: input.customerId,
        experience_type_id: input.experienceTypeId,
        status: "draft",
      },
    },
  );

  await ensureCheckinDocuments(input.centerId, records[0].id);
  return getCheckinById(input.centerId, records[0].id);
}

export async function getCheckinByToken(token: string) {
  const records = await supabaseRequest<CustomerCheckinSessionRecord[]>(
    "customer_checkin_sessions",
    {
      query: {
        select: checkinSessionSelect,
        token: `eq.${token}`,
        limit: 1,
      },
    },
  );

  if (!records[0]) throw new ApiError(404, "Check-in session not found");

  await ensureCheckinDocuments(records[0].center_id, records[0].id);
  return getCheckinById(records[0].center_id, records[0].id);
}

export async function identifyCheckin(input: {
  token: string;
  firstVisit: boolean;
  documentType: string;
  documentNumber: string;
  firstName: string;
  lastName: string | null;
  phone: string | null;
  email: string | null;
  otpChannel: OtpChannel;
  selfieUrl: string | null;
}) {
  const checkin = await getCheckinByToken(input.token);
  const centerId = checkin.centerId;
  const normalizedDocument = input.documentNumber.trim();
  const existing = await supabaseRequest<CustomerRecord[]>("customers", {
    query: {
      select: customerSelect,
      center_id: `eq.${centerId}`,
      document_number: `eq.${normalizedDocument}`,
      limit: 1,
    },
  });

  let customerId = existing[0]?.id;
  if (!customerId) {
    const created = await createCustomer({
      centerId,
      firstName: input.firstName,
      lastName: input.lastName,
      documentType: input.documentType,
      documentNumber: normalizedDocument,
      phone: input.phone,
      email: input.email,
      avatarUrl: input.selfieUrl,
    });
    customerId = created.id;
  } else {
    await supabaseRequest<CustomerRecord[]>("customers", {
      method: "PATCH",
      prefer: "return=representation",
      query: {
        id: `eq.${customerId}`,
        center_id: `eq.${centerId}`,
        select: customerSelect,
      },
      body: {
        phone: input.phone,
        email: input.email,
        avatar_url: input.selfieUrl || existing[0].avatar_url,
      },
    });
  }

  await supabaseRequest<CustomerCheckinSessionRecord[]>("customer_checkin_sessions", {
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${checkin.id}`,
      center_id: `eq.${centerId}`,
      select: checkinSessionSelect,
    },
    body: {
      customer_id: customerId,
      first_visit: input.firstVisit,
      phone: input.phone,
      email: input.email,
      otp_channel: input.otpChannel,
      selfie_url: input.selfieUrl,
      status: "in_progress",
      started_at: new Date().toISOString(),
    },
  });

  await ensureCheckinDocuments(centerId, checkin.id);

  await supabaseRequest("document_audit_events", {
    method: "POST",
    body: {
      center_id: centerId,
      checkin_session_id: checkin.id,
      customer_id: customerId,
      event_type: "checkin_identified",
      actor_type: "customer",
      metadata: { firstVisit: input.firstVisit, otpChannel: input.otpChannel },
    },
  });

  return getCheckinById(centerId, checkin.id);
}

export async function sendDocumentOtp(input: {
  token: string;
  documentId: string;
  ipAddress: string | null;
  userAgent: string | null;
}) {
  const checkin = await getCheckinByToken(input.token);
  const document = checkin.documents.find((item) => item.id === input.documentId);
  if (!document) throw new ApiError(404, "Document not found for check-in");

  const destination =
    checkin.otpChannel === "email" ? checkin.email ?? "" : checkin.phone ?? "";
  if (!destination) throw new ApiError(400, "OTP destination is required");

  const code = String(randomInt(100000, 1000000));
  const messageId = `local-msg-${Date.now()}`;
  const deliveryId = `local-delivery-${Date.now()}`;
  const now = new Date().toISOString();
  const masked = maskDestination(destination, checkin.otpChannel);

  await supabaseRequest("document_signatures", {
    method: "POST",
    body: {
      center_id: checkin.centerId,
      document_instance_id: document.id,
      otp_channel: checkin.otpChannel,
      otp_destination: destination,
      otp_destination_masked: masked,
      otp_code_hash: hashValue(code),
      provider_name: "local-simulator",
      provider_message_id: messageId,
      provider_delivery_id: deliveryId,
      sent_at: now,
      delivered_at: now,
      ip_address: input.ipAddress,
      user_agent: input.userAgent,
    },
  });

  await supabaseRequest("document_delivery_events", {
    method: "POST",
    body: {
      center_id: checkin.centerId,
      document_instance_id: document.id,
      checkin_session_id: checkin.id,
      event_type: "otp_sent",
      channel: checkin.otpChannel,
      destination_masked: masked,
      provider_name: "local-simulator",
      provider_message_id: messageId,
      provider_delivery_id: deliveryId,
      status: "delivered",
    },
  });

  return {
    code,
    channel: checkin.otpChannel,
    destinationMasked: masked,
    providerMessageId: messageId,
    providerDeliveryId: deliveryId,
  };
}

export async function submitDocumentAnswers(input: {
  token: string;
  documentId: string;
  answers: { questionId: string; value: unknown }[];
}) {
  const checkin = await getCheckinByToken(input.token);
  const document = checkin.documents.find((item) => item.id === input.documentId);
  if (!document?.templateVersion) throw new ApiError(404, "Document not found for check-in");

  await supabaseRequest<void>("document_answers", {
    method: "DELETE",
    query: {
      center_id: `eq.${checkin.centerId}`,
      document_instance_id: `eq.${document.id}`,
    },
  });

  if (input.answers.length > 0) {
    await supabaseRequest("document_answers", {
      method: "POST",
      body: input.answers.map((answer) => ({
        center_id: checkin.centerId,
        document_instance_id: document.id,
        question_id: answer.questionId,
        answer_value: answer.value,
      })),
    });
  }

  const requiresReview = input.answers.some((answer) => {
    const question = document.templateVersion?.questions.find(
      (item) => item.id === answer.questionId,
    );
    return question?.requiresReviewOn.includes(answer.value) ?? false;
  });

  await supabaseRequest<DocumentInstanceRecord[]>("document_instances", {
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${document.id}`,
      center_id: `eq.${checkin.centerId}`,
      select: documentInstanceSelect,
    },
    body: {
      status: requiresReview ? "needs_review" : "in_progress",
      review_reason: requiresReview ? "Respuesta marcada para revisión" : null,
    },
  });

  return getCheckinById(checkin.centerId, checkin.id);
}

export async function signDocument(input: {
  token: string;
  documentId: string;
  otpCode: string;
  signatureName: string;
  signatureDataUrl: string | null;
  ipAddress: string | null;
  userAgent: string | null;
}) {
  const checkin = await getCheckinByToken(input.token);
  const document = checkin.documents.find((item) => item.id === input.documentId);
  if (!document) throw new ApiError(404, "Document not found for check-in");

  const signatures = await supabaseRequest<{
    id: string;
    otp_code_hash: string;
    otp_channel: OtpChannel;
    otp_destination_masked: string;
    provider_message_id: string | null;
    provider_delivery_id: string | null;
    sent_at: string | null;
    delivered_at: string | null;
  }[]>("document_signatures", {
    query: {
      select: "id,otp_code_hash,otp_channel,otp_destination_masked,provider_message_id,provider_delivery_id,sent_at,delivered_at",
      center_id: `eq.${checkin.centerId}`,
      document_instance_id: `eq.${document.id}`,
      order: "created_at.desc",
      limit: 1,
    },
  });
  const signature = signatures[0];
  if (!signature) throw new ApiError(400, "OTP has not been sent");
  if (signature.otp_code_hash !== hashValue(input.otpCode)) {
    throw new ApiError(400, "OTP code is invalid");
  }

  const now = new Date();
  const pdfHash = hashValue(`${document.id}:${now.toISOString()}:${input.signatureName}`);
  const visibleStamp =
    `Firmado mediante proceso de verificación OTP enviado por la aplicación DiveySoft ` +
    `al ${signature.otp_channel === "sms" ? "número de teléfono" : "email"} ` +
    `${signature.otp_destination_masked}, con número de seguimiento de envío ` +
    `${signature.provider_message_id ?? "local"} y entrega ` +
    `${signature.provider_delivery_id ?? "local"}, el día ` +
    `${now.toLocaleDateString("es-ES")} a las ${now.toLocaleTimeString("es-ES")} ` +
    `con timestamp ${now.toISOString()}.`;

  await supabaseRequest("document_signatures", {
    method: "PATCH",
    query: {
      id: `eq.${signature.id}`,
      center_id: `eq.${checkin.centerId}`,
    },
    body: {
      verified_at: now.toISOString(),
      signed_at: now.toISOString(),
      signature_name: input.signatureName,
      signature_data_url: input.signatureDataUrl,
      ip_address: input.ipAddress,
      user_agent: input.userAgent,
      pdf_hash: pdfHash,
      visible_stamp: visibleStamp,
    },
  });

  const expiresAt = document.templateVersion?.validityMonths
    ? addMonthsIso(now, document.templateVersion.validityMonths)
    : null;

  await supabaseRequest<DocumentInstanceRecord[]>("document_instances", {
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${document.id}`,
      center_id: `eq.${checkin.centerId}`,
      select: documentInstanceSelect,
    },
    body: {
      status: document.status === "needs_review" ? "needs_review" : "signed",
      signed_at: now.toISOString(),
      expires_at: expiresAt,
      pdf_url: `/generated/local/${document.id}.pdf`,
      pdf_hash: pdfHash,
    },
  });

  await supabaseRequest("document_delivery_events", {
    method: "POST",
    body: {
      center_id: checkin.centerId,
      document_instance_id: document.id,
      checkin_session_id: checkin.id,
      event_type: "pdf_sent",
      channel: "email",
      destination_masked: checkin.email ? maskDestination(checkin.email, "email") : "",
      provider_name: "local-simulator",
      provider_message_id: `local-pdf-${Date.now()}`,
      status: "sent",
      payload: { pdfHash },
    },
  });

  const refreshed = await getCheckinById(checkin.centerId, checkin.id);
  const pendingRequired = refreshed.documents.some(
    (item) => item.required && !["signed", "needs_review"].includes(item.status),
  );

  if (!pendingRequired) {
    await supabaseRequest("customer_checkin_sessions", {
      method: "PATCH",
      query: {
        id: `eq.${checkin.id}`,
        center_id: `eq.${checkin.centerId}`,
      },
      body: {
        status: "completed",
        completed_at: now.toISOString(),
      },
    });
  }

  return getCheckinById(checkin.centerId, checkin.id);
}

export async function listUsers(centerId: string) {
  const records = await supabaseRequest<UserRecord[]>("users", {
    query: {
      select: userSelect,
      center_id: `eq.${centerId}`,
      order: "first_name.asc,last_name.asc",
    },
  });

  return records.map(mapUser);
}

export async function createUser(input: {
  centerId: string;
  firstName: string;
  lastName: string | null;
  email: string;
  roleId: string;
  avatarUrl: string | null;
  active: boolean;
}) {
  const records = await supabaseRequest<UserRecord[]>("users", {
    method: "POST",
    prefer: "return=representation",
    query: {
      select: userSelect,
    },
    body: {
      center_id: input.centerId,
      first_name: input.firstName,
      last_name: input.lastName,
      email: input.email,
      role_id: input.roleId,
      avatar_url: input.avatarUrl,
      active: input.active,
    },
  });

  return mapUser(records[0]);
}

export async function updateUser(input: {
  id: string;
  centerId: string;
  firstName: string;
  lastName: string | null;
  email: string;
  roleId: string;
  avatarUrl: string | null;
  active: boolean;
}) {
  const records = await supabaseRequest<UserRecord[]>("users", {
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${input.id}`,
      center_id: `eq.${input.centerId}`,
      select: userSelect,
    },
    body: {
      first_name: input.firstName,
      last_name: input.lastName,
      email: input.email,
      role_id: input.roleId,
      avatar_url: input.avatarUrl,
      active: input.active,
    },
  });

  if (!records[0]) {
    throw new ApiError(404, "User not found");
  }

  return mapUser(records[0]);
}

export async function deleteUser(id: string, centerId: string) {
  await supabaseRequest<void>("users", {
    method: "DELETE",
    query: {
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
    },
  });
}

export async function listPositions(centerId: string) {
  const records = await supabaseRequest<PositionRecord[]>("positions", {
    query: {
      select: positionSelect,
      center_id: `eq.${centerId}`,
      order: "sort_order.asc,name.asc",
    },
  });

  return records.map(mapPosition);
}

export async function createPosition(input: {
  centerId: string;
  name: string;
  description: string;
}) {
  const records = await supabaseRequest<PositionRecord[]>("positions", {
    method: "POST",
    prefer: "return=representation",
    query: {
      select: positionSelect,
    },
    body: {
      center_id: input.centerId,
      name: input.name,
      description: input.description,
      assigned_people_count: 0,
    },
  });

  return mapPosition(records[0]);
}

export async function updatePosition(input: {
  id: string;
  centerId: string;
  name: string;
  description: string;
}) {
  const records = await supabaseRequest<PositionRecord[]>("positions", {
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${input.id}`,
      center_id: `eq.${input.centerId}`,
      select: positionSelect,
    },
    body: {
      name: input.name,
      description: input.description,
    },
  });

  if (!records[0]) {
    throw new ApiError(404, "Position not found");
  }

  return mapPosition(records[0]);
}

export async function deletePosition(id: string, centerId: string) {
  await supabaseRequest<void>("positions", {
    method: "DELETE",
    query: {
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
    },
  });
}

async function listStaffPositions(centerId: string, staffIds: string[]) {
  if (staffIds.length === 0) {
    return new Map<string, PositionDto[]>();
  }

  const records = await supabaseRequest<StaffPositionRecord[]>("staff_positions", {
    query: {
      select: `staff_id,position_id,position:positions!staff_positions_position_center_fk(${positionSelect})`,
      center_id: `eq.${centerId}`,
      staff_id: `in.(${staffIds.join(",")})`,
    },
  });

  const positionsByStaff = new Map<string, PositionDto[]>();

  for (const record of records) {
    const current = positionsByStaff.get(record.staff_id) ?? [];
    if (record.position) {
      current.push(mapPosition(record.position));
    }
    positionsByStaff.set(record.staff_id, current);
  }

  for (const positions of positionsByStaff.values()) {
    positions.sort((a, b) => a.name.localeCompare(b.name));
  }

  return positionsByStaff;
}

export async function listStaff(centerId: string) {
  const records = await supabaseRequest<StaffRecord[]>("staff", {
    query: {
      select: staffSelect,
      center_id: `eq.${centerId}`,
      order: "first_name.asc,last_name.asc",
    },
  });

  const positionsByStaff = await listStaffPositions(
    centerId,
    records.map((record) => record.id),
  );

  return records.map((record) => mapStaff(record, positionsByStaff.get(record.id) ?? []));
}

async function getStaffById(centerId: string, id: string) {
  const records = await supabaseRequest<StaffRecord[]>("staff", {
    query: {
      select: staffSelect,
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
      limit: 1,
    },
  });

  if (!records[0]) {
    throw new ApiError(404, "Staff member not found");
  }

  const positionsByStaff = await listStaffPositions(centerId, [records[0].id]);
  return mapStaff(records[0], positionsByStaff.get(records[0].id) ?? []);
}

async function replaceStaffPositions(input: {
  centerId: string;
  staffId: string;
  positionIds: string[];
}) {
  await supabaseRequest<void>("staff_positions", {
    method: "DELETE",
    query: {
      center_id: `eq.${input.centerId}`,
      staff_id: `eq.${input.staffId}`,
    },
  });

  if (input.positionIds.length === 0) {
    return;
  }

  await supabaseRequest<StaffPositionRecord[]>("staff_positions", {
    method: "POST",
    prefer: "return=representation",
    body: input.positionIds.map((positionId) => ({
      center_id: input.centerId,
      staff_id: input.staffId,
      position_id: positionId,
    })),
  });
}

export async function createStaff(input: {
  centerId: string;
  userId: string | null;
  firstName: string;
  lastName: string | null;
  avatarUrl: string | null;
  active: boolean;
  positionIds: string[];
}) {
  const records = await supabaseRequest<StaffRecord[]>("staff", {
    method: "POST",
    prefer: "return=representation",
    query: {
      select: staffSelect,
    },
    body: {
      center_id: input.centerId,
      user_id: input.userId,
      first_name: input.firstName,
      last_name: input.lastName,
      avatar_url: input.avatarUrl,
      active: input.active,
    },
  });

  await replaceStaffPositions({
    centerId: input.centerId,
    staffId: records[0].id,
    positionIds: input.positionIds,
  });

  return getStaffById(input.centerId, records[0].id);
}

export async function updateStaff(input: {
  id: string;
  centerId: string;
  userId: string | null;
  firstName: string;
  lastName: string | null;
  avatarUrl: string | null;
  active: boolean;
  positionIds: string[];
}) {
  const records = await supabaseRequest<StaffRecord[]>("staff", {
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${input.id}`,
      center_id: `eq.${input.centerId}`,
      select: staffSelect,
    },
    body: {
      user_id: input.userId,
      first_name: input.firstName,
      last_name: input.lastName,
      avatar_url: input.avatarUrl,
      active: input.active,
    },
  });

  if (!records[0]) {
    throw new ApiError(404, "Staff member not found");
  }

  await replaceStaffPositions({
    centerId: input.centerId,
    staffId: records[0].id,
    positionIds: input.positionIds,
  });

  return getStaffById(input.centerId, records[0].id);
}

export async function deleteStaff(id: string, centerId: string) {
  await supabaseRequest<void>("staff", {
    method: "DELETE",
    query: {
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
    },
  });
}

function groupByBoat<T extends { boatId: string }>(items: T[]) {
  const grouped = new Map<string, T[]>();

  for (const item of items) {
    const current = grouped.get(item.boatId) ?? [];
    current.push(item);
    grouped.set(item.boatId, current);
  }

  return grouped;
}

async function getCenterLocale(centerId: string) {
  const records = await supabaseRequest<{ locale: string }[]>("centers", {
    query: {
      select: "locale",
      id: `eq.${centerId}`,
      limit: 1,
    },
  });

  return records[0]?.locale ?? "es";
}

async function listDefaultBoatDocumentTemplates(locale: string) {
  const records = await supabaseRequest<DefaultBoatDocumentTemplateRecord[]>(
    "default_boat_document_templates",
    {
      query: {
        select: "template_key,name,alert_enabled,alert_days_before,sort_order",
        locale: `eq.${locale}`,
        active: "eq.true",
        order: "sort_order.asc",
      },
    },
  );

  if (records.length > 0 || locale === "es") return records;

  return listDefaultBoatDocumentTemplates("es");
}

async function listDefaultBoatChecklistItems(locale: string) {
  const records = await supabaseRequest<DefaultBoatChecklistItemRecord[]>(
    "default_boat_checklist_items",
    {
      query: {
        select: "item_key,name,category_key,sort_order",
        locale: `eq.${locale}`,
        active: "eq.true",
        order: "sort_order.asc",
      },
    },
  );

  if (records.length > 0 || locale === "es") return records;

  return listDefaultBoatChecklistItems("es");
}

async function seedBoatDefaults(centerId: string, boatId: string) {
  const locale = await getCenterLocale(centerId);
  const [documentTemplates, checklistItems] = await Promise.all([
    listDefaultBoatDocumentTemplates(locale),
    listDefaultBoatChecklistItems(locale),
  ]);

  if (documentTemplates.length > 0) {
    await supabaseRequest<BoatDocumentRecord[]>("boat_documents", {
      method: "POST",
      prefer: "return=representation",
      body: documentTemplates.map((template) => ({
        center_id: centerId,
        boat_id: boatId,
        document_type_key: template.template_key,
        name: template.name,
        alert_enabled: template.alert_enabled,
        alert_days_before: template.alert_days_before,
        sort_order: template.sort_order,
      })),
    });
  }

  if (checklistItems.length > 0) {
    await supabaseRequest<BoatChecklistItemRecord[]>("boat_checklist_items", {
      method: "POST",
      prefer: "return=representation",
      body: checklistItems.map((item) => ({
        center_id: centerId,
        boat_id: boatId,
        item_key: item.item_key,
        name: item.name,
        category_key: item.category_key,
        status: "unknown",
        sort_order: item.sort_order,
        custom: false,
      })),
    });
  }
}

async function listBoatDocuments(centerId: string, boatIds: string[]) {
  if (boatIds.length === 0) return [];

  const records = await supabaseRequest<BoatDocumentRecord[]>("boat_documents", {
    query: {
      select: boatDocumentSelect,
      center_id: `eq.${centerId}`,
      boat_id: `in.(${boatIds.join(",")})`,
      order: "sort_order.asc,name.asc",
    },
  });

  return records.map(mapBoatDocument);
}

async function listBoatChecklistItems(centerId: string, boatIds: string[]) {
  if (boatIds.length === 0) return [];

  const records = await supabaseRequest<BoatChecklistItemRecord[]>(
    "boat_checklist_items",
    {
      query: {
        select: boatChecklistSelect,
        center_id: `eq.${centerId}`,
        boat_id: `in.(${boatIds.join(",")})`,
        order: "sort_order.asc,name.asc",
      },
    },
  );

  return records.map(mapBoatChecklistItem);
}

async function listBoatMaintenanceRecords(centerId: string, boatIds: string[]) {
  if (boatIds.length === 0) return [];

  const records = await supabaseRequest<BoatMaintenanceRecord[]>(
    "boat_maintenance_records",
    {
      query: {
        select: boatMaintenanceSelect,
        center_id: `eq.${centerId}`,
        boat_id: `in.(${boatIds.join(",")})`,
        order: "performed_at.desc",
      },
    },
  );

  return records.map(mapBoatMaintenance);
}

async function listBoatFuelLogs(centerId: string, boatIds: string[]) {
  if (boatIds.length === 0) return [];

  const records = await supabaseRequest<BoatFuelLogRecord[]>("boat_fuel_logs", {
    query: {
      select: boatFuelLogSelect,
      center_id: `eq.${centerId}`,
      boat_id: `in.(${boatIds.join(",")})`,
      order: "purchased_at.desc",
    },
  });

  return records.map(mapBoatFuelLog);
}

async function listBoatStaffRequirements(centerId: string, boatIds: string[]) {
  if (boatIds.length === 0) return [];

  const records = await supabaseRequest<BoatStaffRequirementRecord[]>(
    "boat_staff_requirements",
    {
      query: {
        select: `center_id,boat_id,position_id,required_count,position:positions!boat_staff_requirements_position_center_fk(${positionSelect})`,
        center_id: `eq.${centerId}`,
        boat_id: `in.(${boatIds.join(",")})`,
      },
    },
  );

  return records.map(mapBoatStaffRequirement);
}

async function listBoatEngineHourReadings(centerId: string, boatIds: string[]) {
  if (boatIds.length === 0) return [];

  const records = await supabaseRequest<BoatEngineHourReadingRecord[]>(
    "boat_engine_hour_readings",
    {
      query: {
        select: boatEngineHourReadingSelect,
        center_id: `eq.${centerId}`,
        boat_id: `in.(${boatIds.join(",")})`,
        order: "read_at.desc,created_at.desc",
      },
    },
  );

  return records.map(mapBoatEngineHourReading);
}

async function listBoatStaffAssignments(centerId: string, boatIds: string[]) {
  if (boatIds.length === 0) return [];

  const records = await supabaseRequest<BoatStaffAssignmentRecord[]>(
    "boat_staff_assignments",
    {
      query: {
        select: boatStaffAssignmentSelect,
        center_id: `eq.${centerId}`,
        boat_id: `in.(${boatIds.join(",")})`,
        order: "primary_skipper.desc,created_at.asc",
      },
    },
  );

  return records.map(mapBoatStaffAssignment);
}

async function getBoatRelations(centerId: string, boatIds: string[]) {
  const [
    documents,
    checklistItems,
    maintenanceRecords,
    fuelLogs,
    staffRequirements,
    engineHourReadings,
    staffAssignments,
  ] = await Promise.all([
    listBoatDocuments(centerId, boatIds),
    listBoatChecklistItems(centerId, boatIds),
    listBoatMaintenanceRecords(centerId, boatIds),
    listBoatFuelLogs(centerId, boatIds),
    listBoatStaffRequirements(centerId, boatIds),
    listBoatEngineHourReadings(centerId, boatIds),
    listBoatStaffAssignments(centerId, boatIds),
  ]);

  return {
    documents: groupByBoat(documents),
    checklistItems: groupByBoat(checklistItems),
    maintenanceRecords: groupByBoat(maintenanceRecords),
    fuelLogs: groupByBoat(fuelLogs),
    staffRequirements: groupByBoat(staffRequirements),
    engineHourReadings: groupByBoat(engineHourReadings),
    staffAssignments: groupByBoat(staffAssignments),
  };
}

export async function listBoats(centerId: string) {
  const records = await supabaseRequest<BoatRecord[]>("boats", {
    query: {
      select: boatSelect,
      center_id: `eq.${centerId}`,
      order: "sort_order.asc,name.asc",
    },
  });

  const relations = await getBoatRelations(
    centerId,
    records.map((record) => record.id),
  );

  return records.map((record) =>
    mapBoat(record, {
      documents: relations.documents.get(record.id),
      checklistItems: relations.checklistItems.get(record.id),
      maintenanceRecords: relations.maintenanceRecords.get(record.id),
      fuelLogs: relations.fuelLogs.get(record.id),
      staffRequirements: relations.staffRequirements.get(record.id),
      engineHourReadings: relations.engineHourReadings.get(record.id),
      staffAssignments: relations.staffAssignments.get(record.id),
    }),
  );
}

export async function getBoat(id: string, centerId: string) {
  const records = await supabaseRequest<BoatRecord[]>("boats", {
    query: {
      select: boatSelect,
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
      limit: 1,
    },
  });

  if (!records[0]) {
    throw new ApiError(404, "Boat not found");
  }

  const relations = await getBoatRelations(centerId, [records[0].id]);

  return mapBoat(records[0], {
    documents: relations.documents.get(records[0].id),
    checklistItems: relations.checklistItems.get(records[0].id),
    maintenanceRecords: relations.maintenanceRecords.get(records[0].id),
    fuelLogs: relations.fuelLogs.get(records[0].id),
    staffRequirements: relations.staffRequirements.get(records[0].id),
    engineHourReadings: relations.engineHourReadings.get(records[0].id),
    staffAssignments: relations.staffAssignments.get(records[0].id),
  });
}

export async function createBoat(input: {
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
  capacityBasis: BoatCapacityBasis;
  authorizedPeopleTotal: number | null;
  authorizedPassengers: number | null;
  requiredCrewCount: number;
  notes: string;
}) {
  const records = await supabaseRequest<BoatRecord[]>("boats", {
    method: "POST",
    prefer: "return=representation",
    query: {
      select: boatSelect,
    },
    body: {
      center_id: input.centerId,
      name: input.name,
      photo_url: input.photoUrl,
      registration_number: input.registrationNumber,
      registration_list: input.registrationList,
      status: input.status,
      home_port: input.homePort,
      mooring_location: input.mooringLocation,
      length_m: input.lengthM,
      beam_m: input.beamM,
      engine_count: input.engineCount,
      engine_power_hp: input.enginePowerHp,
      fuel_tank_liters: input.fuelTankLiters,
      capacity_basis: input.capacityBasis,
      authorized_people_total: input.authorizedPeopleTotal,
      authorized_passengers: input.authorizedPassengers,
      required_crew_count: input.requiredCrewCount,
      notes: input.notes,
    },
  });

  await seedBoatDefaults(input.centerId, records[0].id);

  return getBoat(records[0].id, input.centerId);
}

export async function updateBoat(input: {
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
  capacityBasis: BoatCapacityBasis;
  authorizedPeopleTotal: number | null;
  authorizedPassengers: number | null;
  requiredCrewCount: number;
  notes: string;
}) {
  const records = await supabaseRequest<BoatRecord[]>("boats", {
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${input.id}`,
      center_id: `eq.${input.centerId}`,
      select: boatSelect,
    },
    body: {
      name: input.name,
      photo_url: input.photoUrl,
      registration_number: input.registrationNumber,
      registration_list: input.registrationList,
      status: input.status,
      home_port: input.homePort,
      mooring_location: input.mooringLocation,
      length_m: input.lengthM,
      beam_m: input.beamM,
      engine_count: input.engineCount,
      engine_power_hp: input.enginePowerHp,
      fuel_tank_liters: input.fuelTankLiters,
      capacity_basis: input.capacityBasis,
      authorized_people_total: input.authorizedPeopleTotal,
      authorized_passengers: input.authorizedPassengers,
      required_crew_count: input.requiredCrewCount,
      notes: input.notes,
    },
  });

  if (!records[0]) {
    throw new ApiError(404, "Boat not found");
  }

  return getBoat(records[0].id, input.centerId);
}

export async function deleteBoat(id: string, centerId: string) {
  await supabaseRequest<void>("boats", {
    method: "DELETE",
    query: {
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
    },
  });
}

export async function listBoatRelation(
  centerId: string,
  boatId: string,
  relation: "documents" | "maintenance" | "checklist" | "fuel-logs" | "engine-hours" | "skippers",
) {
  if (relation === "documents") {
    return { documents: await listBoatDocuments(centerId, [boatId]) };
  }

  if (relation === "maintenance") {
    return { maintenanceRecords: await listBoatMaintenanceRecords(centerId, [boatId]) };
  }

  if (relation === "checklist") {
    return { checklistItems: await listBoatChecklistItems(centerId, [boatId]) };
  }

  if (relation === "engine-hours") {
    return { engineHourReadings: await listBoatEngineHourReadings(centerId, [boatId]) };
  }

  if (relation === "skippers") {
    return { staffAssignments: await listBoatStaffAssignments(centerId, [boatId]) };
  }

  return { fuelLogs: await listBoatFuelLogs(centerId, [boatId]) };
}

export async function createBoatChecklistItem(input: {
  centerId: string;
  boatId: string;
  name: string;
  categoryKey: string;
  status: BoatChecklistStatus;
  notes: string;
}) {
  const records = await supabaseRequest<BoatChecklistItemRecord[]>(
    "boat_checklist_items",
    {
      method: "POST",
      prefer: "return=representation",
      query: { select: boatChecklistSelect },
      body: {
        center_id: input.centerId,
        boat_id: input.boatId,
        item_key: null,
        name: input.name,
        category_key: input.categoryKey,
        status: input.status,
        notes: input.notes,
        custom: true,
      },
    },
  );

  return mapBoatChecklistItem(records[0]);
}

export async function updateBoatChecklistItem(input: {
  id: string;
  centerId: string;
  boatId: string;
  name: string;
  categoryKey: string;
  status: BoatChecklistStatus;
  notes: string;
}) {
  const records = await supabaseRequest<BoatChecklistItemRecord[]>(
    "boat_checklist_items",
    {
      method: "PATCH",
      prefer: "return=representation",
      query: {
        id: `eq.${input.id}`,
        center_id: `eq.${input.centerId}`,
        boat_id: `eq.${input.boatId}`,
        select: boatChecklistSelect,
      },
      body: {
        name: input.name,
        category_key: input.categoryKey,
        status: input.status,
        notes: input.notes,
      },
    },
  );

  if (!records[0]) {
    throw new ApiError(404, "Checklist item not found");
  }

  return mapBoatChecklistItem(records[0]);
}

export async function deleteBoatChecklistItem(id: string, centerId: string, boatId: string) {
  await supabaseRequest<void>("boat_checklist_items", {
    method: "DELETE",
    query: {
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
      boat_id: `eq.${boatId}`,
    },
  });
}

export async function createBoatDocument(input: {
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
}) {
  const records = await supabaseRequest<BoatDocumentRecord[]>("boat_documents", {
    method: "POST",
    prefer: "return=representation",
    query: { select: boatDocumentSelect },
    body: {
      center_id: input.centerId,
      boat_id: input.boatId,
      document_type_key: input.documentTypeKey,
      name: input.name,
      file_url: input.fileUrl,
      issue_date: input.issueDate,
      expires_at: input.expiresAt,
      alert_enabled: input.alertEnabled,
      alert_days_before: input.alertDaysBefore,
      notes: input.notes,
    },
  });

  return mapBoatDocument(records[0]);
}

export async function updateBoatDocument(input: {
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
}) {
  const records = await supabaseRequest<BoatDocumentRecord[]>("boat_documents", {
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${input.id}`,
      center_id: `eq.${input.centerId}`,
      boat_id: `eq.${input.boatId}`,
      select: boatDocumentSelect,
    },
    body: {
      document_type_key: input.documentTypeKey,
      name: input.name,
      file_url: input.fileUrl,
      issue_date: input.issueDate,
      expires_at: input.expiresAt,
      alert_enabled: input.alertEnabled,
      alert_days_before: input.alertDaysBefore,
      notes: input.notes,
    },
  });

  if (!records[0]) {
    throw new ApiError(404, "Boat document not found");
  }

  return mapBoatDocument(records[0]);
}

export async function deleteBoatDocument(id: string, centerId: string, boatId: string) {
  await supabaseRequest<void>("boat_documents", {
    method: "DELETE",
    query: {
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
      boat_id: `eq.${boatId}`,
    },
  });
}

export async function createBoatMaintenanceRecord(input: {
  centerId: string;
  boatId: string;
  title: string;
  performedAt: string;
  provider: string;
  costAmount: number | null;
  nextDueAt: string | null;
  notes: string;
}) {
  const records = await supabaseRequest<BoatMaintenanceRecord[]>(
    "boat_maintenance_records",
    {
      method: "POST",
      prefer: "return=representation",
      query: { select: boatMaintenanceSelect },
      body: {
        center_id: input.centerId,
        boat_id: input.boatId,
        title: input.title,
        maintenance_type_key: "general",
        performed_at: input.performedAt,
        provider: input.provider,
        cost_amount: input.costAmount,
        next_due_at: input.nextDueAt,
        notes: input.notes,
      },
    },
  );

  return mapBoatMaintenance(records[0]);
}

export async function updateBoatMaintenanceRecord(input: {
  id: string;
  centerId: string;
  boatId: string;
  title: string;
  performedAt: string;
  provider: string;
  costAmount: number | null;
  nextDueAt: string | null;
  notes: string;
}) {
  const records = await supabaseRequest<BoatMaintenanceRecord[]>(
    "boat_maintenance_records",
    {
      method: "PATCH",
      prefer: "return=representation",
      query: {
        id: `eq.${input.id}`,
        center_id: `eq.${input.centerId}`,
        boat_id: `eq.${input.boatId}`,
        select: boatMaintenanceSelect,
      },
      body: {
        title: input.title,
        performed_at: input.performedAt,
        provider: input.provider,
        cost_amount: input.costAmount,
        next_due_at: input.nextDueAt,
        notes: input.notes,
      },
    },
  );

  if (!records[0]) {
    throw new ApiError(404, "Boat maintenance record not found");
  }

  return mapBoatMaintenance(records[0]);
}

export async function deleteBoatMaintenanceRecord(id: string, centerId: string, boatId: string) {
  await supabaseRequest<void>("boat_maintenance_records", {
    method: "DELETE",
    query: {
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
      boat_id: `eq.${boatId}`,
    },
  });
}

export async function createBoatFuelLog(input: {
  centerId: string;
  boatId: string;
  purchasedAt: string;
  totalAmount: number;
}) {
  const records = await supabaseRequest<BoatFuelLogRecord[]>("boat_fuel_logs", {
    method: "POST",
    prefer: "return=representation",
    query: { select: boatFuelLogSelect },
    body: {
      center_id: input.centerId,
      boat_id: input.boatId,
      purchased_at: input.purchasedAt,
      liters: 0,
      total_amount: input.totalAmount,
    },
  });

  return mapBoatFuelLog(records[0]);
}

export async function updateBoatFuelLog(input: {
  id: string;
  centerId: string;
  boatId: string;
  purchasedAt: string;
  totalAmount: number;
}) {
  const records = await supabaseRequest<BoatFuelLogRecord[]>("boat_fuel_logs", {
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${input.id}`,
      center_id: `eq.${input.centerId}`,
      boat_id: `eq.${input.boatId}`,
      select: boatFuelLogSelect,
    },
    body: {
      purchased_at: input.purchasedAt,
      total_amount: input.totalAmount,
    },
  });

  if (!records[0]) {
    throw new ApiError(404, "Boat fuel log not found");
  }

  return mapBoatFuelLog(records[0]);
}

export async function deleteBoatFuelLog(id: string, centerId: string, boatId: string) {
  await supabaseRequest<void>("boat_fuel_logs", {
    method: "DELETE",
    query: {
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
      boat_id: `eq.${boatId}`,
    },
  });
}

export async function createBoatEngineHourReading(input: {
  centerId: string;
  boatId: string;
  readAt: string;
  hours: number;
  notes: string;
}) {
  const records = await supabaseRequest<BoatEngineHourReadingRecord[]>(
    "boat_engine_hour_readings",
    {
      method: "POST",
      prefer: "return=representation",
      query: { select: boatEngineHourReadingSelect },
      body: {
        center_id: input.centerId,
        boat_id: input.boatId,
        read_at: input.readAt,
        hours: input.hours,
        notes: input.notes,
      },
    },
  );

  return mapBoatEngineHourReading(records[0]);
}

export async function updateBoatEngineHourReading(input: {
  id: string;
  centerId: string;
  boatId: string;
  readAt: string;
  hours: number;
  notes: string;
}) {
  const records = await supabaseRequest<BoatEngineHourReadingRecord[]>(
    "boat_engine_hour_readings",
    {
      method: "PATCH",
      prefer: "return=representation",
      query: {
        id: `eq.${input.id}`,
        center_id: `eq.${input.centerId}`,
        boat_id: `eq.${input.boatId}`,
        select: boatEngineHourReadingSelect,
      },
      body: {
        read_at: input.readAt,
        hours: input.hours,
        notes: input.notes,
      },
    },
  );

  if (!records[0]) {
    throw new ApiError(404, "Engine hour reading not found");
  }

  return mapBoatEngineHourReading(records[0]);
}

export async function deleteBoatEngineHourReading(id: string, centerId: string, boatId: string) {
  await supabaseRequest<void>("boat_engine_hour_readings", {
    method: "DELETE",
    query: {
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
      boat_id: `eq.${boatId}`,
    },
  });
}

async function clearPrimarySkipper(centerId: string, boatId: string, exceptId?: string) {
  await supabaseRequest<void>("boat_staff_assignments", {
    method: "PATCH",
    query: {
      center_id: `eq.${centerId}`,
      boat_id: `eq.${boatId}`,
      ...(exceptId ? { id: `neq.${exceptId}` } : {}),
    },
    body: {
      primary_skipper: false,
    },
  });
}

export async function createBoatStaffAssignment(input: {
  centerId: string;
  boatId: string;
  staffId: string;
  primarySkipper: boolean;
  notes: string;
}) {
  if (input.primarySkipper) {
    await clearPrimarySkipper(input.centerId, input.boatId);
  }

  const records = await supabaseRequest<BoatStaffAssignmentRecord[]>(
    "boat_staff_assignments",
    {
      method: "POST",
      prefer: "return=representation",
      query: { select: boatStaffAssignmentSelect },
      body: {
        center_id: input.centerId,
        boat_id: input.boatId,
        staff_id: input.staffId,
        primary_skipper: input.primarySkipper,
        notes: input.notes,
      },
    },
  );

  return mapBoatStaffAssignment(records[0]);
}

export async function updateBoatStaffAssignment(input: {
  id: string;
  centerId: string;
  boatId: string;
  staffId: string;
  primarySkipper: boolean;
  notes: string;
}) {
  if (input.primarySkipper) {
    await clearPrimarySkipper(input.centerId, input.boatId, input.id);
  }

  const records = await supabaseRequest<BoatStaffAssignmentRecord[]>(
    "boat_staff_assignments",
    {
      method: "PATCH",
      prefer: "return=representation",
      query: {
        id: `eq.${input.id}`,
        center_id: `eq.${input.centerId}`,
        boat_id: `eq.${input.boatId}`,
        select: boatStaffAssignmentSelect,
      },
      body: {
        staff_id: input.staffId,
        primary_skipper: input.primarySkipper,
        notes: input.notes,
      },
    },
  );

  if (!records[0]) {
    throw new ApiError(404, "Boat staff assignment not found");
  }

  return mapBoatStaffAssignment(records[0]);
}

export async function deleteBoatStaffAssignment(id: string, centerId: string, boatId: string) {
  await supabaseRequest<void>("boat_staff_assignments", {
    method: "DELETE",
    query: {
      id: `eq.${id}`,
      center_id: `eq.${centerId}`,
      boat_id: `eq.${boatId}`,
    },
  });
}
