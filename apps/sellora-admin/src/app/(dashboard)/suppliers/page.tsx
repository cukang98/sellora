"use client";

import { useMemo, useState } from "react";
import {
  App,
  Avatar,
  Button,
  Descriptions,
  Drawer,
  Form,
  Input,
  Select,
  Space,
  Typography,
} from "antd";
import {
  CheckOutlined,
  EditOutlined,
  EyeOutlined,
  PlusOutlined,
  StopOutlined,
} from "@ant-design/icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { suppliersService } from "@/services/suppliers";
import type { Supplier } from "@sellora/api-client";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";
import { FormError } from "@/components/form-controls";
import {
  createExistingImageItems,
  ImageUploadField,
  type ImageUploadItem,
  uploadImageItems,
} from "@/components/image-upload-field";

type SupplierProfileValues = {
  companyName: string;
  deliveryOptions?: string[];
  countryCode?: string;
  contactNumber?: string;
};

const deliveryOptions = ["pickup", "local-delivery", "standard-shipping", "express-shipping"];

export default function SuppliersPage() {
  const [form] = Form.useForm<SupplierProfileValues>();
  const queryClient = useQueryClient();
  const { message } = App.useApp();
  const [viewingSupplier, setViewingSupplier] = useState<Supplier | null>(null);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [profileImages, setProfileImages] = useState<ImageUploadItem[]>([]);

  const { data, error, isPending } = useQuery<Supplier[], Error>({
    queryKey: ["suppliers"],
    queryFn: () => suppliersService.list(),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      suppliersService.updateStatus(id, status),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      message.success("Supplier status updated");
    },
    onError: (statusError) => {
      message.error(
        statusError instanceof Error ? statusError.message : "Failed to update supplier status",
      );
    },
  });

  const updateProfile = useMutation({
    mutationFn: async ({ id, values }: { id: string; values: SupplierProfileValues }) => {
      const [profileImageUrl] = await uploadImageItems(profileImages);

      return suppliersService.update(id, {
        companyName: values.companyName.trim(),
        profileImageUrl,
        deliveryOptions: values.deliveryOptions ?? [],
        countryCode: values.countryCode?.trim() || undefined,
        contactNumber: values.contactNumber?.trim() || undefined,
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      message.success("Supplier profile updated");
      setEditingSupplier(null);
    },
    onError: (profileError) => {
      message.error(
        profileError instanceof Error ? profileError.message : "Failed to update supplier profile",
      );
    },
  });

  function openEditSupplier(supplier: Supplier) {
    setEditingSupplier(supplier);
    form.setFieldsValue({
      companyName: supplier.companyName,
      deliveryOptions: supplier.deliveryOptions,
      countryCode: supplier.countryCode ?? undefined,
      contactNumber: supplier.contactNumber ?? undefined,
    });
    setProfileImages(createExistingImageItems([supplier.profileImageUrl]));
  }

  const columns = useMemo(
    () => [
      {
        key: "company",
        header: "Company",
        render: (item: Supplier) => (
          <Space size={12}>
            <Avatar shape="square" src={item.profileImageUrl ?? undefined}>
              {item.companyName[0]}
            </Avatar>
            <div>
              <Typography.Text strong>{item.companyName}</Typography.Text>
              <Typography.Text type="secondary" style={{ display: "block" }}>
                {item.user?.name ?? "-"}
              </Typography.Text>
            </div>
          </Space>
        ),
      },
      {
        key: "email",
        header: "Email",
        render: (item: Supplier) => item.user?.email ?? "-",
      },
      {
        key: "contact",
        header: "Contact",
        render: (item: Supplier) =>
          item.contactNumber ? `${item.countryCode ?? ""} ${item.contactNumber}` : "-",
      },
      {
        key: "status",
        header: "Status",
        render: (item: Supplier) => <StatusBadge status={item.status} />,
      },
      {
        key: "joined",
        header: "Joined",
        render: (item: Supplier) => new Date(item.createdAt).toISOString().slice(0, 10),
      },
      {
        key: "actions",
        header: "",
        render: (item: Supplier) => (
          <Space wrap>
            {item.status === "pending" && (
              <>
                <Button
                  size="small"
                  type="primary"
                  icon={<CheckOutlined />}
                  loading={updateStatus.isPending}
                  onClick={() => updateStatus.mutate({ id: item.id, status: "active" })}
                >
                  Approve
                </Button>
                <Button
                  size="small"
                  danger
                  icon={<StopOutlined />}
                  disabled={updateStatus.isPending}
                  onClick={() => updateStatus.mutate({ id: item.id, status: "rejected" })}
                >
                  Reject
                </Button>
              </>
            )}
            <Button
              size="small"
              type="link"
              icon={<EyeOutlined />}
              onClick={() => setViewingSupplier(item)}
            >
              View
            </Button>
            <Button
              size="small"
              type="link"
              icon={<EditOutlined />}
              onClick={() => openEditSupplier(item)}
            >
              Edit
            </Button>
          </Space>
        ),
      },
    ],
    [updateStatus],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Suppliers"
        description="Manage marketplace suppliers and approvals"
        action={
          <Button type="primary" icon={<PlusOutlined />} href="/suppliers/invite">
            Invite Supplier
          </Button>
        }
      />

      <FormError message={error?.message ?? updateStatus.error?.message} />

      {isPending ? (
        <DataTable columns={columns} data={[]} emptyMessage="Loading suppliers..." />
      ) : (
        <DataTable columns={columns} data={data ?? []} />
      )}

      <Drawer
        title="Supplier Details"
        open={Boolean(viewingSupplier)}
        onClose={() => setViewingSupplier(null)}
        size={520}
      >
        {viewingSupplier && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Company">{viewingSupplier.companyName}</Descriptions.Item>
            <Descriptions.Item label="Profile image">
              {viewingSupplier.profileImageUrl ? (
                <Avatar shape="square" src={viewingSupplier.profileImageUrl} size={48} />
              ) : (
                "-"
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Owner">{viewingSupplier.user?.name ?? "-"}</Descriptions.Item>
            <Descriptions.Item label="Email">
              {viewingSupplier.user?.email ?? "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <StatusBadge status={viewingSupplier.status} />
            </Descriptions.Item>
            <Descriptions.Item label="Products">
              {viewingSupplier._count?.products ?? 0}
            </Descriptions.Item>
            <Descriptions.Item label="Delivery">
              {viewingSupplier.deliveryOptions.length > 0
                ? viewingSupplier.deliveryOptions.join(", ")
                : "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Contact">
              {viewingSupplier.contactNumber
                ? `${viewingSupplier.countryCode ?? ""} ${viewingSupplier.contactNumber}`
                : "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Joined">
              {new Date(viewingSupplier.createdAt).toLocaleString()}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>

      <Drawer
        title="Edit Supplier Profile"
        open={Boolean(editingSupplier)}
        onClose={() => setEditingSupplier(null)}
        size={520}
      >
        <Form<SupplierProfileValues>
          form={form}
          layout="vertical"
          onFinish={(values) => {
            if (editingSupplier) {
              updateProfile.mutate({ id: editingSupplier.id, values });
            }
          }}
        >
          <Form.Item
            label="Company"
            name="companyName"
            rules={[{ required: true, message: "Enter the supplier company" }]}
          >
            <Input />
          </Form.Item>

          <ImageUploadField
            value={profileImages}
            onChange={setProfileImages}
            disabled={updateProfile.isPending}
            maxItems={1}
            title="Supplier profile image"
            description="Drop an image or click to upload. It uploads when the profile is saved."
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
              options={deliveryOptions.map((option) => ({ value: option, label: option }))}
            />
          </Form.Item>

          <Space>
            <Button onClick={() => setEditingSupplier(null)}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={updateProfile.isPending}>
              Save Profile
            </Button>
          </Space>
        </Form>
      </Drawer>
    </div>
  );
}
