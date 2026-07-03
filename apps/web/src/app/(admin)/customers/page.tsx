import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import CustomersList from "@/components/customers/CustomersList";
import { es } from "@/i18n/es";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: es.pages.customers.metadataTitle,
  description: es.pages.customers.metadataDescription,
};

export default function CustomersPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle={es.pages.customers.title} />
      <CustomersList />
    </div>
  );
}
