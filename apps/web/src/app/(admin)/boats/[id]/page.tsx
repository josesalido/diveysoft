import BoatDetail from "@/components/boats/BoatDetail";
import { es } from "@/i18n/es";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: es.pages.boats.detailMetadataTitle,
  description: es.pages.boats.detailMetadataDescription,
};

export default async function BoatDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div>
      <BoatDetail boatId={id} />
    </div>
  );
}
