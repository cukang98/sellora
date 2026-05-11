"use client";

import { useRouter } from "next/navigation";
import { App, Button, Card, Form, Input, Select, Space } from "antd";
import { UserAddOutlined } from "@ant-design/icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usersService } from "@/services/users";

type UserFormValues = {
  email: string;
  name?: string;
  role: string;
};

export function UserForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  const createUser = useMutation({
    mutationFn: (values: UserFormValues) =>
      usersService.create({
        email: values.email.trim(),
        name: values.name?.trim() || undefined,
        role: values.role,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["users"] });
      message.success("User created");
      router.push("/users");
    },
    onError: (error) => {
      message.error(error instanceof Error ? error.message : "Failed to create user");
    },
  });

  return (
    <Card>
      <Form<UserFormValues>
        layout="vertical"
        initialValues={{ email: "", name: "", role: "customer" }}
        onFinish={(values) => createUser.mutate(values)}
      >
        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: "Enter an email address" },
            { type: "email", message: "Enter a valid email address" },
          ]}
        >
          <Input placeholder="user@sellora.test" />
        </Form.Item>

        <Form.Item label="Name" name="name">
          <Input placeholder="Full name" />
        </Form.Item>

        <Form.Item label="Role" name="role">
          <Select
            options={[
              { value: "customer", label: "Customer" },
              { value: "supplier", label: "Supplier" },
              { value: "admin", label: "Admin" },
            ]}
          />
        </Form.Item>

        <Space>
          <Button onClick={() => router.push("/users")}>Cancel</Button>
          <Button
            type="primary"
            htmlType="submit"
            icon={<UserAddOutlined />}
            loading={createUser.isPending}
          >
            Add User
          </Button>
        </Space>
      </Form>
    </Card>
  );
}
