import { Plus, Pencil, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";

const categories = [
  { id: "1", name: "Electronics", slug: "electronics", products: 56, color: "bg-blue-50 text-blue-700" },
  { id: "2", name: "Fashion", slug: "fashion", products: 42, color: "bg-pink-50 text-pink-700" },
  { id: "3", name: "Food & Groceries", slug: "food-groceries", products: 38, color: "bg-green-50 text-green-700" },
  { id: "4", name: "Home & Living", slug: "home-living", products: 27, color: "bg-amber-50 text-amber-700" },
  { id: "5", name: "Beauty & Personal Care", slug: "beauty-personal-care", products: 19, color: "bg-purple-50 text-purple-700" },
  { id: "6", name: "Sports & Outdoors", slug: "sports-outdoors", products: 15, color: "bg-orange-50 text-orange-700" },
];

export default function CategoriesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Organize products into categories"
        action={
          <button className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-primary-700 cursor-pointer">
            <Plus className="h-4 w-4" />
            Add Category
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <div
            key={category.id}
            className="group rounded-xl border border-slate-200 bg-white p-5 transition-shadow duration-200 hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-slate-900">
                  {category.name}
                </h3>
                <p className="mt-1 font-mono text-xs text-slate-400">
                  /{category.slug}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold font-mono ${category.color}`}
              >
                {category.products}
              </span>
            </div>

            <div className="mt-4 flex gap-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <button className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors duration-200 hover:bg-slate-100 cursor-pointer">
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button className="inline-flex items-center gap-1.5 rounded-lg bg-danger-50 px-3 py-1.5 text-xs font-medium text-danger-600 transition-colors duration-200 hover:bg-danger-100 cursor-pointer">
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
