import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { assertEnv, env } from "./env.js";
import {
  ApiError,
  createBoat,
  createBoatChecklistItem,
  createBoatDocument,
  createBoatEngineHourReading,
  createBoatFuelLog,
  createBoatMaintenanceRecord,
  createBoatStaffAssignment,
  createCustomer,
  createCustomerCheckin,
  createDivePass,
  createDivePassAddon,
  createDivePassPrice,
  createPosition,
  createRole,
  createStaff,
  copyStoreParentFields,
  createStoreCategory,
  createStoreCategoryField,
  createStoreCategoryFieldOption,
  createStoreProduct,
  createStoreProductFile,
  createStoreProductMedia,
  createStoreStockMovement,
  createUser,
  deleteBoat,
  deleteBoatChecklistItem,
  deleteBoatDocument,
  deleteBoatEngineHourReading,
  deleteBoatFuelLog,
  deleteBoatMaintenanceRecord,
  deleteBoatStaffAssignment,
  deleteCustomer,
  deleteDivePass,
  deleteDivePassAddon,
  deleteDivePassPrice,
  deletePosition,
  deleteRole,
  deleteStaff,
  deleteStoreCategory,
  deleteStoreCategoryField,
  deleteStoreCategoryFieldOption,
  deleteStoreProduct,
  deleteStoreProductFile,
  deleteStoreProductMedia,
  deleteUser,
  duplicateStoreProduct,
  executeStoreImport,
  getBoat,
  getCheckinByToken,
  getCustomer,
  getDivePass,
  getStoreCategory,
  getStoreProduct,
  identifyCheckin,
  listBoatRelation,
  listBoats,
  listCustomers,
  listDocumentTemplates,
  listDivePasses,
  listDivePassRelation,
  listExperienceTypes,
  listPositions,
  listRoleColors,
  listRoles,
  listStaff,
  listStoreCategories,
  listStoreProducts,
  listUsers,
  previewStoreImport,
  sendDocumentOtp,
  signDocument,
  submitDocumentAnswers,
  updateCustomer,
  updateDivePass,
  updateDivePassAddon,
  updateDivePassPrice,
  updatePosition,
  updateRole,
  updateStaff,
  updateStoreCategory,
  updateStoreCategoryField,
  updateStoreCategoryFieldOption,
  updateStoreProduct,
  updateStoreProductFile,
  updateStoreProductMedia,
  updateUser,
  updateBoat,
  updateBoatChecklistItem,
  updateBoatDocument,
  updateBoatEngineHourReading,
  updateBoatFuelLog,
  updateBoatMaintenanceRecord,
  updateBoatStaffAssignment,
  type BoatChecklistStatus,
  type BoatCapacityBasis,
  type BoatStatus,
  type CustomerStatus,
  type OtpChannel,
  type StoreFieldType,
  type StoreMediaType,
  type StoreProductStatus,
  type StoreProductType,
  type StoreStockMovementType,
} from "./supabase-rest.js";

type JsonObject = Record<string, unknown>;

const corsHeaders = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,PUT,DELETE,OPTIONS",
  "access-control-allow-headers": "content-type",
};

function sendJson(response: ServerResponse, status: number, payload: unknown) {
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    ...corsHeaders,
  });
  response.end(JSON.stringify(payload));
}

function sendNoContent(response: ServerResponse) {
  response.writeHead(204, corsHeaders);
  response.end();
}

async function readJson(request: IncomingMessage) {
  const chunks: Buffer[] = [];

  for await (const chunk of request) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  if (chunks.length === 0) {
    return {};
  }

  return JSON.parse(Buffer.concat(chunks).toString("utf8")) as JsonObject;
}

function getCenterId(url: URL, body?: JsonObject) {
  const centerId = String(
    url.searchParams.get("centerId") ?? body?.centerId ?? env.defaultCenterId,
  ).trim();

  if (!centerId) {
    throw new ApiError(400, "centerId is required");
  }

  return centerId;
}

function getRoleInput(body: JsonObject) {
  const name = String(body.name ?? "").trim();
  const colorId = String(body.colorId ?? "").trim();

  if (!name) {
    throw new ApiError(400, "Role name is required");
  }

  if (name.length > 80) {
    throw new ApiError(400, "Role name cannot exceed 80 characters");
  }

  if (!colorId) {
    throw new ApiError(400, "Role color is required");
  }

  return { name, colorId };
}

function getDivePassCreateInput(body: JsonObject) {
  const name = String(body.name ?? "").trim();

  if (!name) {
    throw new ApiError(400, "Dive pass name is required");
  }

  if (name.length > 120) {
    throw new ApiError(400, "Dive pass name cannot exceed 120 characters");
  }

  return { name };
}

function getDivePassInput(body: JsonObject) {
  const name = String(body.name ?? "").trim();
  const colorId = String(body.colorId ?? "").trim();

  if (!name) {
    throw new ApiError(400, "Dive pass name is required");
  }

  if (name.length > 120) {
    throw new ApiError(400, "Dive pass name cannot exceed 120 characters");
  }

  if (!colorId) {
    throw new ApiError(400, "Dive pass color is required");
  }

  return { name, colorId };
}

function getOptionalString(value: unknown) {
  const stringValue = String(value ?? "").trim();
  return stringValue || null;
}

function getUserInput(body: JsonObject) {
  const firstName = String(body.firstName ?? "").trim();
  const lastName = getOptionalString(body.lastName);
  const email = String(body.email ?? "").trim().toLowerCase();
  const roleId = String(body.roleId ?? "").trim();
  const avatarUrl = getOptionalString(body.avatarUrl);
  const active = typeof body.active === "boolean" ? body.active : true;

  if (!firstName) {
    throw new ApiError(400, "User first name is required");
  }

  if (firstName.length > 80) {
    throw new ApiError(400, "User first name cannot exceed 80 characters");
  }

  if (lastName && lastName.length > 120) {
    throw new ApiError(400, "User last name cannot exceed 120 characters");
  }

  if (!email) {
    throw new ApiError(400, "User email is required");
  }

  if (email.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, "User email is invalid");
  }

  if (!roleId) {
    throw new ApiError(400, "User role is required");
  }

  if (avatarUrl && avatarUrl.length > 500) {
    throw new ApiError(400, "User avatar URL cannot exceed 500 characters");
  }

  return { firstName, lastName, email, roleId, avatarUrl, active };
}

function getPositionInput(body: JsonObject) {
  const name = String(body.name ?? "").trim();
  const description = String(body.description ?? "").trim();

  if (!name) {
    throw new ApiError(400, "Position name is required");
  }

  if (name.length > 80) {
    throw new ApiError(400, "Position name cannot exceed 80 characters");
  }

  if (description.length > 500) {
    throw new ApiError(400, "Position description cannot exceed 500 characters");
  }

  return { name, description };
}

