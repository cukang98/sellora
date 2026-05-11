"use client";

import { useRouter } from "next/navigation";
import { App, Button, Card, Form, Input, Space } from "antd";
import { SendOutlined } from "@ant-design/icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { suppliersService } from "@/services/suppliers";

type SupplierInviteValues = {
  companyName: string;
  email: string;
  name?: string;
};

export function SupplierInviteForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  const inviteSupplier = useMutation({
    mutationFn: (values: SupplierInviteValues) =>
      suppliersService.invite({
        companyName: values.companyName.trim(),
        email: values.email.trim(),
        name: values.name?.trim() || undefined,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      message.success("Supplier invited");
      router.push("/suppliers");
    },
    onError: (error) => {
      message.error(error instanceof Error ? error.message : "Failed to invite supplier");
    },
  });

  return (
    <Card>
      <Form<SupplierInviteValues>
        layout="vertical"
        initialValues={{ companyName: "", email: "", name: "" }}
        onFinish={(values) => inviteSupplier.mutate(values)}
      >
        <Form.Item
          label="Company"
          name="companyName"
          rules={[{ required: true, message: "Enter the supplier company" }]}
        >
          <Input placeholder="Fresh Farms Co." />
        </Form.Item>

        <Form.Item
          label="Owner email"
          name="email"
          rules={[
            { required: true, message: "Enter the owner email" },
            { type: "email", message: "Enter a valid email address" },
          ]}
        >
          <Input placeholder="owner@supplier.test" />
        </Form.Item>

        <Form.Item label="Owner name" name="name">
          <Input placeholder="Owner name" />
        </Form.Item>

        <Space>
          <Button onClick={() => router.push("/suppliers")}>Cancel</Button>
          <Button
            type="primary"
            htmlType="submit"
            icon={<SendOutlined />}
            loading={inviteSupplier.isPending}
          >
            Invite Supplier
          </Button>
        </Space>
      </Form>
    </Card>
  );
}
