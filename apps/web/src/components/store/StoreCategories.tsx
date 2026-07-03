"use client";

import AddIconButton from "@/components/common/AddIconButton";
import {
  ResponsiveRecordCard,
  ResponsiveRecordList,
  ResponsiveRecordMeta,
} from "@/components/common/ResponsiveRecordList";
import Checkbox from "@/components/form/input/Checkbox";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Label from "@/components/form/Label";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { es } from "@/i18n/es";
import { PencilIcon, TrashBinIcon } from "@/icons";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  categoryDepth,
  categoryLabel,
  centerId,
  fetchJson,
  StoreCategory,
  StoreCategoryField,
  StoreCategoryFieldOption,
  StoreFieldType,
} from "./store-types";

type CategoryForm = {
  id?: string;
  parentId: string;
  name: string;
  description: string;
  imageUrl: string;
  onlineVisible: boolean;
};

type FieldForm = {
  id?: string;
  categoryId: string;
  label: string;
  fieldType: StoreFieldType;
  required: boolean;
  helpText: string;
  placeholder: string;
  unit: string;
  defaultValue: string;
  priceDriver: boolean;
};

type OptionForm = {
  id?: string;
  fieldId: string;
  label: string;
  defaultSelected: boolean;
};

type DeleteTarget =
  | { type: "category"; id: string }
  | { type: "field"; categoryId: string; id: string }
  | { type: "option"; fieldId: string; id: string };

const emptyCategoryForm: CategoryForm = {
  parentId: "",
  name: "",
  description: "",
  imageUrl: "",
  onlineVisible: false,
};

const emptyFieldForm: FieldForm = {
  categoryId: "",
  label: "",
  fieldType: "text",
  required: false,
  helpText: "",
  placeholder: "",
  unit: "",
  defaultValue: "",
  priceDriver: false,
};

const emptyOptionForm: OptionForm = {
  fieldId: "",
  label: "",
  defaultSelected: false,
};

const inputClass =
  "h-11 w-full rounded-lg border border-[var(--app-border-soft)] bg-transparent px-4 py-2.5 text-sm text-[var(--app-text-primary)] shadow-theme-xs focus:border-[var(--app-divey-teal)] focus:outline-hidden focus:ring-3 focus:ring-brand-500/10";

