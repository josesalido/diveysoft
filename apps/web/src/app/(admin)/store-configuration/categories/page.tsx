import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import StoreCategories from "@/components/store/StoreCategories";
import { es } from "@/i18n/es";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: es.pages.storeCategories.metadataTitle,
  description: es.pages.storeCategories.metadataDescription,
};

export default function StoreCategoriesPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle={es.pages.storeCategories.title} />
      <StoreCategories />
    </div>
  );
}