function getStringArray(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item ?? "").trim()).filter(Boolean);
}

function getOptionalNumber(value: unknown) {
  if (value === null || value === undefined || value === "") return null;
  const numberValue = Number(value);
  if (!Number.isFinite(numberValue)) return null;
  return numberValue;
}

function getOptionalInteger(value: unknown) {
  const numberValue = getOptionalNumber(value);
  if (numberValue === null) return null;
  return Math.trunc(numberValue);
}

function getDivePassPriceInput(body: JsonObject) {
  const startDate = String(body.startDate ?? "").trim();
  const priceAmount = getOptionalNumber(body.priceAmount);

  if (!startDate) {
    throw new ApiError(400, "Dive pass price start date is required");
  }

  if (priceAmount === null || priceAmount < 0) {
    throw new ApiError(400, "Dive pass price amount is required");
  }

  return { startDate, priceAmount };
}

function getDivePassAddonInput(body: JsonObject) {
  const name = String(body.name ?? "").trim();
  const priceAmount = getOptionalNumber(body.priceAmount) ?? 0;

  if (!name) {
    throw new ApiError(400, "Dive pass addon name is required");
  }

  if (name.length > 120) {
    throw new ApiError(400, "Dive pass addon name cannot exceed 120 characters");
  }

  if (priceAmount < 0) {
    throw new ApiError(400, "Dive pass addon price cannot be negative");
  }

  return { name, priceAmount };
}

function getStaffInput(body: JsonObject) {
  const userId = getOptionalString(body.userId);
  const firstName = String(body.firstName ?? "").trim();
  const lastName = getOptionalString(body.lastName);
  const avatarUrl = getOptionalString(body.avatarUrl);
  const active = typeof body.active === "boolean" ? body.active : true;
  const positionIds = Array.from(new Set(getStringArray(body.positionIds)));

  if (!firstName) {
    throw new ApiError(400, "Staff first name is required");
  }

  if (firstName.length > 80) {
    throw new ApiError(400, "Staff first name cannot exceed 80 characters");
  }

  if (lastName && lastName.length > 120) {
    throw new ApiError(400, "Staff last name cannot exceed 120 characters");
  }

  if (avatarUrl && avatarUrl.length > 500) {
    throw new ApiError(400, "Staff avatar URL cannot exceed 500 characters");
  }

  return { userId, firstName, lastName, avatarUrl, active, positionIds };
}

function getBoatInput(body: JsonObject) {
  const name = String(body.name ?? "").trim();
  const photoUrl = getOptionalString(body.photoUrl);
  const registrationNumber = String(body.registrationNumber ?? "").trim();
  const registrationList = String(body.registrationList ?? "sixth").trim() || "sixth";
  const status = String(body.status ?? "operational").trim() as BoatStatus;
  const homePort = String(body.homePort ?? "").trim();
  const mooringLocation = String(body.mooringLocation ?? "").trim();
  const lengthM = getOptionalNumber(body.lengthM);
  const beamM = getOptionalNumber(body.beamM);
  const engineCount = getOptionalInteger(body.engineCount) ?? 1;
  const enginePowerHp = getOptionalInteger(body.enginePowerHp);
  const fuelTankLiters = getOptionalInteger(body.fuelTankLiters);
  const capacityBasis = String(body.capacityBasis ?? "people_total").trim() as BoatCapacityBasis;
  const authorizedPeopleTotal = getOptionalInteger(body.authorizedPeopleTotal);
  const authorizedPassengers = getOptionalInteger(body.authorizedPassengers);
  const requiredCrewCount = getOptionalInteger(body.requiredCrewCount) ?? 1;
  const notes = String(body.notes ?? "").trim();

  if (!name) {
    throw new ApiError(400, "Boat name is required");
  }

  if (name.length > 100) {
    throw new ApiError(400, "Boat name cannot exceed 100 characters");
  }

  if (photoUrl && photoUrl.length > 500) {
    throw new ApiError(400, "Boat photo URL cannot exceed 500 characters");
  }

  if (registrationNumber.length > 80) {
    throw new ApiError(400, "Boat registration number cannot exceed 80 characters");
  }

  if (!["operational", "maintenance", "inactive"].includes(status)) {
    throw new ApiError(400, "Boat status is invalid");
  }

  if (!["people_total", "passengers_only"].includes(capacityBasis)) {
    throw new ApiError(400, "Boat capacity basis is invalid");
  }

  if (engineCount < 0 || requiredCrewCount < 0) {
    throw new ApiError(400, "Boat numeric values cannot be negative");
  }

  return {
    name,
    photoUrl,
    registrationNumber,
    registrationList,
    status,
    homePort,
    mooringLocation,
    lengthM,
    beamM,
    engineCount,
    enginePowerHp,
    fuelTankLiters,
    capacityBasis,
    authorizedPeopleTotal,
    authorizedPassengers,
    requiredCrewCount,
    notes,
  };
}

function getBoatChecklistInput(body: JsonObject) {
  const name = String(body.name ?? "").trim();
  const categoryKey = String(body.categoryKey ?? "custom").trim() || "custom";
  const status = String(body.status ?? "unknown").trim() as BoatChecklistStatus;
  const notes = String(body.notes ?? "").trim();

  if (!name) throw new ApiError(400, "Checklist item name is required");
  if (name.length > 100) throw new ApiError(400, "Checklist item name cannot exceed 100 characters");
  if (!["ok", "review", "critical", "unknown"].includes(status)) {
    throw new ApiError(400, "Checklist item status is invalid");
  }

  return { name, categoryKey, status, notes };
}

function getBoatEngineHourInput(body: JsonObject) {
  const readAt = String(body.readAt ?? "").trim();
  const hours = getOptionalNumber(body.hours);
  const notes = String(body.notes ?? "").trim();

  if (!readAt) throw new ApiError(400, "Engine hour reading date is required");
  if (hours === null || hours < 0) {
    throw new ApiError(400, "Engine hour reading hours are required");
  }

  return { readAt, hours, notes };
}

function getBoatStaffAssignmentInput(body: JsonObject) {
  const staffId = String(body.staffId ?? "").trim();
  const primarySkipper = typeof body.primarySkipper === "boolean" ? body.primarySkipper : false;
  const notes = String(body.notes ?? "").trim();

  if (!staffId) throw new ApiError(400, "Staff member is required");

  return { staffId, primarySkipper, notes };
}

