import BoatsGrid from "@/components/boats/BoatsGrid";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { es } from "@/i18n/es";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: es.pages.boats.metadataTitle,
  description: es.pages.boats.metadataDescription,
};

export default function BoatsPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle={es.pages.boats.title} />
      <BoatsGrid />
    </div>
  );
}
