"use client";

import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import {
  DeleteOutlined,
  LinkOutlined,
  LoadingOutlined,
  PictureOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { Alert, Button, Card, Empty, Image, Input, Space, Typography } from "antd";
import { uploadProductImage } from "@/lib/cloudinary-upload";

type PendingUpload = {
  id: string;
  name: string;
  previewUrl: string;
};

type ProductImageUploaderProps = {
  value: string[];
  onChange: (images: string[]) => void;
  onUploadingChange?: (isUploading: boolean) => void;
  disabled?: boolean;
};

const maxImageSize = 10 * 1024 * 1024;

export function ProductImageUploader({
  value,
  onChange,
  onUploadingChange,
  disabled = false,
}: ProductImageUploaderProps) {
  const [urlInput, setUrlInput] = useState("");
  const [pendingUploads, setPendingUploads] = useState<PendingUpload[]>([]);
  const [error, setError] = useState<string | null>(null);
  const isUploading = pendingUploads.length > 0;

  const canAddUrl = useMemo(() => urlInput.trim().length > 0, [urlInput]);

  useEffect(() => {
    onUploadingChange?.(isUploading);
  }, [isUploading, onUploadingChange]);

  async function uploadFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);

    event.target.value = "";

    if (files.length === 0) return;

    const imageFiles = files.filter((file) => file.type.startsWith("image/"));
    const oversized = imageFiles.find((file) => file.size > maxImageSize);

    if (imageFiles.length !== files.length) {
      setError("Only image files can be uploaded.");

      return;
    }

    if (oversized) {
      setError("Images must be 10MB or smaller.");

      return;
    }

    setError(null);

    const uploadedUrls: string[] = [];

    await Promise.all(
      imageFiles.map(async (file) => {
        const pending: PendingUpload = {
          id: crypto.randomUUID(),
          name: file.name,
          previewUrl: URL.createObjectURL(file),
        };

        setPendingUploads((current) => [...current, pending]);

        try {
          const uploadedUrl = await uploadProductImage(file);

          uploadedUrls.push(uploadedUrl);
          onChange([...value, ...uploadedUrls]);
        } catch (uploadError) {
          setError(getErrorMessage(uploadError));
        } finally {
          URL.revokeObjectURL(pending.previewUrl);
          setPendingUploads((current) =>
            current.filter((item) => item.id !== pending.id),
          );
        }
      }),
    );
  }

  async function addImageUrl() {
    const sourceUrl = urlInput.trim();

    if (!sourceUrl) return;

    setError(null);

    const pending: PendingUpload = {
      id: crypto.randomUUID(),
      name: sourceUrl,
      previewUrl: sourceUrl,
    };

    setPendingUploads((current) => [...current, pending]);

    try {
      const uploadedUrl = await uploadProductImage(sourceUrl);

      onChange([...value, uploadedUrl]);
      setUrlInput("");
    } catch (uploadError) {
      setError(getErrorMessage(uploadError));
    } finally {
      setPendingUploads((current) =>
        current.filter((item) => item.id !== pending.id),
      );
    }
  }

  function removeImage(imageUrl: string) {
    onChange(value.filter((item) => item !== imageUrl));
  }

  const hasImages = value.length > 0 || pendingUploads.length > 0;

  return (
    <Space direction="vertical" size={12} style={{ width: "100%" }}>
      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary-50 p-2.5 text-primary-600">
              <PictureOutlined />
            </div>
            <div>
              <Typography.Text strong>
                Upload product images
              </Typography.Text>
              <Typography.Text type="secondary" style={{ display: "block" }}>
                Select multiple images or import a remote image URL.
              </Typography.Text>
            </div>
          </div>
          <Button
            icon={<UploadOutlined />}
            disabled={disabled || isUploading}
            onClick={() => document.getElementById("product-image-input")?.click()}
          >
            Choose files
          </Button>
          <input
            id="product-image-input"
            multiple
            accept="image/*"
            type="file"
            disabled={disabled || isUploading}
            onChange={uploadFiles}
            className="sr-only"
          />
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Input
            aria-label="Remote image URL"
            type="url"
            value={urlInput}
            disabled={disabled || isUploading}
            onChange={(event) => setUrlInput(event.target.value)}
            prefix={<LinkOutlined />}
            placeholder="https://example.com/product.jpg"
          />
          <Button
            disabled={disabled || isUploading || !canAddUrl}
            onClick={addImageUrl}
            icon={isUploading ? <LoadingOutlined /> : undefined}
          >
            Add URL
          </Button>
        </div>
      </Card>

      {error && <Alert type="error" showIcon message={error} />}

      {hasImages ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {value.map((imageUrl) => (
            <div
              key={imageUrl}
              className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-white"
            >
              <Image
                src={imageUrl}
                alt="Uploaded product preview"
                preview={false}
                height="100%"
                width="100%"
                style={{ objectFit: "cover" }}
              />
              <Button
                aria-label="Remove image"
                shape="circle"
                icon={<DeleteOutlined />}
                disabled={disabled}
                onClick={() => removeImage(imageUrl)}
                className="absolute right-2 top-2"
              />
            </div>
          ))}
          {pendingUploads.map((upload) => (
            <div
              key={upload.id}
              className="relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-white"
            >
              <Image
                src={upload.previewUrl}
                alt={`${upload.name} upload preview`}
                preview={false}
                height="100%"
                width="100%"
                style={{ objectFit: "cover", opacity: 0.6 }}
              />
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900/20">
                <LoadingOutlined style={{ color: "white", fontSize: 24 }} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No product images yet" />
      )}
    </Space>
  );
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Failed to upload image";
}
