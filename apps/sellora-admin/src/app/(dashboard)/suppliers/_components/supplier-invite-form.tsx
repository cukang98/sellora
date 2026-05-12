"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { App, Button, Card, Form, Input, Select, Space } from "antd";
import { SendOutlined } from "@ant-design/icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { suppliersService } from "@/services/suppliers";
import {
  ImageUploadField,
  type ImageUploadItem,
  uploadImageItems,
} from "@/components/image-upload-field";

type SupplierInviteValues = {
  companyName: string;
  email: string;
  name?: string;
  deliveryOptions?: string[];
  countryCode?: string;
  contactNumber?: string;
};

const deliveryOptions = ["pickup", "local-delivery", "standard-shipping", "express-shipping"];

export function SupplierInviteForm() {
  const [profileImages, setProfileImages] = useState<ImageUploadItem[]>([]);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  const inviteSupplier = useMutation({
    mutationFn: async (values: SupplierInviteValues) => {
      const [profileImageUrl] = await uploadImageItems(profileImages);

      return suppliersService.invite({
        companyName: values.companyName.trim(),
        email: values.email.trim(),
        name: values.name?.trim() || undefined,
        profileImageUrl,
        deliveryOptions: values.deliveryOptions,
        countryCode: values.countryCode?.trim() || undefined,
        contactNumber: values.contactNumber?.trim() || undefined,
      });
    },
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
        initialValues={{
          companyName: "",
          email: "",
          name: "",
          deliveryOptions: ["standard-shipping"],
          countryCode: "",
          contactNumber: "",
        }}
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

        <ImageUploadField
          value={profileImages}
          onChange={setProfileImages}
          disabled={inviteSupplier.isPending}
          maxItems={1}
          title="Supplier profile image"
          description="Drop an image or click to upload. It uploads when the supplier is invited."
        />

        <div className="grid gap-4 lg:grid-cols-2">
          <Form.Item label="Country code" name="countryCode">
            <Input placeholder="+60" />
          </Form.Item>

          <Form.Item label="Contact number" name="contactNumber">
            <Input placeholder="123456789" />
          </Form.Item>
        </div>

        <Form.Item label="Delivery options" name="deliveryOptions">
          <Select
            mode="tags"
            placeholder="Select or type delivery options"
            options={deliveryOptions.map((option) => ({ value: option, label: option }))}
          />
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
