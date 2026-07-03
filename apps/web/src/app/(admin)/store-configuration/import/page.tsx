import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import StoreImport from "@/components/store/StoreImport";
import { es } from "@/i18n/es";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: es.pages.storeImport.metadataTitle,
  description: es.pages.storeImport.metadataDescription,
};

export default function StoreImportPage() {
  return (
    <div>
      <PageBreadcrumb pageTitle={es.pages.storeImport.title} />
      <StoreImport />
    </div>
  );
}
