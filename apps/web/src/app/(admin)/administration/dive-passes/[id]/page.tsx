import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import DivePassDetail from "@/components/administration/DivePassDetail";
import { es } from "@/i18n/es";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: es.pages.divePasses.detailMetadataTitle,
  description: es.pages.divePasses.detailMetadataDescription,
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function DivePassDetailPage({ params }: PageProps) {
  const { id } = await params;

  return (
    <div>
      <PageBreadcrumb pageTitle={es.divePasses.detailTitleFallback} />
      <DivePassDetail divePassId={id} />
    </div>
  );
}
