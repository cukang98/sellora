"use client";

import { Alert, Typography } from "antd";

type FieldProps = {
  label: string;
  children: React.ReactNode;
  hint?: string;
};

export function Field({ label, children, hint }: FieldProps) {
  return (
    <label className="block">
      <Typography.Text strong>{label}</Typography.Text>
      <div className="mt-1.5">{children}</div>
      {hint && (
        <Typography.Text type="secondary" style={{ display: "block", marginTop: 4 }}>
          {hint}
        </Typography.Text>
      )}
    </label>
  );
}

export function FormError({ message }: { message?: string | null }) {
  if (!message) return null;

  return <Alert type="error" showIcon message={message} />;
}
