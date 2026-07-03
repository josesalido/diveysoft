import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { es } from "@/i18n/es";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: es.pages.settings.metadataTitle,
  description: es.pages.settings.metadataDescription,
};

export default function SettingsPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle={es.pages.settings.title} />
      <div className="divey-component-card">
        <div className="divey-component-card-header px-6 py-5">
          <h3 className="divey-component-card-title text-base">
            {es.pages.settings.emptyTitle}
          </h3>
        </div>
        <div className="divey-component-card-body p-6 text-sm text-[var(--app-text-secondary)]">
          {es.pages.settings.emptyDescription}
        </div>
      </div>
    </div>
  );
}
