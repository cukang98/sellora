"use client";

import Link from "next/link";
import { Button, Result, Space, Switch, Tag, Typography } from "antd";
import { EditOutlined, PlusOutlined } from "@ant-design/icons";
import { useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { vouchersService } from "@/services/vouchers";
import type { Voucher } from "@sellora/api-client";
import { DataTable } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { FormError } from "@/components/form-controls";

function formatDiscountType(type: string): string {
  return type === "percentage" ? "Percentage" : "Fixed Amount";
}

function formatDiscountValue(voucher: Voucher): string {
  const value = Number(voucher.discountValue);

  if (!Number.isFinite(value)) {
    return "-";
  }

  return voucher.discountType === "percentage"
    ? `${value}%`
    : `$${value.toFixed(2)}`;
}

function formatUsage(voucher: Voucher): string {
  if (voucher.usageLimit === null || voucher.usageLimit === undefined) {
    return `${voucher.usageCount} used`;
  }

  return `${voucher.usageCount} / ${voucher.usageLimit}`;
}

function formatValidity(voucher: Voucher): string {
  const now = new Date();
  const from = voucher.validFrom ? new Date(voucher.validFrom) : null;
  const until = voucher.validUntil ? new Date(voucher.validUntil) : null;

  if (!from && !until) {
    return "Always valid";
  }

  if (from && from > now) {
    return `Starts ${from.toLocaleDateString()}`;
  }

  if (until && until < now) {
    return "Expired";
  }

  if (until) {
    return `Until ${until.toLocaleDateString()}`;
  }

  return "No expiration";
}

export default function VouchersPage() {
  const queryClient = useQueryClient();

  const { data, error, isPending } = useQuery<Voucher[], Error>({
    queryKey: ["vouchers"],
    queryFn: () => vouchersService.list(),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      vouchersService.update(id, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vouchers"] });
    },
  });

  const columns = useMemo(
    () => [
      {
        key: "code",
        header: "Code",
        render: (item: Voucher) => (
          <Typography.Text code strong style={{ fontSize: 14 }}>
            {item.code}
          </Typography.Text>
        ),
      },
      {
        key: "description",
        header: "Description",
        render: (item: Voucher) => item.description ?? "-",
      },
      {
        key: "discount",
        header: "Discount",
        render: (item: Voucher) => (
          <Tag color={item.discountType === "percentage" ? "blue" : "green"}>
            {formatDiscountValue(item)}
          </Tag>
        ),
      },
      {
        key: "minPurchase",
        header: "Min. Purchase",
        render: (item: Voucher) => {
          const min = item.minPurchase ? Number(item.minPurchase) : null;

          return min && Number.isFinite(min) ? `$${min.toFixed(2)}` : "-";
        },
      },
      {
        key: "maxDiscount",
        header: "Max Discount",
        render: (item: Voucher) => {
          const max = item.maxDiscount ? Number(item.maxDiscount) : null;

          return max && Number.isFinite(max) ? `$${max.toFixed(2)}` : "-";
        },
      },
      {
        key: "validity",
        header: "Validity",
        render: (item: Voucher) => (
          <Typography.Text
            type={
              formatValidity(item) === "Expired" || formatValidity(item).startsWith("Starts")
                ? "danger"
                : "success"
            }
          >
            {formatValidity(item)}
          </Typography.Text>
        ),
      },
      {
        key: "usage",
        header: "Usage",
        render: (item: Voucher) => formatUsage(item),
      },
      {
        key: "active",
        header: "Active",
        render: (item: Voucher) => (
          <Switch
            checked={item.isActive}
            onChange={(checked) =>
              toggleMutation.mutate({ id: item.id, isActive: checked })
            }
          />
        ),
      },
      {
        key: "actions",
        header: "",
        render: (item: Voucher) => (
          <Link href={`/vouchers/${item.id}/edit`}>
            <EditOutlined /> Edit
          </Link>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vouchers"
        description="Manage promotional codes and discounts"
        action={
          <Button type="primary" icon={<PlusOutlined />} href="/vouchers/new">
            Add Voucher
          </Button>
        }
      />

      <FormError message={error?.message} />

      {isPending ? (
        <DataTable columns={columns} data={[]} emptyMessage="Loading vouchers..." />
      ) : data?.length === 0 ? (
        <Result
          status="info"
          title="No vouchers yet"
          extra={
            <Button type="primary" icon={<PlusOutlined />} href="/vouchers/new">
              Add Voucher
            </Button>
          }
        />
      ) : (
        <DataTable columns={columns} data={data ?? []} />
      )}
    </div>
  );
}