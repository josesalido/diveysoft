import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import UsersTable from "@/components/settings/UsersTable";
import { es } from "@/i18n/es";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: es.pages.users.metadataTitle,
  description: es.pages.users.metadataDescription,
};

export default function AdministrationUsersPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle={es.pages.users.title} />
      <UsersTable />
    </div>
  );
}
