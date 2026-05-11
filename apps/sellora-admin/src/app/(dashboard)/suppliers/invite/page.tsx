import { PageHeader } from "@/components/page-header";
import { SupplierInviteForm } from "../_components/supplier-invite-form";

export default function InviteSupplierPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Invite Supplier"
        description="Create a pending supplier profile for onboarding"
      />
      <SupplierInviteForm />
    </div>
  );
}
