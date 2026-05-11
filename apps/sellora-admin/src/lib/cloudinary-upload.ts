"use client";

type CloudinaryUploadResponse = {
  secure_url?: string;
  url?: string;
  error?: { message?: string };
};

const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const uploadPreset = "product_upload";

export async function uploadProductImage(source: File | string): Promise<string> {
  if (!cloudName || !uploadPreset) {
    throw new Error(
      "Cloudinary is not configured. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET.",
    );
  }

  const formData = new FormData();

  formData.append("upload_preset", uploadPreset);
  formData.append("file", source);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: formData,
  });
  const payload = (await response.json()) as CloudinaryUploadResponse;

  if (!response.ok) {
    throw new Error(payload.error?.message ?? "Failed to upload image");
  }

  const imageUrl = payload.secure_url ?? payload.url;

  if (!imageUrl) {
    throw new Error("Upload succeeded but did not return an image URL");
  }

  return imageUrl;
}