export default function StoreCategories() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [categoryForm, setCategoryForm] = useState<CategoryForm>(emptyCategoryForm);
  const [fieldForm, setFieldForm] = useState<FieldForm>(emptyFieldForm);
  const [optionForm, setOptionForm] = useState<OptionForm>(emptyOptionForm);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [fieldModalOpen, setFieldModalOpen] = useState(false);
  const [optionModalOpen, setOptionModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedCategory = useMemo(
    () => categories.find((category) => category.id === selectedId) ?? categories[0] ?? null,
    [categories, selectedId],
  );

  const loadData = async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    setError(null);
    try {
      const payload = await fetchJson<{ categories: StoreCategory[] }>(
        `/api/store/categories?centerId=${centerId}`,
      );
      setCategories(payload.categories);
      setSelectedId((current) => current || payload.categories[0]?.id || "");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : es.store.errors.loadFailed);
    } finally {
      if (showLoading) setIsLoading(false);
    }
  };

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    void loadData();
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const openCategoryModal = (category?: StoreCategory, parentId?: string | null) => {
    setCategoryForm(
      category
        ? {
            id: category.id,
            parentId: category.parentId ?? "",
            name: category.name,
            description: category.description,
            imageUrl: category.imageUrl ?? "",
            onlineVisible: category.onlineVisible,
          }
        : { ...emptyCategoryForm, parentId: parentId ?? selectedCategory?.id ?? "" },
    );
    setCategoryModalOpen(true);
  };

  const saveCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    const isEdit = Boolean(categoryForm.id);
    try {
      await fetchJson<{ category: StoreCategory }>(
        categoryForm.id
          ? `/api/store/categories/${categoryForm.id}`
          : "/api/store/categories",
        {
          method: categoryForm.id ? "PUT" : "POST",
          body: JSON.stringify({
            centerId,
            parentId: categoryForm.parentId || null,
            name: categoryForm.name,
            description: categoryForm.description,
            imageUrl: categoryForm.imageUrl || null,
            onlineVisible: categoryForm.onlineVisible,
          }),
        },
      );
      setCategoryModalOpen(false);
      await loadData(false);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: isEdit ? es.store.notifications.categoryUpdated : es.store.notifications.categoryCreated,
      });
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.store.errors.saveFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  const openFieldModal = (field?: StoreCategoryField) => {
    if (!selectedCategory) return;
    setFieldForm(
      field
        ? {
            id: field.id,
            categoryId: field.categoryId,
            label: field.label,
            fieldType: field.fieldType,
            required: field.required,
            helpText: field.helpText,
            placeholder: field.placeholder,
            unit: field.unit ?? "",
            defaultValue: field.defaultValue ?? "",
            priceDriver: field.priceDriver,
          }
        : { ...emptyFieldForm, categoryId: selectedCategory.id },
    );
    setFieldModalOpen(true);
  };

  const saveField = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    const isEdit = Boolean(fieldForm.id);
    try {
      await fetchJson<{ field: StoreCategoryField }>(
        fieldForm.id
          ? `/api/store/categories/${fieldForm.categoryId}/fields/${fieldForm.id}`
          : `/api/store/categories/${fieldForm.categoryId}/fields`,
        {
          method: fieldForm.id ? "PUT" : "POST",
          body: JSON.stringify({
            centerId,
            label: fieldForm.label,
            fieldType: fieldForm.fieldType,
            required: fieldForm.required,
            helpText: fieldForm.helpText,
            placeholder: fieldForm.placeholder,
            unit: fieldForm.unit || null,
            defaultValue: fieldForm.defaultValue || null,
            priceDriver: fieldForm.priceDriver,
          }),
        },
      );
      setFieldModalOpen(false);
      await loadData(false);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: isEdit ? es.store.notifications.fieldUpdated : es.store.notifications.fieldCreated,
      });
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.store.errors.saveFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsSaving(false);
    }
  };

  const openOptionModal = (field: StoreCategoryField, option?: StoreCategoryFieldOption) => {
    setOptionForm(
      option
        ? {
            id: option.id,
            fieldId: option.fieldId,
            label: option.label,
            defaultSelected: option.defaultSelected,
          }
        : { ...emptyOptionForm, fieldId: field.id },
    );
    setOptionModalOpen(true);
  };

  const saveOption = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    const isEdit = Boolean(optionForm.id);
    try {
      await fetchJson<{ option: StoreCategoryFieldOption }>(
        optionForm.id
          ? `/api/store/fields/${optionForm.fieldId}/options/${optionForm.id}`
          : `/api/store/fields/${optionForm.fieldId}/options`,
        {
          method: optionForm.id ? "PUT" : "POST",
          body: JSON.stringify({
            centerId,
            label: optionForm.label,
            defaultSelected: optionForm.defaultSelected,
          }),
        },
      );
      setOptionModalOpen(false);
      await loadData(false);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: isEdit ? es.store.notifications.optionUpdated : es.store.notifications.optionCreated,
      });
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.store.errors.saveFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsSaving(false);
    }
  };

  const copyFields = async () => {
    if (!selectedCategory) return;
    setIsSaving(true);
    try {
      await fetchJson<{ category: StoreCategory }>(
        `/api/store/categories/${selectedCategory.id}/copy-parent-fields`,
        {
          method: "POST",
          body: JSON.stringify({ centerId }),
        },
      );
      await loadData(false);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.store.notifications.fieldsCopied,
      });
    } catch (copyError) {
      const message = copyError instanceof Error ? copyError.message : es.store.errors.saveFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      if (deleteTarget.type === "category") {
        await fetchJson<void>(`/api/store/categories/${deleteTarget.id}?centerId=${centerId}`, {
          method: "DELETE",
        });
      } else if (deleteTarget.type === "field") {
        await fetchJson<void>(
          `/api/store/categories/${deleteTarget.categoryId}/fields/${deleteTarget.id}?centerId=${centerId}`,
          { method: "DELETE" },
        );
      } else {
        await fetchJson<void>(
          `/api/store/fields/${deleteTarget.fieldId}/options/${deleteTarget.id}?centerId=${centerId}`,
          { method: "DELETE" },
        );
      }
      const deletedType = deleteTarget.type;
      setDeleteTarget(null);
      await loadData(false);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message:
          deletedType === "category"
            ? es.store.notifications.categoryDeleted
            : deletedType === "field"
              ? es.store.notifications.fieldDeleted
              : es.store.notifications.optionDeleted,
      });
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : es.store.errors.deleteFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
      <section className="divey-component-card">
        <div className="divey-component-card-header flex items-start justify-between gap-4 px-6 py-5">
          <div>
            <h3 className="divey-component-card-title text-base">{es.store.categoriesTitle}</h3>
            <p className="mt-1 text-sm text-[var(--app-text-secondary)]">{es.store.categoriesDescription}</p>
          </div>
          <AddIconButton label={es.store.newCategory} onClick={() => openCategoryModal(undefined, null)} />
        </div>
        <div className="divey-component-card-body p-4">
          {isLoading ? (
            <div className="text-sm text-[var(--app-text-secondary)]">{es.store.loading}</div>
          ) : categories.length === 0 ? (
            <div className="text-sm text-[var(--app-text-secondary)]">{es.store.emptyCategories}</div>
          ) : (
            <div className="space-y-1">
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedId(category.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                    selectedCategory?.id === category.id
                      ? "bg-white text-[var(--app-divey-teal-dark)] shadow-theme-xs"
                      : "text-[var(--app-text-secondary)] hover:bg-white/60"
                  }`}
                  style={{ paddingLeft: `${12 + categoryDepth(category) * 18}px` }}
                >
                  <span className="font-semibold">{category.name}</span>
                  <span className="text-theme-xs text-[var(--app-text-muted)]">{category.productCount}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="space-y-6">
        {error && (
          <div className="rounded-xl border border-[#F5BDB4] bg-[#FFE7E3] px-4 py-3 text-sm font-medium text-[#D64535]">
            {error}
          </div>
        )}
        {selectedCategory && (
          <>
            <div className="divey-component-card">
              <div className="divey-component-card-header flex items-start justify-between gap-4 px-6 py-5">
                <div>
                  <h3 className="divey-component-card-title text-base">{es.store.categoryData}</h3>
                  <p className="mt-1 text-sm text-[var(--app-text-secondary)]">{selectedCategory.path}</p>
                </div>
                <div className="flex items-center gap-2">
                  <AddIconButton label={es.store.newCategory} onClick={() => openCategoryModal(undefined, selectedCategory.id)} />
                  <button type="button" className="divey-table-action-button" onClick={() => openCategoryModal(selectedCategory)}>
                    <PencilIcon />
                  </button>
                  <button
                    type="button"
                    className="divey-table-action-button text-[#D64535]"
                    onClick={() => setDeleteTarget({ type: "category", id: selectedCategory.id })}
                  >
                    <TrashBinIcon />
                  </button>
                </div>
              </div>
              <div className="grid gap-4 p-6 md:grid-cols-3">
                <div className="rounded-2xl border border-[var(--app-border-soft)] p-4">
                  <div className="text-theme-xs font-semibold uppercase text-[var(--app-text-muted)]">{es.store.columns.children}</div>
                  <div className="mt-2 text-2xl font-semibold text-[var(--app-text-primary)]">{selectedCategory.childCount}</div>
                </div>
                <div className="rounded-2xl border border-[var(--app-border-soft)] p-4">
                  <div className="text-theme-xs font-semibold uppercase text-[var(--app-text-muted)]">{es.store.columns.products}</div>
                  <div className="mt-2 text-2xl font-semibold text-[var(--app-text-primary)]">{selectedCategory.productCount}</div>
                </div>
                <div className="rounded-2xl border border-[var(--app-border-soft)] p-4">
                  <div className="text-theme-xs font-semibold uppercase text-[var(--app-text-muted)]">{es.store.columns.fields}</div>
                  <div className="mt-2 text-2xl font-semibold text-[var(--app-text-primary)]">{selectedCategory.fields.length}</div>
                </div>
              </div>
            </div>

            <div className="divey-component-card">
              <div className="divey-component-card-header flex items-start justify-between gap-4 px-6 py-5">
                <div>
                  <h3 className="divey-component-card-title text-base">{es.store.customFields}</h3>
                  <p className="mt-1 text-sm text-[var(--app-text-secondary)]">{es.store.basePriceFallback}</p>
                </div>
                <div className="flex items-center gap-2">
                  {selectedCategory.parentId && (
                    <Button size="sm" variant="outline" type="button" onClick={() => void copyFields()} disabled={isSaving}>
                      {es.store.copyParentFields}
                    </Button>
                  )}
                  <AddIconButton label={es.store.newField} onClick={() => openFieldModal()} />
                </div>
              </div>
              <div className="p-4 sm:p-6">
                <ResponsiveRecordList>
                  {selectedCategory.fields.length === 0 ? (
                    <ResponsiveRecordCard>
                      <p className="text-sm font-medium text-[var(--app-text-secondary)]">{es.store.emptyFields}</p>
                    </ResponsiveRecordCard>
                  ) : (
                    selectedCategory.fields.map((field) => (
                      <ResponsiveRecordCard key={field.id}>
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[var(--app-text-primary)]">{field.label}</p>
                            {field.priceDriver && (
                              <div className="mt-2">
                                <Badge color="success">{es.store.priceDriverLabel}</Badge>
                              </div>
                            )}
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <button type="button" className="divey-table-action-button" onClick={() => openFieldModal(field)}>
                              <PencilIcon />
                            </button>
                            <button
                              type="button"
                              className="divey-table-action-button text-[#D64535]"
                              onClick={() => setDeleteTarget({ type: "field", categoryId: selectedCategory.id, id: field.id })}
                            >
                              <TrashBinIcon />
                            </button>
                          </div>
                        </div>
                        <div className="mt-4 space-y-3">
                          <ResponsiveRecordMeta label={es.store.columns.type}>
                            {es.store.fieldTypes[field.fieldType]}
                          </ResponsiveRecordMeta>
                          <ResponsiveRecordMeta label={es.store.columns.options}>
                            <div className="flex flex-wrap justify-end gap-2">
                              {field.options.map((option) => (
                                <button
                                  key={option.id}
                                  type="button"
                                  onClick={() => openOptionModal(field, option)}
                                  className="min-h-8 rounded-full border border-[var(--app-border-soft)] px-2.5 py-1 text-theme-xs font-medium text-[var(--app-text-secondary)]"
                                >
                                  {option.label}
                                </button>
                              ))}
                              {["select", "radio"].includes(field.fieldType) && (
                                <button
                                  type="button"
                                  onClick={() => openOptionModal(field)}
                                  className="min-h-8 rounded-full border border-dashed border-[var(--app-divey-aqua)] px-2.5 py-1 text-theme-xs font-semibold text-[var(--app-divey-teal-dark)]"
                                >
                                  {es.store.newOption}
                                </button>
                              )}
                            </div>
                          </ResponsiveRecordMeta>
                        </div>
                      </ResponsiveRecordCard>
                    ))
                  )}
                </ResponsiveRecordList>

                <div className="divey-data-table hidden overflow-hidden md:block">
                  <div className="max-w-full overflow-x-auto">
                    <div className="min-w-[760px]">
                      <Table>
                        <TableHeader className="divey-data-table-head">
                          <TableRow>
                            <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">{es.store.columns.field}</TableCell>
                            <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">{es.store.columns.type}</TableCell>
                            <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">{es.store.columns.options}</TableCell>
                            <TableCell isHeader className="px-5 py-3 text-right text-theme-xs">{es.store.columns.actions}</TableCell>
                          </TableRow>
                        </TableHeader>
                        <TableBody className="divey-data-table-body">
                          {selectedCategory.fields.length === 0 ? (
                            <TableRow className="divey-data-table-row">
                              <TableCell colSpan={4} className="divey-table-secondary-text px-5 py-6 text-theme-sm">
                                {es.store.emptyFields}
                              </TableCell>
                            </TableRow>
                          ) : (
                            selectedCategory.fields.map((field) => (
                              <TableRow key={field.id} className="divey-data-table-row">
                                <TableCell className="px-5 py-4">
                                  <div className="font-semibold text-[var(--app-text-primary)]">{field.label}</div>
                                  {field.priceDriver && <Badge color="success">{es.store.priceDriverLabel}</Badge>}
                                </TableCell>
                                <TableCell className="divey-table-secondary-text px-5 py-4 text-theme-sm">
                                  {es.store.fieldTypes[field.fieldType]}
                                </TableCell>
                                <TableCell className="px-5 py-4">
                                  <div className="flex flex-wrap gap-2">
                                    {field.options.map((option) => (
                                      <button
                                        key={option.id}
                                        type="button"
                                        onClick={() => openOptionModal(field, option)}
                                        className="rounded-full border border-[var(--app-border-soft)] px-2.5 py-1 text-theme-xs font-medium text-[var(--app-text-secondary)]"
                                      >
                                        {option.label}
                                      </button>
                                    ))}
                                    {["select", "radio"].includes(field.fieldType) && (
                                      <button
                                        type="button"
                                        onClick={() => openOptionModal(field)}
                                        className="rounded-full border border-dashed border-[var(--app-divey-aqua)] px-2.5 py-1 text-theme-xs font-semibold text-[var(--app-divey-teal-dark)]"
                                      >
                                        {es.store.newOption}
                                      </button>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell className="px-5 py-4 text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <button type="button" className="divey-table-action-button" onClick={() => openFieldModal(field)}>
                                      <PencilIcon />
                                    </button>
                                    <button
                                      type="button"
                                      className="divey-table-action-button text-[#D64535]"
                                      onClick={() => setDeleteTarget({ type: "field", categoryId: selectedCategory.id, id: field.id })}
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
            </div>
          </>
        )}
      </section>

      <Modal isOpen={categoryModalOpen} onClose={() => setCategoryModalOpen(false)} className="max-w-[640px] p-6 lg:p-8">
        <form onSubmit={saveCategory} className="flex flex-col gap-5">
          <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">{es.store.categoryData}</h4>
          <div>
            <Label htmlFor="store-category-name">{es.store.categoryNameLabel}</Label>
            <Input id="store-category-name" value={categoryForm.name} onChange={(event) => setCategoryForm((current) => ({ ...current, name: event.target.value }))} />
          </div>
          <div>
            <Label htmlFor="store-category-parent">{es.store.parentCategoryLabel}</Label>
            <select id="store-category-parent" className={inputClass} value={categoryForm.parentId} onChange={(event) => setCategoryForm((current) => ({ ...current, parentId: event.target.value }))}>
              <option value="">{es.store.noParentCategory}</option>
              {categories.filter((category) => category.id !== categoryForm.id).map((category) => (
                <option key={category.id} value={category.id}>{categoryLabel(category)}</option>
              ))}
            </select>
          </div>
          <div>
            <Label>{es.store.descriptionLabel}</Label>
            <TextArea value={categoryForm.description} onChange={(value) => setCategoryForm((current) => ({ ...current, description: value }))} />
          </div>
          <div>
            <Label htmlFor="store-category-image">{es.store.imageUrlLabel}</Label>
            <Input id="store-category-image" value={categoryForm.imageUrl} onChange={(event) => setCategoryForm((current) => ({ ...current, imageUrl: event.target.value }))} />
          </div>
          <Checkbox label={es.store.onlineVisibleLabel} checked={categoryForm.onlineVisible} onChange={(checked) => setCategoryForm((current) => ({ ...current, onlineVisible: checked }))} />
          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={() => setCategoryModalOpen(false)}>{es.store.cancel}</Button>
            <Button size="sm" variant="primary" type="submit" disabled={isSaving}>{isSaving ? es.store.saving : es.store.save}</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={fieldModalOpen} onClose={() => setFieldModalOpen(false)} className="max-w-[680px] p-6 lg:p-8">
        <form onSubmit={saveField} className="flex flex-col gap-5">
          <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">{fieldForm.id ? es.store.actions.edit : es.store.newField}</h4>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="store-field-label">{es.store.fieldLabelLabel}</Label>
              <Input id="store-field-label" value={fieldForm.label} onChange={(event) => setFieldForm((current) => ({ ...current, label: event.target.value }))} />
            </div>
            <div>
              <Label htmlFor="store-field-type">{es.store.fieldTypeLabel}</Label>
              <select id="store-field-type" className={inputClass} value={fieldForm.fieldType} onChange={(event) => setFieldForm((current) => ({ ...current, fieldType: event.target.value as StoreFieldType, priceDriver: ["select", "radio"].includes(event.target.value) ? current.priceDriver : false }))}>
                {Object.entries(es.store.fieldTypes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="store-field-unit">{es.store.unitLabel}</Label>
              <Input id="store-field-unit" value={fieldForm.unit} onChange={(event) => setFieldForm((current) => ({ ...current, unit: event.target.value }))} />
            </div>
            <div>
              <Label htmlFor="store-field-default">{es.store.defaultValueLabel}</Label>
              <Input id="store-field-default" value={fieldForm.defaultValue} onChange={(event) => setFieldForm((current) => ({ ...current, defaultValue: event.target.value }))} />
            </div>
          </div>
          <div>
            <Label htmlFor="store-field-placeholder">{es.store.placeholderLabel}</Label>
            <Input id="store-field-placeholder" value={fieldForm.placeholder} onChange={(event) => setFieldForm((current) => ({ ...current, placeholder: event.target.value }))} />
          </div>
          <div>
            <Label>{es.store.helpTextLabel}</Label>
            <TextArea value={fieldForm.helpText} onChange={(value) => setFieldForm((current) => ({ ...current, helpText: value }))} />
          </div>
          <div className="flex flex-wrap gap-5">
            <Checkbox label={es.store.requiredLabel} checked={fieldForm.required} onChange={(checked) => setFieldForm((current) => ({ ...current, required: checked }))} />
            <Checkbox label={es.store.priceDriverLabel} checked={fieldForm.priceDriver} disabled={!["select", "radio"].includes(fieldForm.fieldType)} onChange={(checked) => setFieldForm((current) => ({ ...current, priceDriver: checked }))} />
          </div>
          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={() => setFieldModalOpen(false)}>{es.store.cancel}</Button>
            <Button size="sm" variant="primary" type="submit" disabled={isSaving}>{isSaving ? es.store.saving : es.store.save}</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={optionModalOpen} onClose={() => setOptionModalOpen(false)} className="max-w-[520px] p-6 lg:p-8">
        <form onSubmit={saveOption} className="flex flex-col gap-5">
          <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">{optionForm.id ? es.store.actions.edit : es.store.newOption}</h4>
          <div>
            <Label htmlFor="store-option-label">{es.store.optionLabelLabel}</Label>
            <Input id="store-option-label" value={optionForm.label} onChange={(event) => setOptionForm((current) => ({ ...current, label: event.target.value }))} />
          </div>
          <Checkbox label={es.store.defaultSelectedLabel} checked={optionForm.defaultSelected} onChange={(checked) => setOptionForm((current) => ({ ...current, defaultSelected: checked }))} />
          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={() => setOptionModalOpen(false)}>{es.store.cancel}</Button>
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
