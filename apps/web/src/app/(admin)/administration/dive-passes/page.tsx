import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import DivePassesList from "@/components/administration/DivePassesList";
import { es } from "@/i18n/es";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: es.pages.divePasses.metadataTitle,
  description: es.pages.divePasses.metadataDescription,
};

export default function DivePassesPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle={es.pages.divePasses.title} />
      <DivePassesList />
    </div>
  );
}
