"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  DeleteOutlined,
  HolderOutlined,
  LinkOutlined,
  PictureOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { Alert, Button, Empty, Image, Input, Space, Tag, Typography, Upload } from "antd";
import type { UploadProps } from "antd";
import { uploadProductImage } from "@/lib/cloudinary-upload";

export type ImageUploadItem = {
  id: string;
  name: string;
  previewUrl: string;
  source: "existing" | "file" | "remote-url";
  file?: File;
};

type ImageUploadFieldProps = {
  value: ImageUploadItem[];
  onChange: (items: ImageUploadItem[]) => void;
  disabled?: boolean;
  maxItems?: number;
  title?: string;
  description?: string;
};

const maxImageSize = 10 * 1024 * 1024;

export function createExistingImageItems(urls: (string | null | undefined)[]): ImageUploadItem[] {
  return urls.filter(Boolean).map((url) => ({
    id: `existing-${url}`,
    name: String(url).split("/").pop() ?? "Image",
    previewUrl: String(url),
    source: "existing",
  }));
}

export async function uploadImageItems(items: ImageUploadItem[]): Promise<string[]> {
  const uploaded = await Promise.all(
    items.map((item) => {
      if (item.source === "existing") {
        return item.previewUrl;
      }

      return uploadProductImage(item.file ?? item.previewUrl);
    }),
  );

  return uploaded;
}

export function ImageUploadField({
  value,
  onChange,
  disabled = false,
  maxItems,
  title = "Images",
  description = "Drag images here or click to upload. Preview and order before saving.",
}: ImageUploadFieldProps) {
  const [urlInput, setUrlInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const itemsRef = useRef(value);
  const canAddMore = maxItems ? value.length < maxItems : true;

  const uploadProps: UploadProps = useMemo(
    () => ({
      accept: "image/*",
      multiple: maxItems !== 1,
      showUploadList: false,
      disabled: disabled || !canAddMore,
      beforeUpload: (file) => {
        addFiles([file as File]);

        return false;
      },
    }),
    [canAddMore, disabled, maxItems, value],
  );

  useEffect(() => {
    itemsRef.current = value;
  }, [value]);

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => {
        if (item.source === "file") {
          URL.revokeObjectURL(item.previewUrl);
        }
      });
    };
  }, []);

  function addFiles(files: File[]) {
    const imageFiles = files.filter((file) => file.type.startsWith("image/"));
    const oversized = imageFiles.find((file) => file.size > maxImageSize);

    if (imageFiles.length !== files.length) {
      setError("Only image files can be added.");

      return;
    }

    if (oversized) {
      setError("Images must be 10MB or smaller.");

      return;
    }

    const slots = maxItems ? Math.max(maxItems - value.length, 0) : imageFiles.length;
    const nextItems = imageFiles.slice(0, slots).map((file) => ({
      id: crypto.randomUUID(),
      name: file.name,
      previewUrl: URL.createObjectURL(file),
      source: "file" as const,
      file,
    }));

    setError(null);
    onChange(maxItems === 1 ? nextItems : [...value, ...nextItems]);
  }

  function addRemoteUrl() {
    const sourceUrl = urlInput.trim();

    if (!sourceUrl || !canAddMore) return;

    const item: ImageUploadItem = {
      id: crypto.randomUUID(),
      name: sourceUrl,
      previewUrl: sourceUrl,
      source: "remote-url",
    };

    setError(null);
    setUrlInput("");
    onChange(maxItems === 1 ? [item] : [...value, item]);
  }

  function removeItem(itemId: string) {
    const item = value.find((current) => current.id === itemId);

    if (item?.source === "file") {
      URL.revokeObjectURL(item.previewUrl);
    }

    onChange(value.filter((current) => current.id !== itemId));
  }

  function moveItem(sourceId: string, targetId: string) {
    if (sourceId === targetId) return;

    const sourceIndex = value.findIndex((item) => item.id === sourceId);
    const targetIndex = value.findIndex((item) => item.id === targetId);

    if (sourceIndex < 0 || targetIndex < 0) return;

    const nextItems = [...value];
    const [sourceItem] = nextItems.splice(sourceIndex, 1);

    if (!sourceItem) return;

    nextItems.splice(targetIndex, 0, sourceItem);
    onChange(nextItems);
  }

  return (
    <Space orientation="vertical" size={12} style={{ width: "100%" }}>
      <Upload.Dragger {...uploadProps}>
        <Space orientation="vertical" size={8} style={{ width: "100%" }}>
          <PictureOutlined style={{ color: "#8b5a2b", fontSize: 28 }} />
          <Typography.Text strong>{title}</Typography.Text>
          <Typography.Text type="secondary">{description}</Typography.Text>
          <Button icon={<UploadOutlined />} disabled={disabled || !canAddMore}>
            Choose images
          </Button>
        </Space>
      </Upload.Dragger>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          aria-label="Remote image URL"
          type="url"
          value={urlInput}
          disabled={disabled || !canAddMore}
          onChange={(event) => setUrlInput(event.target.value)}
          prefix={<LinkOutlined />}
          placeholder="https://example.com/image.jpg"
        />
        <Button disabled={disabled || !urlInput.trim() || !canAddMore} onClick={addRemoteUrl}>
          Add URL
        </Button>
      </div>

      {error && <Alert type="error" showIcon message={error} />}

      {value.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {value.map((item, index) => (
            <div
              key={item.id}
              draggable={!disabled && value.length > 1}
              onDragStart={() => setDraggingId(item.id)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => {
                if (draggingId) {
                  moveItem(draggingId, item.id);
                  setDraggingId(null);
                }
              }}
              className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-white"
            >
              <Image
                src={item.previewUrl}
                alt={`${item.name} preview`}
                preview={false}
                height="100%"
                width="100%"
                style={{ objectFit: "cover" }}
              />
              <div className="absolute left-2 top-2 flex gap-1">
                {index === 0 && <Tag color="green">Cover</Tag>}
                {item.source !== "existing" && <Tag color="blue">Pending</Tag>}
              </div>
              {value.length > 1 && (
                <div className="absolute bottom-2 left-2 rounded-md bg-white/90 px-2 py-1 text-slate-600">
                  <HolderOutlined />
                </div>
              )}
              <Button
                aria-label="Remove image"
                shape="circle"
                icon={<DeleteOutlined />}
                disabled={disabled}
                onClick={() => removeItem(item.id)}
                className="absolute right-2 top-2"
              />
            </div>
          ))}
        </div>
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No images yet" />
      )}
    </Space>
  );
}
