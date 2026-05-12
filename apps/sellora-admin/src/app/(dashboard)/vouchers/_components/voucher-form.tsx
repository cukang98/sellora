"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { App, Button, Card, Divider, Form, Input, InputNumber, Select, Space, Switch } from "antd";
import { SaveOutlined } from "@ant-design/icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Voucher } from "@sellora/api-client";
import { vouchersService } from "@/services/vouchers";

type VoucherFormValues = {
  code: string;
  description?: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minPurchase?: number;
  maxDiscount?: number;
  validFrom?: string;
  validUntil?: string;
  usageLimit?: number;
  isActive: boolean;
};

type VoucherFormProps = {
  voucher?: Voucher;
};

export function VoucherForm({ voucher }: VoucherFormProps) {
  const [form] = Form.useForm<VoucherFormValues>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  useEffect(() => {
    if (voucher) {
      form.setFieldsValue({
        code: voucher.code,
        description: voucher.description ?? undefined,
        discountType: voucher.discountType as "percentage" | "fixed",
        discountValue: Number(voucher.discountValue),
        minPurchase: voucher.minPurchase ? Number(voucher.minPurchase) : undefined,
        maxDiscount: voucher.maxDiscount ? Number(voucher.maxDiscount) : undefined,
        validFrom: voucher.validFrom?.slice(0, 10),
        validUntil: voucher.validUntil?.slice(0, 10),
        usageLimit: voucher.usageLimit ?? undefined,
        isActive: voucher.isActive,
      });
    }
  }, [form, voucher]);

  useEffect(() => {
    if (!voucher) {
      form.setFieldsValue({
        discountType: "percentage",
        isActive: true,
      });
    }
  }, [form, voucher]);

  const saveVoucher = useMutation({
    mutationFn: async (values: VoucherFormValues) => {
      const payload = {
        code: values.code.trim().toUpperCase(),
        description: values.description?.trim() || undefined,
        discountType: values.discountType,
        discountValue: values.discountValue,
        minPurchase: values.minPurchase,
        maxDiscount: values.maxDiscount,
        validFrom: values.validFrom || undefined,
        validUntil: values.validUntil || undefined,
        usageLimit: values.usageLimit,
        isActive: values.isActive,
      };

      if (voucher) {
        return vouchersService.update(voucher.id, payload);
      }

      return vouchersService.create(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["vouchers"] });
      message.success(voucher ? "Voucher updated" : "Voucher created");
      router.push("/vouchers");
    },
    onError: (error) => {
      message.error(error instanceof Error ? error.message : "Failed to save voucher");
    },
  });

  return (
    <Card>
      <Form<VoucherFormValues>
        form={form}
        layout="vertical"
        initialValues={{
          discountType: "percentage",
          discountValue: 0,
          isActive: true,
        }}
        onFinish={(values) => saveVoucher.mutate(values)}
      >
        <Card title="Voucher Details">
          <div className="grid gap-4 lg:grid-cols-2">
            <Form.Item
              label="Code"
              name="code"
              rules={[{ required: true, message: "Enter a voucher code" }]}
            >
              <Input placeholder="SAVE20" style={{ textTransform: "uppercase" }} />
            </Form.Item>

            <Form.Item label="Active" name="isActive" valuePropName="checked">
              <Switch />
            </Form.Item>
          </div>

          <Form.Item label="Description" name="description">
            <Input.TextArea rows={2} placeholder="Optional description for this voucher" />
          </Form.Item>
        </Card>

        <Card title="Discount Settings">
          <div className="grid gap-4 lg:grid-cols-2">
            <Form.Item
              label="Discount Type"
              name="discountType"
              rules={[{ required: true, message: "Select discount type" }]}
            >
              <Select
                options={[
                  { value: "percentage", label: "Percentage" },
                  { value: "fixed", label: "Fixed Amount" },
                ]}
              />
            </Form.Item>

            <Form.Item
              label="Discount Value"
              name="discountValue"
              rules={[{ required: true, message: "Enter discount value" }]}
            >
              <InputNumber
                min={0}
                step={0.01}
                precision={2}
                style={{ width: "100%" }}
                addonAfter={form.getFieldValue("discountType") === "percentage" ? "%" : "$"}
              />
            </Form.Item>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Form.Item label="Minimum Purchase" name="minPurchase">
              <InputNumber
                min={0}
                step={0.01}
                precision={2}
                style={{ width: "100%" }}
                prefix="$"
              />
            </Form.Item>

            <Form.Item label="Maximum Discount" name="maxDiscount">
              <InputNumber
                min={0}
                step={0.01}
                precision={2}
                style={{ width: "100%" }}
                prefix="$"
              />
            </Form.Item>
          </div>
        </Card>

        <Card title="Validity Period">
          <div className="grid gap-4 lg:grid-cols-2">
            <Form.Item label="Valid From" name="validFrom">
              <Input type="date" />
            </Form.Item>

            <Form.Item label="Valid Until" name="validUntil">
              <Input type="date" />
            </Form.Item>
          </div>

          <Form.Item label="Usage Limit" name="usageLimit">
            <InputNumber min={0} placeholder="Leave empty for unlimited" style={{ width: "100%" }} />
          </Form.Item>
        </Card>

        <Divider />

        <Space>
          <Button onClick={() => router.push("/vouchers")}>Cancel</Button>
          <Button
            type="primary"
            htmlType="submit"
            icon={<SaveOutlined />}
            loading={saveVoucher.isPending}
          >
            {saveVoucher.isPending ? "Saving..." : voucher ? "Save Voucher" : "Create Voucher"}
          </Button>
        </Space>
      </Form>
    </Card>
  );
}