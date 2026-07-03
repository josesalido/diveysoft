import CustomerDetail from "@/components/customers/CustomerDetail";
import { es } from "@/i18n/es";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: es.pages.customers.detailMetadataTitle,
  description: es.pages.customers.detailMetadataDescription,
};

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <CustomerDetail customerId={id} />;
}
