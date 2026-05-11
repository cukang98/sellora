import { CategoryForm } from "../_components/category-form";
import { PageHeader } from "@/components/page-header";

export default function NewCategoryPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Add Category"
        description="Create a stable product group for marketplace browsing"
      />
      <CategoryForm />
    </div>
  );
}
