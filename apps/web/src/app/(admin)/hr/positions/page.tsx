import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PositionsTable from "@/components/hr/PositionsTable";
import { es } from "@/i18n/es";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: es.pages.positions.metadataTitle,
  description: es.pages.positions.metadataDescription,
};

export default function PositionsPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle={es.pages.positions.title} />
      <PositionsTable />
    </div>
  );
}
