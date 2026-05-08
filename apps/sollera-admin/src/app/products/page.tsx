import { Plus } from "lucide-react";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";

const products = [
  { id: "1", name: "Organic Avocado Box", supplier: "Fresh Farms Co.", category: "Food", price: "$24.99", status: "published", stock: 150 },
  { id: "2", name: "Wireless Earbuds Pro", supplier: "TechGear Hub", category: "Electronics", price: "$79.99", status: "published", stock: 340 },
  { id: "3", name: "Handmade Ceramic Mug", supplier: "Artisan Goods", category: "Home", price: "$18.50", status: "draft", stock: 0 },
  { id: "4", name: "Denim Jacket Classic", supplier: "Urban Style Co.", category: "Fashion", price: "$89.00", status: "published", stock: 42 },
  { id: "5", name: "USB-C Hub 7-in-1", supplier: "TechGear Hub", category: "Electronics", price: "$45.99", status: "published", stock: 210 },
  { id: "6", name: "Natural Face Serum", supplier: "Luxe Beauty", category: "Beauty", price: "$34.00", status: "draft", stock: 0 },
];

const columns = [
  { key: "name", header: "Product", render: (item: typeof products[0]) => (
    <div className="flex items-center gap-3">
      <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center">
        <span className="text-xs text-slate-400">IMG</span>
      </div>
      <div>
        <p className="font-medium text-slate-900">{item.name}</p>
        <p className="text-xs text-slate-500">{item.supplier}</p>
      </div>
    </div>
  )},
  { key: "category", header: "Category", render: (item: typeof products[0]) => (
    <span className="text-sm text-slate-600">{item.category}</span>
  )},
  { key: "price", header: "Price", render: (item: typeof products[0]) => (
    <span className="font-mono font-medium">{item.price}</span>
  )},
  { key: "stock", header: "Stock", render: (item: typeof products[0]) => (
    <span className={`font-mono ${item.stock === 0 ? "text-danger-500" : "text-slate-700"}`}>
      {item.stock}
    </span>
  )},
  { key: "status", header: "Status", render: (item: typeof products[0]) => (
    <StatusBadge status={item.status} />
  )},
  { key: "actions", header: "", render: () => (
    <button className="text-sm font-medium text-primary-600 transition-colors duration-200 hover:text-primary-700 cursor-pointer">
      Edit
    </button>
  )},
];

export default function ProductsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Manage all marketplace products"
        action={
          <button className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-primary-700 cursor-pointer">
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        }
      />

      <div className="flex gap-2">
        {["All", "Published", "Draft"].map((filter) => (
          <button
            key={filter}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-200 cursor-pointer ${
              filter === "All"
                ? "bg-primary-50 text-primary-700"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      <DataTable columns={columns} data={products} />
    </div>
  );
}