function getBoatDocumentInput(body: JsonObject) {
  const documentTypeKey = String(body.documentTypeKey ?? "custom").trim() || "custom";
  const name = String(body.name ?? "").trim();
  const fileUrl = getOptionalString(body.fileUrl);
  const issueDate = getOptionalString(body.issueDate);
  const expiresAt = getOptionalString(body.expiresAt);
  const alertEnabled = typeof body.alertEnabled === "boolean" ? body.alertEnabled : true;
  const alertDaysBefore = getOptionalInteger(body.alertDaysBefore) ?? 30;
  const notes = String(body.notes ?? "").trim();

  if (!name) throw new ApiError(400, "Document name is required");
  if (name.length > 120) throw new ApiError(400, "Document name cannot exceed 120 characters");
  if (alertDaysBefore < 0) throw new ApiError(400, "Document alert days cannot be negative");

  return { documentTypeKey, name, fileUrl, issueDate, expiresAt, alertEnabled, alertDaysBefore, notes };
}

function getBoatMaintenanceInput(body: JsonObject) {
  const title = String(body.title ?? "").trim();
  const performedAt = String(body.performedAt ?? "").trim();
  const provider = String(body.provider ?? "").trim();
  const costAmount = getOptionalNumber(body.costAmount);
  const nextDueAt = getOptionalString(body.nextDueAt);
  const notes = String(body.notes ?? "").trim();

  if (!title) throw new ApiError(400, "Maintenance title is required");
  if (!performedAt) throw new ApiError(400, "Maintenance date is required");
  if (costAmount !== null && costAmount < 0) {
    throw new ApiError(400, "Maintenance cost cannot be negative");
  }

  return { title, performedAt, provider, costAmount, nextDueAt, notes };
}

function getBoatFuelLogInput(body: JsonObject) {
  const purchasedAt = String(body.purchasedAt ?? "").trim();
  const totalAmount = getOptionalNumber(body.totalAmount);

  if (!purchasedAt) throw new ApiError(400, "Fuel date is required");
  if (totalAmount === null || totalAmount < 0) {
    throw new ApiError(400, "Fuel amount is required");
  }

  return { purchasedAt, totalAmount };
}

