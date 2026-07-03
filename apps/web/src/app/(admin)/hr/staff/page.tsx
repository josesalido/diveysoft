import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import StaffTable from "@/components/hr/StaffTable";
import { es } from "@/i18n/es";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: es.pages.staff.metadataTitle,
  description: es.pages.staff.metadataDescription,
};

export default function StaffPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle={es.pages.staff.title} />
      <StaffTable />
    </div>
  );
}
