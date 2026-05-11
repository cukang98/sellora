import { PageHeader } from "@/components/page-header";
import { UserForm } from "../_components/user-form";

export default function NewUserPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Add User"
        description="Create a marketplace account record for admin operations"
      />
      <UserForm />
    </div>
  );
}
