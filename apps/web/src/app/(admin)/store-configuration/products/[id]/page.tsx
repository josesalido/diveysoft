import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import StoreProductDetail from "@/components/store/StoreProductDetail";
import { es } from "@/i18n/es";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: es.pages.storeProducts.detailMetadataTitle,
  description: es.pages.storeProducts.detailMetadataDescription,
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function StoreProductDetailPage({ params }: PageProps) {
  const { id } = await params;

  return (
    <div>
      <PageBreadcrumb pageTitle={es.pages.storeProducts.detailMetadataTitle} />
      <StoreProductDetail productId={id} />
    </div>
  );
}
