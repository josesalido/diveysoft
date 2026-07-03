import CheckinAssistant from "@/components/customers/CheckinAssistant";
import { es } from "@/i18n/es";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: es.pages.customers.checkinMetadataTitle,
  description: es.pages.customers.checkinMetadataDescription,
};

export default async function CheckinPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return <CheckinAssistant token={token} />;
}
