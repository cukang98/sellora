"use client";

import { useParams } from "next/navigation";
import { Alert, Card, Skeleton } from "antd";
import { useQuery } from "@tanstack/react-query";
import type { Voucher } from "@sellora/api-client";
import { vouchersService } from "@/services/vouchers";
import { PageHeader } from "@/components/page-header";
import { VoucherForm } from "../_components/voucher-form";

export default function EditVoucherPage() {
  const params = useParams<{ id: string }>();

  const { data, error, isPending } = useQuery<Voucher, Error>({
    queryKey: ["vouchers", params.id],
    queryFn: () => vouchersService.get(params.id),
    enabled: Boolean(params.id),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit Voucher"
        description="Update voucher details and settings"
      />

      {error && <Alert type="error" showIcon title={error.message} />}
      {isPending && (
        <Card>
          <Skeleton active paragraph={{ rows: 8 }} />
        </Card>
      )}
      {data && <VoucherForm voucher={data} />}
    </div>
  );
}