import { PageHeader } from "@/components/page-header";
import { VoucherForm } from "../_components/voucher-form";

export default function NewVoucherPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Add Voucher"
        description="Create a promotional voucher with discount rules"
      />
      <VoucherForm />
    </div>
  );
}