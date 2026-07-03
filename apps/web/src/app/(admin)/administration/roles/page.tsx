import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import RolesTable from "@/components/settings/RolesTable";
import { es } from "@/i18n/es";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: es.roles.metadataTitle,
  description: es.roles.metadataDescription,
};

export default function AdministrationRolesPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle={es.roles.title} />
      <RolesTable />
    </div>
  );
}
