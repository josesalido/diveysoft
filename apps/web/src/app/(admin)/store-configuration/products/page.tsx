import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import StoreProductsList from "@/components/store/StoreProductsList";
import { es } from "@/i18n/es";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: es.pages.storeProducts.metadataTitle,
  description: es.pages.storeProducts.metadataDescription,
};

export default function StoreProductsPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle={es.pages.storeProducts.title} />
      <StoreProductsList />
    </div>
  );
}
