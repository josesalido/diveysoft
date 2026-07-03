"use client";

import AddIconButton from "@/components/common/AddIconButton";
import {
  ResponsiveRecordCard,
  ResponsiveRecordList,
  ResponsiveRecordMeta,
} from "@/components/common/ResponsiveRecordList";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { es } from "@/i18n/es";
import { CopyIcon, PencilIcon, TrashBinIcon } from "@/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  categoryLabel,
  centerId,
  fetchJson,
  formatMoney,
  StoreCategory,
  StoreProduct,
} from "./store-types";

type QuickCreate = {
  title: string;
  categoryId: string;
};

const emptyQuickCreate: QuickCreate = {
  title: "",
  categoryId: "",
};

const inputClass =
  "h-11 w-full rounded-lg border border-[var(--app-border-soft)] bg-transparent px-4 py-2.5 text-sm text-[var(--app-text-primary)] shadow-theme-xs focus:border-[var(--app-divey-teal)] focus:outline-hidden focus:ring-3 focus:ring-brand-500/10";

function statusColor(status: StoreProduct["status"]) {
  if (status === "active") return "success";
  if (status === "draft") return "warning";
  return "light";
}

export default function StoreProductsList() {
  const router = useRouter();
  const { showToast } = useToast();
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [quickCreate, setQuickCreate] = useState<QuickCreate>(emptyQuickCreate);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<StoreProduct | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [productsPayload, categoriesPayload] = await Promise.all([
        fetchJson<{ products: StoreProduct[] }>(`/api/store/products?centerId=${centerId}`),
        fetchJson<{ categories: StoreCategory[] }>(`/api/store/categories?centerId=${centerId}`),
      ]);
      setProducts(productsPayload.products);
      setCategories(categoriesPayload.categories);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : es.store.errors.loadFailed);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    void loadData();
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const openCreate = () => {
    setQuickCreate({ ...emptyQuickCreate, categoryId: categories[0]?.id ?? "" });
    setIsCreateOpen(true);
  };

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      const payload = await fetchJson<{ product: StoreProduct }>("/api/store/products", {
        method: "POST",
        body: JSON.stringify({ centerId, ...quickCreate }),
      });
      setIsCreateOpen(false);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.store.notifications.productCreated,
      });
      router.push(`/store-configuration/products/${payload.product.id}`);
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : es.store.errors.saveFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  const duplicateProduct = async (product: StoreProduct) => {
    setIsSaving(true);
    try {
      const payload = await fetchJson<{ product: StoreProduct }>(
        `/api/store/products/${product.id}/duplicate`,
        {
          method: "POST",
          body: JSON.stringify({ centerId }),
        },
      );
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.store.notifications.productDuplicated,
      });
      router.push(`/store-configuration/products/${payload.product.id}`);
    } catch (duplicateError) {
      const message = duplicateError instanceof Error ? duplicateError.message : es.store.errors.duplicateFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await fetchJson<void>(`/api/store/products/${pendingDelete.id}?centerId=${centerId}`, {
        method: "DELETE",
      });
      setProducts((current) => current.filter((product) => product.id !== pendingDelete.id));
      setPendingDelete(null);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.store.notifications.productDeleted,
      });
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : es.store.errors.deleteFailed;
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="divey-component-card">
      <div className="divey-component-card-header flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="divey-component-card-title text-base">{es.store.productsTitle}</h3>
          <p className="mt-1 text-sm text-[var(--app-text-secondary)]">{es.store.productsDescription}</p>
        </div>
        <AddIconButton label={es.store.newProduct} onClick={openCreate} />
      </div>

      <div className="divey-component-card-body p-4 sm:p-6">
        {error && (
          <div className="mb-4 rounded-xl border border-[#F5BDB4] bg-[#FFE7E3] px-4 py-3 text-sm font-medium text-[#D64535]">
            {error}
          </div>
        )}
        <ResponsiveRecordList>
          {isLoading ? (
            <ResponsiveRecordCard>
              <p className="text-sm font-medium text-[var(--app-text-secondary)]">{es.store.loading}</p>
            </ResponsiveRecordCard>
          ) : products.length === 0 ? (
            <ResponsiveRecordCard>
              <p className="text-sm font-medium text-[var(--app-text-secondary)]">{es.store.emptyProducts}</p>
            </ResponsiveRecordCard>
          ) : (
            products.map((product) => (
              <ResponsiveRecordCard key={product.id}>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <Link
                      href={`/store-configuration/products/${product.id}`}
                      className="block truncate text-sm font-semibold text-[var(--app-text-primary)] hover:text-[var(--app-divey-teal-dark)]"
                    >
                      {product.title}
                    </Link>
                    <div className="mt-0.5 text-xs text-[var(--app-text-muted)]">
                      {product.reference ?? "—"}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Link
                      href={`/store-configuration/products/${product.id}`}
                      className="divey-table-action-button"
                      aria-label={es.store.actions.edit}
                    >
                      <PencilIcon />
                    </Link>
                    <button
                      type="button"
                      className="divey-table-action-button"
                      onClick={() => void duplicateProduct(product)}
                      disabled={isSaving}
                      aria-label={es.store.actions.duplicate}
                    >
                      <CopyIcon />
                    </button>
                    <button
                      type="button"
                      className="divey-table-action-button text-[#D64535]"
                      onClick={() => setPendingDelete(product)}
                      aria-label={es.store.actions.delete}
                    >
                      <TrashBinIcon />
                    </button>
                  </div>
                </div>
                <div className="mt-4 space-y-3">
                  <ResponsiveRecordMeta label={es.store.columns.categoryColumn}>
                    {product.category?.name ?? "—"}
                  </ResponsiveRecordMeta>
                  <ResponsiveRecordMeta label={es.store.columns.price}>
                    {formatMoney(product.publicPrice)}
                  </ResponsiveRecordMeta>
                  <ResponsiveRecordMeta label={es.store.columns.stock}>
                    <div className="flex flex-wrap justify-end gap-2">
                      <span>{product.stockOnHand}</span>
                      {product.trackStock && product.stockOnHand <= product.minStockAlert && (
                        <Badge color="warning">{es.store.lowStock}</Badge>
                      )}
                    </div>
                  </ResponsiveRecordMeta>
                  <ResponsiveRecordMeta label={es.store.columns.status}>
                    <Badge color={statusColor(product.status)}>{es.store.productStatuses[product.status]}</Badge>
                  </ResponsiveRecordMeta>
                </div>
              </ResponsiveRecordCard>
            ))
          )}
        </ResponsiveRecordList>

        <div className="divey-data-table hidden overflow-hidden md:block">
          <div className="max-w-full overflow-x-auto">
            <div className="min-w-[980px]">
              <Table>
                <TableHeader className="divey-data-table-head">
                  <TableRow>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">{es.store.columns.product}</TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">{es.store.columns.categoryColumn}</TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">{es.store.columns.price}</TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">{es.store.columns.stock}</TableCell>
                    <TableCell isHeader className="px-5 py-3 text-start text-theme-xs">{es.store.columns.status}</TableCell>
                    <TableCell isHeader className="px-5 py-3 text-right text-theme-xs">{es.store.columns.actions}</TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody className="divey-data-table-body">
                  {isLoading ? (
                    <TableRow className="divey-data-table-row">
                      <TableCell colSpan={6} className="divey-table-secondary-text px-5 py-6 text-theme-sm">{es.store.loading}</TableCell>
                    </TableRow>
                  ) : products.length === 0 ? (
                    <TableRow className="divey-data-table-row">
                      <TableCell colSpan={6} className="divey-table-secondary-text px-5 py-6 text-theme-sm">{es.store.emptyProducts}</TableCell>
                    </TableRow>
                  ) : (
                    products.map((product) => (
                      <TableRow key={product.id} className="divey-data-table-row">
                        <TableCell className="px-5 py-4">
                          <Link href={`/store-configuration/products/${product.id}`} className="font-semibold text-[var(--app-text-primary)] hover:text-[var(--app-divey-teal-dark)]">
                            {product.title}
                          </Link>
                          <div className="mt-1 text-theme-xs text-[var(--app-text-muted)]">{product.reference ?? "—"}</div>
                        </TableCell>
                        <TableCell className="divey-table-secondary-text px-5 py-4 text-theme-sm">{product.category?.name ?? "—"}</TableCell>
                        <TableCell className="divey-table-secondary-text px-5 py-4 text-theme-sm">{formatMoney(product.publicPrice)}</TableCell>
                        <TableCell className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[var(--app-text-primary)]">{product.stockOnHand}</span>
                            {product.trackStock && product.stockOnHand <= product.minStockAlert && (
                              <Badge color="warning">{es.store.lowStock}</Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="px-5 py-4"><Badge color={statusColor(product.status)}>{es.store.productStatuses[product.status]}</Badge></TableCell>
                        <TableCell className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link href={`/store-configuration/products/${product.id}`} className="divey-table-action-button" aria-label={es.store.actions.edit}>
                              <PencilIcon />
                            </Link>
                            <button type="button" className="divey-table-action-button" onClick={() => void duplicateProduct(product)} disabled={isSaving} aria-label={es.store.actions.duplicate}>
                              <CopyIcon />
                            </button>
                            <button type="button" className="divey-table-action-button text-[#D64535]" onClick={() => setPendingDelete(product)} aria-label={es.store.actions.delete}>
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

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} className="max-w-[560px] p-6 lg:p-8">
        <form onSubmit={handleCreate} className="flex flex-col gap-5">
          <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">{es.store.newProduct}</h4>
          <div>
            <Label htmlFor="store-product-title">{es.store.titleLabel}</Label>
            <Input id="store-product-title" value={quickCreate.title} onChange={(event) => setQuickCreate((current) => ({ ...current, title: event.target.value }))} />
          </div>
          <div>
            <Label htmlFor="store-product-category">{es.store.categoryLabel}</Label>
            <select id="store-product-category" className={inputClass} value={quickCreate.categoryId} onChange={(event) => setQuickCreate((current) => ({ ...current, categoryId: event.target.value }))}>
              {categories.map((category) => <option key={category.id} value={category.id}>{categoryLabel(category)}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={() => setIsCreateOpen(false)}>{es.store.cancel}</Button>
            <Button size="sm" variant="primary" type="submit" disabled={isSaving}>{isSaving ? es.store.saving : es.store.save}</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(pendingDelete)} onClose={() => setPendingDelete(null)} className="max-w-[520px] p-6 lg:p-8" showCloseButton={false}>
        <div className="flex flex-col gap-5">
          <div>
            <h4 className="text-lg font-semibold text-[var(--app-text-primary)]">{es.store.deleteDialog.title}</h4>
            <p className="mt-2 text-sm text-[var(--app-text-secondary)]">{es.store.deleteDialog.description}</p>
          </div>
          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={() => setPendingDelete(null)} disabled={isDeleting}>{es.store.deleteDialog.cancel}</Button>
            <Button size="sm" variant="primary" type="button" onClick={() => void confirmDelete()} disabled={isDeleting} className="!bg-[#A9443D] !text-white hover:!bg-[#91352F] disabled:!bg-[#D9A7A2]">
              {isDeleting ? es.store.deleteDialog.deleting : es.store.deleteDialog.confirm}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
