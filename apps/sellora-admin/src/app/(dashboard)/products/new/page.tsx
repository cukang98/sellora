import { PageHeader } from "@/components/page-header";
import { ProductForm } from "../_components/product-form";

export default function NewProductPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Add Product"
        description="Create a supplier listing with pricing, category, and media"
      />
      <ProductForm />
    </div>
  );
}
