"use client";

import Checkbox from "@/components/form/input/Checkbox";
import TextArea from "@/components/form/input/TextArea";
import Button from "@/components/ui/button/Button";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { es } from "@/i18n/es";
import { useState } from "react";
import { centerId, fetchJson } from "./store-types";

const sampleJson = `{
  "categories": [
    {
      "name": "Buceo",
      "children": [
        {
          "name": "Máscaras",
          "fields": [
            {
              "label": "Color",
              "fieldType": "text"
            }
          ],
          "products": [
            {
              "title": "Máscara demo",
              "publicPrice": 49.95,
              "productType": "physical"
            }
          ]
        }
      ]
    }
  ]
}`;

type Preview = {
  clearFirst: boolean;
  categories: unknown[];
  summary: {
    categoryCount: number;
    productCount: number;
    fieldCount: number;
  };
};

export default function StoreImport() {
  const { showToast } = useToast();
  const [jsonText, setJsonText] = useState(sampleJson);
  const [clearFirst, setClearFirst] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsePayload = () => {
    try {
      const parsed = JSON.parse(jsonText) as Record<string, unknown>;
      return { ...parsed, clearFirst, centerId };
    } catch {
      throw new Error(es.store.errors.invalidJson);
    }
  };

  const previewImport = async () => {
    setIsSaving(true);
    setError(null);
    try {
      const payload = await fetchJson<Preview>("/api/store/import/preview", {
        method: "POST",
        body: JSON.stringify(parsePayload()),
      });
      setPreview(payload);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.store.notifications.importPreviewed,
      });
    } catch (previewError) {
      const message = previewError instanceof Error ? previewError.message : es.store.errors.importFailed;
      setError(message);
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsSaving(false);
    }
  };

  const executeImport = async () => {
    setIsSaving(true);
    setError(null);
    try {
      const payload = await fetchJson<Preview>("/api/store/import/execute", {
        method: "POST",
        body: JSON.stringify(parsePayload()),
      });
      setPreview(payload);
      showToast({
        variant: "success",
        title: es.toast.successTitle,
        message: es.store.notifications.importExecuted,
      });
    } catch (executeError) {
      const message = executeError instanceof Error ? executeError.message : es.store.errors.importFailed;
      setError(message);
      showToast({ variant: "error", title: es.toast.errorTitle, message });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <section className="divey-component-card p-6">
        <h3 className="divey-component-card-title text-base">{es.store.importManualTitle}</h3>
        <p className="mt-2 text-sm text-[var(--app-text-secondary)]">{es.store.importManual}</p>
        <div className="mt-6 rounded-2xl border border-[var(--app-border-soft)] bg-[#F8FCFD] p-4">
          <h4 className="text-sm font-semibold text-[var(--app-text-primary)]">{es.store.importPromptTitle}</h4>
          <p className="mt-2 text-sm text-[var(--app-text-secondary)]">{es.store.importPrompt}</p>
        </div>
        {preview && (
          <div className="mt-6 rounded-2xl border border-[var(--app-border-soft)] p-4">
            <h4 className="text-sm font-semibold text-[var(--app-text-primary)]">{es.store.importSummary}</h4>
            <div className="mt-3 grid grid-cols-3 gap-3">
              <div>
                <div className="text-2xl font-semibold text-[var(--app-text-primary)]">{preview.summary.categoryCount}</div>
                <div className="text-theme-xs text-[var(--app-text-muted)]">{es.store.columns.category}</div>
              </div>
              <div>
                <div className="text-2xl font-semibold text-[var(--app-text-primary)]">{preview.summary.productCount}</div>
                <div className="text-theme-xs text-[var(--app-text-muted)]">{es.store.columns.products}</div>
              </div>
              <div>
                <div className="text-2xl font-semibold text-[var(--app-text-primary)]">{preview.summary.fieldCount}</div>
                <div className="text-theme-xs text-[var(--app-text-muted)]">{es.store.columns.fields}</div>
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="divey-component-card p-6">
        <h3 className="divey-component-card-title text-base">{es.store.importTitle}</h3>
        <p className="mt-2 text-sm text-[var(--app-text-secondary)]">{es.store.importDescription}</p>
        <div className="mt-6">
          <TextArea rows={22} value={jsonText} onChange={setJsonText} />
        </div>
        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Checkbox label={es.store.clearFirst} checked={clearFirst} onChange={setClearFirst} />
          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" type="button" onClick={() => void previewImport()} disabled={isSaving}>
              {es.store.preview}
            </Button>
            <Button size="sm" variant="primary" type="button" onClick={() => void executeImport()} disabled={isSaving}>
              {isSaving ? es.store.saving : es.store.executeImport}
            </Button>
          </div>
        </div>
        {error && (
          <div className="mt-4 rounded-xl border border-[#F5BDB4] bg-[#FFE7E3] px-4 py-3 text-sm font-medium text-[#D64535]">
            {error}
          </div>
        )}
      </section>
    </div>
  );
}