function getCustomerCreateInput(body: JsonObject) {
  const firstName = String(body.firstName ?? "").trim();
  const lastName = getOptionalString(body.lastName);
  const documentType = String(body.documentType ?? "dni").trim() || "dni";
  const documentNumber = getOptionalString(body.documentNumber);
  const phone = getOptionalString(body.phone);
  const email = getOptionalString(body.email);
  const avatarUrl = getOptionalString(body.avatarUrl);

  if (!firstName) throw new ApiError(400, "Customer first name is required");
  if (firstName.length > 100) {
    throw new ApiError(400, "Customer first name cannot exceed 100 characters");
  }
  if (lastName && lastName.length > 160) {
    throw new ApiError(400, "Customer last name cannot exceed 160 characters");
  }
  if (email && (email.length > 180 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    throw new ApiError(400, "Customer email is invalid");
  }

  return { firstName, lastName, documentType, documentNumber, phone, email, avatarUrl };
}

function getCustomerInput(body: JsonObject) {
  const createInput = getCustomerCreateInput(body);
  const status = String(body.status ?? "active").trim() as CustomerStatus;
  const preferredLocale = String(body.preferredLocale ?? "es").trim() || "es";

  if (!["active", "archived", "review_required"].includes(status)) {
    throw new ApiError(400, "Customer status is invalid");
  }

  return {
    ...createInput,
    birthDate: getOptionalString(body.birthDate),
    nationality: getOptionalString(body.nationality),
    preferredLocale,
    address: getOptionalString(body.address),
    city: getOptionalString(body.city),
    province: getOptionalString(body.province),
    country: getOptionalString(body.country),
    postalCode: getOptionalString(body.postalCode),
    certificationAgency: getOptionalString(body.certificationAgency),
    certificationLevel: getOptionalString(body.certificationLevel),
    loggedDives: getOptionalInteger(body.loggedDives),
    lastDiveAt: getOptionalString(body.lastDiveAt),
    insuranceProvider: getOptionalString(body.insuranceProvider),
    insuranceNumber: getOptionalString(body.insuranceNumber),
    wetsuitSize: getOptionalString(body.wetsuitSize),
    bcdSize: getOptionalString(body.bcdSize),
    bootSize: getOptionalString(body.bootSize),
    finSize: getOptionalString(body.finSize),
    usualWeightKg: getOptionalNumber(body.usualWeightKg),
    emergencyContactName: getOptionalString(body.emergencyContactName),
    emergencyContactPhone: getOptionalString(body.emergencyContactPhone),
    marketingConsent: typeof body.marketingConsent === "boolean" ? body.marketingConsent : false,
    status,
    notes: String(body.notes ?? "").trim(),
  };
}

function getCheckinCreateInput(body: JsonObject) {
  return {
    experienceTypeId: getOptionalString(body.experienceTypeId),
  };
}

function getOtpChannel(value: unknown) {
  const channel = String(value ?? "sms").trim() as OtpChannel;
  if (!["sms", "email"].includes(channel)) throw new ApiError(400, "OTP channel is invalid");
  return channel;
}

function getCheckinIdentifyInput(body: JsonObject) {
  const documentNumber = String(body.documentNumber ?? "").trim();
  const firstName = String(body.firstName ?? "").trim();
  const email = getOptionalString(body.email);
  const phone = getOptionalString(body.phone);

  if (!documentNumber) throw new ApiError(400, "Document number is required");
  if (!firstName) throw new ApiError(400, "Customer first name is required");

  return {
    firstVisit: typeof body.firstVisit === "boolean" ? body.firstVisit : true,
    documentType: String(body.documentType ?? "dni").trim() || "dni",
    documentNumber,
    firstName,
    lastName: getOptionalString(body.lastName),
    phone,
    email,
    otpChannel: getOtpChannel(body.otpChannel),
    selfieUrl: getOptionalString(body.selfieUrl),
  };
}

function getAnswersInput(body: JsonObject) {
  const answers = Array.isArray(body.answers)
    ? body.answers.map((answer) => {
        const item = answer as JsonObject;
        return {
          questionId: String(item.questionId ?? "").trim(),
          value: item.value,
        };
      }).filter((answer) => answer.questionId)
    : [];

  return { answers };
}

function getSignInput(body: JsonObject) {
  const otpCode = String(body.otpCode ?? "").trim();
  const signatureName = String(body.signatureName ?? "").trim();

  if (!otpCode) throw new ApiError(400, "OTP code is required");
  if (!signatureName) throw new ApiError(400, "Signature name is required");

  return {
    otpCode,
    signatureName,
    signatureDataUrl: getOptionalString(body.signatureDataUrl),
  };
}

function getStoreCategoryInput(body: JsonObject) {
  const name = String(body.name ?? "").trim();
  if (!name) throw new ApiError(400, "Store category name is required");
  if (name.length > 120) throw new ApiError(400, "Store category name cannot exceed 120 characters");

  return {
    parentId: getOptionalString(body.parentId),
    name,
    description: String(body.description ?? "").trim(),
    imageUrl: getOptionalString(body.imageUrl),
    onlineVisible: typeof body.onlineVisible === "boolean" ? body.onlineVisible : false,
  };
}

function getStoreFieldType(value: unknown) {
  const fieldType = String(value ?? "text").trim() as StoreFieldType;
  if (!["text", "number", "select", "radio", "checkbox", "textarea", "file"].includes(fieldType)) {
    throw new ApiError(400, "Store field type is invalid");
  }
  return fieldType;
}

function getStoreCategoryFieldInput(body: JsonObject) {
  const label = String(body.label ?? "").trim();
  const fieldType = getStoreFieldType(body.fieldType);
  const priceDriver = typeof body.priceDriver === "boolean" ? body.priceDriver : false;

  if (!label) throw new ApiError(400, "Store field label is required");
  if (label.length > 120) throw new ApiError(400, "Store field label cannot exceed 120 characters");
  if (priceDriver && !["select", "radio"].includes(fieldType)) {
    throw new ApiError(400, "Only select or radio fields can determine product price");
  }

  return {
    label,
    fieldType,
    required: typeof body.required === "boolean" ? body.required : false,
    helpText: String(body.helpText ?? "").trim(),
    placeholder: String(body.placeholder ?? "").trim(),
    unit: getOptionalString(body.unit),
    defaultValue: getOptionalString(body.defaultValue),
    priceDriver,
  };
}

function getStoreCategoryFieldOptionInput(body: JsonObject) {
  const label = String(body.label ?? "").trim();
  if (!label) throw new ApiError(400, "Store field option label is required");
  if (label.length > 120) throw new ApiError(400, "Store field option label cannot exceed 120 characters");

  return {
    label,
    defaultSelected: typeof body.defaultSelected === "boolean" ? body.defaultSelected : false,
  };
}

function getStoreProductType(value: unknown) {
  const productType = String(value ?? "physical").trim() as StoreProductType;
  if (!["physical", "service"].includes(productType)) {
    throw new ApiError(400, "Store product type is invalid");
  }
  return productType;
}

function getStoreProductStatus(value: unknown) {
  const status = String(value ?? "active").trim() as StoreProductStatus;
  if (!["active", "draft", "archived"].includes(status)) {
    throw new ApiError(400, "Store product status is invalid");
  }
  return status;
}

function getStoreProductCreateInput(body: JsonObject) {
  const title = String(body.title ?? "").trim();
  const categoryId = String(body.categoryId ?? "").trim();
  if (!title) throw new ApiError(400, "Store product title is required");
  if (!categoryId) throw new ApiError(400, "Store product category is required");
  if (title.length > 160) throw new ApiError(400, "Store product title cannot exceed 160 characters");
  return { title, categoryId };
}

function getStoreProductInput(body: JsonObject) {
  const createInput = getStoreProductCreateInput(body);
  const publicPrice = getOptionalNumber(body.publicPrice) ?? 0;
  const supplierPrice = getOptionalNumber(body.supplierPrice) ?? 0;
  const taxRate = getOptionalNumber(body.taxRate) ?? 21;
  const minStockAlert = getOptionalNumber(body.minStockAlert) ?? 0;
  const onlineReservedMinimum = getOptionalNumber(body.onlineReservedMinimum) ?? 0;

  if (publicPrice < 0 || supplierPrice < 0 || taxRate < 0 || minStockAlert < 0 || onlineReservedMinimum < 0) {
    throw new ApiError(400, "Store product numeric values cannot be negative");
  }

  const fieldValues = Array.isArray(body.fieldValues)
    ? body.fieldValues.map((item) => {
        const value = item as JsonObject;
        return {
          fieldId: String(value.fieldId ?? "").trim(),
          optionId: getOptionalString(value.optionId),
          valueText: getOptionalString(value.valueText),
          valueNumber: getOptionalNumber(value.valueNumber),
          valueBoolean: typeof value.valueBoolean === "boolean" ? value.valueBoolean : null,
          fileId: getOptionalString(value.fileId),
        };
      }).filter((value) => value.fieldId)
    : [];

  const optionPrices = Array.isArray(body.optionPrices)
    ? body.optionPrices.map((item) => {
        const value = item as JsonObject;
        return {
          fieldId: String(value.fieldId ?? "").trim(),
          optionId: String(value.optionId ?? "").trim(),
          priceAmount: getOptionalNumber(value.priceAmount) ?? 0,
        };
      }).filter((value) => value.fieldId && value.optionId)
    : [];

  return {
    ...createInput,
    reference: getOptionalString(body.reference),
    barcode: getOptionalString(body.barcode),
    brand: getOptionalString(body.brand),
    supplierReference: getOptionalString(body.supplierReference),
    productType: getStoreProductType(body.productType),
    publicPrice,
    supplierPrice,
    taxRate,
    shortDescription: String(body.shortDescription ?? "").trim(),
    description: String(body.description ?? "").trim(),
    status: getStoreProductStatus(body.status),
    trackStock: typeof body.trackStock === "boolean" ? body.trackStock : true,
    minStockAlert,
    internalLocation: getOptionalString(body.internalLocation),
    onlineVisible: typeof body.onlineVisible === "boolean" ? body.onlineVisible : false,
    onlineStockPolicy: String(body.onlineStockPolicy ?? "same_stock").trim(),
    onlineReservedMinimum,
    fieldValues,
    optionPrices,
  };
}

function getStoreMediaType(value: unknown) {
  const mediaType = String(value ?? "image").trim() as StoreMediaType;
  if (!["image", "youtube", "video"].includes(mediaType)) {
    throw new ApiError(400, "Store media type is invalid");
  }
  return mediaType;
}

function getStoreProductMediaInput(body: JsonObject) {
  const mediaType = getStoreMediaType(body.mediaType);
  const mediaUrl = String(body.mediaUrl ?? "").trim();
  if (!mediaUrl) throw new ApiError(400, "Store media URL is required");

  return {
    mediaType,
    title: String(body.title ?? "").trim(),
    mediaUrl,
    youtubeCode: getOptionalString(body.youtubeCode),
    altText: String(body.altText ?? "").trim(),
    cover: typeof body.cover === "boolean" ? body.cover : false,
  };
}

function getStoreProductFileInput(body: JsonObject) {
  const fileName = String(body.fileName ?? "").trim();
  const fileUrl = String(body.fileUrl ?? "").trim();
  if (!fileName) throw new ApiError(400, "Store product file name is required");
  if (!fileUrl) throw new ApiError(400, "Store product file URL is required");

  return {
    fileName,
    fileUrl,
    fileType: getOptionalString(body.fileType),
    notes: String(body.notes ?? "").trim(),
  };
}

function getStoreStockMovementType(value: unknown) {
  const movementType = String(value ?? "adjustment").trim() as StoreStockMovementType;
  if (!["initial", "purchase", "sale", "adjustment", "return", "loss", "reservation", "release"].includes(movementType)) {
    throw new ApiError(400, "Store stock movement type is invalid");
  }
  return movementType;
}

function getStoreStockMovementInput(body: JsonObject) {
  const quantityDelta = getOptionalNumber(body.quantityDelta);
  const occurredAt = String(body.occurredAt ?? "").trim();
  if (quantityDelta === null) throw new ApiError(400, "Store stock movement quantity is required");
  if (!occurredAt) throw new ApiError(400, "Store stock movement date is required");

  return {
    movementType: getStoreStockMovementType(body.movementType),
    quantityDelta,
    unitCost: getOptionalNumber(body.unitCost),
    reason: String(body.reason ?? "").trim(),
    reference: getOptionalString(body.reference),
    occurredAt,
  };
}

async function handleRequest(request: IncomingMessage, response: ServerResponse) {
  if (!request.url || !request.method) {
    sendJson(response, 400, { error: "Invalid request" });
    return;
  }

  if (request.method === "OPTIONS") {
    sendNoContent(response);
    return;
  }

  const url = new URL(request.url, `http://${request.headers.host ?? "localhost"}`);
  const path = url.pathname;

  if (request.method === "GET" && path === "/health") {
    sendJson(response, 200, { ok: true });
    return;
  }

  if (request.method === "GET" && path === "/api/role-colors") {
    sendJson(response, 200, { colors: await listRoleColors() });
    return;
  }

  if (request.method === "GET" && path === "/api/roles") {
    sendJson(response, 200, { roles: await listRoles(getCenterId(url)) });
    return;
  }

  if (request.method === "GET" && path === "/api/users") {
    sendJson(response, 200, { users: await listUsers(getCenterId(url)) });
    return;
  }

  if (request.method === "GET" && path === "/api/positions") {
    sendJson(response, 200, { positions: await listPositions(getCenterId(url)) });
    return;
  }

  if (request.method === "GET" && path === "/api/staff") {
    sendJson(response, 200, { staff: await listStaff(getCenterId(url)) });
    return;
  }

  if (request.method === "GET" && path === "/api/boats") {
    sendJson(response, 200, { boats: await listBoats(getCenterId(url)) });
    return;
  }

  if (request.method === "GET" && path === "/api/dive-passes") {
    sendJson(response, 200, { divePasses: await listDivePasses(getCenterId(url)) });
    return;
  }

  if (request.method === "GET" && path === "/api/customers") {
    sendJson(response, 200, { customers: await listCustomers(getCenterId(url)) });
    return;
  }

  if (request.method === "GET" && path === "/api/store/categories") {
    sendJson(response, 200, { categories: await listStoreCategories(getCenterId(url)) });
    return;
  }

  if (request.method === "GET" && path === "/api/store/products") {
    sendJson(response, 200, { products: await listStoreProducts(getCenterId(url)) });
    return;
  }

  if (request.method === "GET" && path === "/api/experience-types") {
    sendJson(response, 200, { experienceTypes: await listExperienceTypes(getCenterId(url)) });
    return;
  }

  if (request.method === "GET" && path === "/api/document-templates") {
    sendJson(response, 200, { documentTemplates: await listDocumentTemplates(getCenterId(url)) });
    return;
  }

  if (request.method === "POST" && path === "/api/roles") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const input = getRoleInput(body);
    sendJson(response, 201, { role: await createRole({ centerId, ...input }) });
    return;
  }

  if (request.method === "POST" && path === "/api/users") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const input = getUserInput(body);
    sendJson(response, 201, { user: await createUser({ centerId, ...input }) });
    return;
  }

  if (request.method === "POST" && path === "/api/positions") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const input = getPositionInput(body);
    sendJson(response, 201, { position: await createPosition({ centerId, ...input }) });
    return;
  }

  if (request.method === "POST" && path === "/api/staff") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const input = getStaffInput(body);
    sendJson(response, 201, { staffMember: await createStaff({ centerId, ...input }) });
    return;
  }

  if (request.method === "POST" && path === "/api/boats") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const input = getBoatInput(body);
    sendJson(response, 201, { boat: await createBoat({ centerId, ...input }) });
    return;
  }

  if (request.method === "POST" && path === "/api/dive-passes") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const input = getDivePassCreateInput(body);
    sendJson(response, 201, { divePass: await createDivePass({ centerId, ...input }) });
    return;
  }

  if (request.method === "POST" && path === "/api/customers") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const input = getCustomerCreateInput(body);
    sendJson(response, 201, { customer: await createCustomer({ centerId, ...input }) });
    return;
  }

  if (request.method === "POST" && path === "/api/store/categories") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    sendJson(response, 201, {
      category: await createStoreCategory({ centerId, ...getStoreCategoryInput(body) }),
    });
    return;
  }

  if (request.method === "POST" && path === "/api/store/products") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    sendJson(response, 201, {
      product: await createStoreProduct({ centerId, ...getStoreProductCreateInput(body) }),
    });
    return;
  }

  if (request.method === "POST" && path === "/api/store/import/preview") {
    const body = await readJson(request);
    sendJson(response, 200, await previewStoreImport(body));
    return;
  }

  if (request.method === "POST" && path === "/api/store/import/execute") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    sendJson(response, 201, await executeStoreImport(centerId, body));
    return;
  }

  const storeCategoryFieldMatch = path.match(/^\/api\/store\/categories\/([^/]+)\/fields$/);
  if (storeCategoryFieldMatch && request.method === "POST") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    sendJson(response, 201, {
      field: await createStoreCategoryField({
        centerId,
        categoryId: storeCategoryFieldMatch[1],
        ...getStoreCategoryFieldInput(body),
      }),
    });
    return;
  }

  const storeCategoryCopyMatch = path.match(/^\/api\/store\/categories\/([^/]+)\/copy-parent-fields$/);
  if (storeCategoryCopyMatch && request.method === "POST") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    sendJson(response, 200, {
      category: await copyStoreParentFields(centerId, storeCategoryCopyMatch[1]),
    });
    return;
  }

  const storeFieldOptionMatch = path.match(/^\/api\/store\/fields\/([^/]+)\/options$/);
  if (storeFieldOptionMatch && request.method === "POST") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    sendJson(response, 201, {
      option: await createStoreCategoryFieldOption({
        centerId,
        fieldId: storeFieldOptionMatch[1],
        ...getStoreCategoryFieldOptionInput(body),
      }),
    });
    return;
  }

  const storeProductDuplicateMatch = path.match(/^\/api\/store\/products\/([^/]+)\/duplicate$/);
  if (storeProductDuplicateMatch && request.method === "POST") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    sendJson(response, 201, {
      product: await duplicateStoreProduct(storeProductDuplicateMatch[1], centerId),
    });
    return;
  }

  const storeProductRelationMatch = path.match(/^\/api\/store\/products\/([^/]+)\/(media|files|stock-movements)$/);
  if (storeProductRelationMatch && request.method === "GET") {
    const product = await getStoreProduct(storeProductRelationMatch[1], getCenterId(url));
    const relation = storeProductRelationMatch[2];
    if (relation === "media") sendJson(response, 200, { media: product.media });
    else if (relation === "files") sendJson(response, 200, { files: product.files });
    else sendJson(response, 200, { stockMovements: product.stockMovements });
    return;
  }

  if (storeProductRelationMatch && request.method === "POST") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const productId = storeProductRelationMatch[1];
    const relation = storeProductRelationMatch[2];

    if (relation === "media") {
      sendJson(response, 201, {
        media: await createStoreProductMedia({
          centerId,
          productId,
          ...getStoreProductMediaInput(body),
        }),
      });
      return;
    }

    if (relation === "files") {
      sendJson(response, 201, {
        file: await createStoreProductFile({
          centerId,
          productId,
          ...getStoreProductFileInput(body),
        }),
      });
      return;
    }

    sendJson(response, 201, {
      stockMovement: await createStoreStockMovement({
        centerId,
        productId,
        ...getStoreStockMovementInput(body),
      }),
    });
    return;
  }

  const boatRelationMatch = path.match(
    /^\/api\/boats\/([^/]+)\/(documents|maintenance|checklist|fuel-logs|engine-hours|skippers)$/,
  );
  if (boatRelationMatch && request.method === "GET") {
    const relation = boatRelationMatch[2] as
      | "documents"
      | "maintenance"
      | "checklist"
      | "fuel-logs"
      | "engine-hours"
      | "skippers";
    sendJson(response, 200, await listBoatRelation(getCenterId(url), boatRelationMatch[1], relation));
    return;
  }

  if (boatRelationMatch && request.method === "POST") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const boatId = boatRelationMatch[1];
    const relation = boatRelationMatch[2];

    if (relation === "checklist") {
      sendJson(response, 201, {
        checklistItem: await createBoatChecklistItem({
          centerId,
          boatId,
          ...getBoatChecklistInput(body),
        }),
      });
      return;
    }

    if (relation === "documents") {
      sendJson(response, 201, {
        document: await createBoatDocument({
          centerId,
          boatId,
          ...getBoatDocumentInput(body),
        }),
      });
      return;
    }

    if (relation === "maintenance") {
      sendJson(response, 201, {
        maintenanceRecord: await createBoatMaintenanceRecord({
          centerId,
          boatId,
          ...getBoatMaintenanceInput(body),
        }),
      });
      return;
    }

    if (relation === "fuel-logs") {
      sendJson(response, 201, {
        fuelLog: await createBoatFuelLog({
          centerId,
          boatId,
          ...getBoatFuelLogInput(body),
        }),
      });
      return;
    }

    if (relation === "engine-hours") {
      sendJson(response, 201, {
        engineHourReading: await createBoatEngineHourReading({
          centerId,
          boatId,
          ...getBoatEngineHourInput(body),
        }),
      });
      return;
    }

    if (relation === "skippers") {
      sendJson(response, 201, {
        staffAssignment: await createBoatStaffAssignment({
          centerId,
          boatId,
          ...getBoatStaffAssignmentInput(body),
        }),
      });
      return;
    }
  }

  const divePassRelationMatch = path.match(
    /^\/api\/dive-passes\/([^/]+)\/(prices|addons)$/,
  );
  if (divePassRelationMatch && request.method === "GET") {
    const relation = divePassRelationMatch[2] as "prices" | "addons";
    sendJson(response, 200, await listDivePassRelation(getCenterId(url), divePassRelationMatch[1], relation));
    return;
  }

  if (divePassRelationMatch && request.method === "POST") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const divePassId = divePassRelationMatch[1];
    const relation = divePassRelationMatch[2];

    if (relation === "prices") {
      sendJson(response, 201, {
        price: await createDivePassPrice({
          centerId,
          divePassId,
          ...getDivePassPriceInput(body),
        }),
      });
      return;
    }

    sendJson(response, 201, {
      addon: await createDivePassAddon({
        centerId,
        divePassId,
        ...getDivePassAddonInput(body),
      }),
    });
    return;
  }

  const storeCategoryMatch = path.match(/^\/api\/store\/categories\/([^/]+)$/);
  if (storeCategoryMatch && request.method === "GET") {
    sendJson(response, 200, {
      category: await getStoreCategory(storeCategoryMatch[1], getCenterId(url)),
    });
    return;
  }

  if (storeCategoryMatch && request.method === "PUT") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    sendJson(response, 200, {
      category: await updateStoreCategory({
        id: storeCategoryMatch[1],
        centerId,
        ...getStoreCategoryInput(body),
      }),
    });
    return;
  }

  if (storeCategoryMatch && request.method === "DELETE") {
    await deleteStoreCategory(storeCategoryMatch[1], getCenterId(url));
    sendNoContent(response);
    return;
  }

  const storeProductMatch = path.match(/^\/api\/store\/products\/([^/]+)$/);
  if (storeProductMatch && request.method === "GET") {
    sendJson(response, 200, {
      product: await getStoreProduct(storeProductMatch[1], getCenterId(url)),
    });
    return;
  }

  if (storeProductMatch && request.method === "PUT") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    sendJson(response, 200, {
      product: await updateStoreProduct({
        id: storeProductMatch[1],
        centerId,
        ...getStoreProductInput(body),
      }),
    });
    return;
  }

  if (storeProductMatch && request.method === "DELETE") {
    await deleteStoreProduct(storeProductMatch[1], getCenterId(url));
    sendNoContent(response);
    return;
  }

  const storeFieldMatch = path.match(/^\/api\/store\/categories\/([^/]+)\/fields\/([^/]+)$/);
  if (storeFieldMatch && request.method === "PUT") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    sendJson(response, 200, {
      field: await updateStoreCategoryField({
        id: storeFieldMatch[2],
        centerId,
        categoryId: storeFieldMatch[1],
        ...getStoreCategoryFieldInput(body),
      }),
    });
    return;
  }

  if (storeFieldMatch && request.method === "DELETE") {
    await deleteStoreCategoryField(storeFieldMatch[2], getCenterId(url), storeFieldMatch[1]);
    sendNoContent(response);
    return;
  }

  const storeOptionMatch = path.match(/^\/api\/store\/fields\/([^/]+)\/options\/([^/]+)$/);
  if (storeOptionMatch && request.method === "PUT") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    sendJson(response, 200, {
      option: await updateStoreCategoryFieldOption({
        id: storeOptionMatch[2],
        centerId,
        fieldId: storeOptionMatch[1],
        ...getStoreCategoryFieldOptionInput(body),
      }),
    });
    return;
  }

  if (storeOptionMatch && request.method === "DELETE") {
    await deleteStoreCategoryFieldOption(storeOptionMatch[2], getCenterId(url), storeOptionMatch[1]);
    sendNoContent(response);
    return;
  }

  const storeProductChildMatch = path.match(
    /^\/api\/store\/products\/([^/]+)\/(media|files)\/([^/]+)$/,
  );
  if (storeProductChildMatch && request.method === "PUT") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const productId = storeProductChildMatch[1];
    const relation = storeProductChildMatch[2];
    const childId = storeProductChildMatch[3];

    if (relation === "media") {
      sendJson(response, 200, {
        media: await updateStoreProductMedia({
          id: childId,
          centerId,
          productId,
          ...getStoreProductMediaInput(body),
        }),
      });
      return;
    }

    sendJson(response, 200, {
      file: await updateStoreProductFile({
        id: childId,
        centerId,
        productId,
        ...getStoreProductFileInput(body),
      }),
    });
    return;
  }

  if (storeProductChildMatch && request.method === "DELETE") {
    const centerId = getCenterId(url);
    const productId = storeProductChildMatch[1];
    const relation = storeProductChildMatch[2];
    const childId = storeProductChildMatch[3];
    if (relation === "media") {
      await deleteStoreProductMedia(childId, centerId, productId);
    } else {
      await deleteStoreProductFile(childId, centerId, productId);
    }
    sendNoContent(response);
    return;
  }

  const roleMatch = path.match(/^\/api\/roles\/([^/]+)$/);
  if (roleMatch && request.method === "PUT") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const input = getRoleInput(body);
    sendJson(response, 200, {
      role: await updateRole({ id: roleMatch[1], centerId, ...input }),
    });
    return;
  }

  const userMatch = path.match(/^\/api\/users\/([^/]+)$/);
  if (userMatch && request.method === "PUT") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const input = getUserInput(body);
    sendJson(response, 200, {
      user: await updateUser({ id: userMatch[1], centerId, ...input }),
    });
    return;
  }

  const positionMatch = path.match(/^\/api\/positions\/([^/]+)$/);
  if (positionMatch && request.method === "PUT") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const input = getPositionInput(body);
    sendJson(response, 200, {
      position: await updatePosition({ id: positionMatch[1], centerId, ...input }),
    });
    return;
  }

  const staffMatch = path.match(/^\/api\/staff\/([^/]+)$/);
  if (staffMatch && request.method === "PUT") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const input = getStaffInput(body);
    sendJson(response, 200, {
      staffMember: await updateStaff({ id: staffMatch[1], centerId, ...input }),
    });
    return;
  }

  const boatMatch = path.match(/^\/api\/boats\/([^/]+)$/);
  if (boatMatch && request.method === "GET") {
    sendJson(response, 200, { boat: await getBoat(boatMatch[1], getCenterId(url)) });
    return;
  }

  if (boatMatch && request.method === "PUT") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const input = getBoatInput(body);
    sendJson(response, 200, {
      boat: await updateBoat({ id: boatMatch[1], centerId, ...input }),
    });
    return;
  }

  const divePassMatch = path.match(/^\/api\/dive-passes\/([^/]+)$/);
  if (divePassMatch && request.method === "GET") {
    sendJson(response, 200, { divePass: await getDivePass(divePassMatch[1], getCenterId(url)) });
    return;
  }

  if (divePassMatch && request.method === "PUT") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const input = getDivePassInput(body);
    sendJson(response, 200, {
      divePass: await updateDivePass({ id: divePassMatch[1], centerId, ...input }),
    });
    return;
  }

  const customerMatch = path.match(/^\/api\/customers\/([^/]+)$/);
  if (customerMatch && request.method === "GET") {
    sendJson(response, 200, { customer: await getCustomer(customerMatch[1], getCenterId(url)) });
    return;
  }

  if (customerMatch && request.method === "PUT") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const input = getCustomerInput(body);
    sendJson(response, 200, {
      customer: await updateCustomer({ id: customerMatch[1], centerId, ...input }),
    });
    return;
  }

  const customerCheckinsMatch = path.match(/^\/api\/customers\/([^/]+)\/checkins$/);
  if (customerCheckinsMatch && request.method === "POST") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const input = getCheckinCreateInput(body);
    sendJson(response, 201, {
      checkin: await createCustomerCheckin({
        centerId,
        customerId: customerCheckinsMatch[1],
        ...input,
      }),
    });
    return;
  }

  const checkinMatch = path.match(/^\/api\/checkins\/([^/]+)$/);
  if (checkinMatch && request.method === "GET") {
    sendJson(response, 200, { checkin: await getCheckinByToken(checkinMatch[1]) });
    return;
  }

  const checkinIdentifyMatch = path.match(/^\/api\/checkins\/([^/]+)\/identify$/);
  if (checkinIdentifyMatch && request.method === "POST") {
    const body = await readJson(request);
    sendJson(response, 200, {
      checkin: await identifyCheckin({
        token: checkinIdentifyMatch[1],
        ...getCheckinIdentifyInput(body),
      }),
    });
    return;
  }

  const checkinDocumentOtpMatch = path.match(
    /^\/api\/checkins\/([^/]+)\/documents\/([^/]+)\/otp$/,
  );
  if (checkinDocumentOtpMatch && request.method === "POST") {
    sendJson(response, 200, {
      otp: await sendDocumentOtp({
        token: checkinDocumentOtpMatch[1],
        documentId: checkinDocumentOtpMatch[2],
        ipAddress: String(request.socket.remoteAddress ?? ""),
        userAgent: String(request.headers["user-agent"] ?? ""),
      }),
    });
    return;
  }

  const checkinDocumentAnswersMatch = path.match(
    /^\/api\/checkins\/([^/]+)\/documents\/([^/]+)\/answers$/,
  );
  if (checkinDocumentAnswersMatch && request.method === "POST") {
    const body = await readJson(request);
    sendJson(response, 200, {
      checkin: await submitDocumentAnswers({
        token: checkinDocumentAnswersMatch[1],
        documentId: checkinDocumentAnswersMatch[2],
        ...getAnswersInput(body),
      }),
    });
    return;
  }

  const checkinDocumentSignMatch = path.match(
    /^\/api\/checkins\/([^/]+)\/documents\/([^/]+)\/sign$/,
  );
  if (checkinDocumentSignMatch && request.method === "POST") {
    const body = await readJson(request);
    sendJson(response, 200, {
      checkin: await signDocument({
        token: checkinDocumentSignMatch[1],
        documentId: checkinDocumentSignMatch[2],
        ipAddress: String(request.socket.remoteAddress ?? ""),
        userAgent: String(request.headers["user-agent"] ?? ""),
        ...getSignInput(body),
      }),
    });
    return;
  }

  const boatChildMatch = path.match(
    /^\/api\/boats\/([^/]+)\/(documents|maintenance|fuel-logs|checklist|engine-hours|skippers)\/([^/]+)$/,
  );
  if (boatChildMatch && request.method === "PUT") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const boatId = boatChildMatch[1];
    const relation = boatChildMatch[2];
    const childId = boatChildMatch[3];

    if (relation === "checklist") {
      sendJson(response, 200, {
        checklistItem: await updateBoatChecklistItem({
          id: childId,
          centerId,
          boatId,
          ...getBoatChecklistInput(body),
        }),
      });
      return;
    }

    if (relation === "documents") {
      sendJson(response, 200, {
        document: await updateBoatDocument({
          id: childId,
          centerId,
          boatId,
          ...getBoatDocumentInput(body),
        }),
      });
      return;
    }

    if (relation === "maintenance") {
      sendJson(response, 200, {
        maintenanceRecord: await updateBoatMaintenanceRecord({
          id: childId,
          centerId,
          boatId,
          ...getBoatMaintenanceInput(body),
        }),
      });
      return;
    }

    if (relation === "fuel-logs") {
      sendJson(response, 200, {
        fuelLog: await updateBoatFuelLog({
          id: childId,
          centerId,
          boatId,
          ...getBoatFuelLogInput(body),
        }),
      });
      return;
    }

    if (relation === "engine-hours") {
      sendJson(response, 200, {
        engineHourReading: await updateBoatEngineHourReading({
          id: childId,
          centerId,
          boatId,
          ...getBoatEngineHourInput(body),
        }),
      });
      return;
    }

    sendJson(response, 200, {
      staffAssignment: await updateBoatStaffAssignment({
        id: childId,
        centerId,
        boatId,
        ...getBoatStaffAssignmentInput(body),
      }),
    });
    return;
  }

  const divePassChildMatch = path.match(
    /^\/api\/dive-passes\/([^/]+)\/(prices|addons)\/([^/]+)$/,
  );
  if (divePassChildMatch && request.method === "PUT") {
    const body = await readJson(request);
    const centerId = getCenterId(url, body);
    const divePassId = divePassChildMatch[1];
    const relation = divePassChildMatch[2];
    const childId = divePassChildMatch[3];

    if (relation === "prices") {
      sendJson(response, 200, {
        price: await updateDivePassPrice({
          id: childId,
          centerId,
          divePassId,
          ...getDivePassPriceInput(body),
        }),
      });
      return;
    }

    sendJson(response, 200, {
      addon: await updateDivePassAddon({
        id: childId,
        centerId,
        divePassId,
        ...getDivePassAddonInput(body),
      }),
    });
    return;
  }

  if (roleMatch && request.method === "DELETE") {
    await deleteRole(roleMatch[1], getCenterId(url));
    sendNoContent(response);
    return;
  }

  if (userMatch && request.method === "DELETE") {
    await deleteUser(userMatch[1], getCenterId(url));
    sendNoContent(response);
    return;
  }

  if (positionMatch && request.method === "DELETE") {
    await deletePosition(positionMatch[1], getCenterId(url));
    sendNoContent(response);
    return;
  }

  if (staffMatch && request.method === "DELETE") {
    await deleteStaff(staffMatch[1], getCenterId(url));
    sendNoContent(response);
    return;
  }

  if (boatMatch && request.method === "DELETE") {
    await deleteBoat(boatMatch[1], getCenterId(url));
    sendNoContent(response);
    return;
  }

  if (divePassMatch && request.method === "DELETE") {
    await deleteDivePass(divePassMatch[1], getCenterId(url));
    sendNoContent(response);
    return;
  }

  if (customerMatch && request.method === "DELETE") {
    await deleteCustomer(customerMatch[1], getCenterId(url));
    sendNoContent(response);
    return;
  }

  if (boatChildMatch && request.method === "DELETE") {
    const centerId = getCenterId(url);
    const boatId = boatChildMatch[1];
    const relation = boatChildMatch[2];
    const childId = boatChildMatch[3];

    if (relation === "checklist") {
      await deleteBoatChecklistItem(childId, centerId, boatId);
      sendNoContent(response);
      return;
    }

    if (relation === "documents") {
      await deleteBoatDocument(childId, centerId, boatId);
      sendNoContent(response);
      return;
    }

    if (relation === "maintenance") {
      await deleteBoatMaintenanceRecord(childId, centerId, boatId);
      sendNoContent(response);
      return;
    }

    if (relation === "fuel-logs") {
      await deleteBoatFuelLog(childId, centerId, boatId);
      sendNoContent(response);
      return;
    }

    if (relation === "engine-hours") {
      await deleteBoatEngineHourReading(childId, centerId, boatId);
      sendNoContent(response);
      return;
    }

    await deleteBoatStaffAssignment(childId, centerId, boatId);
    sendNoContent(response);
    return;
  }

  if (divePassChildMatch && request.method === "DELETE") {
    const centerId = getCenterId(url);
    const divePassId = divePassChildMatch[1];
    const relation = divePassChildMatch[2];
    const childId = divePassChildMatch[3];

    if (relation === "prices") {
      await deleteDivePassPrice(childId, centerId, divePassId);
      sendNoContent(response);
      return;
    }

    await deleteDivePassAddon(childId, centerId, divePassId);
    sendNoContent(response);
    return;
  }

  sendJson(response, 404, { error: "Route not found" });
}

assertEnv();

const server = createServer((request, response) => {
  handleRequest(request, response).catch((error: unknown) => {
    if (error instanceof ApiError) {
      sendJson(response, error.status, { error: error.message, details: error.details });
      return;
    }

    console.error(error);
    sendJson(response, 500, { error: "Internal API error" });
  });
});

server.listen(env.port, () => {
  console.log(`Divey API listening on http://localhost:${env.port}`);
});
