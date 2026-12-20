import axios from "axios";
import { api } from "@/axios/axios";
import type { ProductFormOutput } from "@/schema/productSchema";

export interface CloudinarySignatureResponse {
  signature: string;
  timestamp: number;
  folder: string;
  cloudName: string;
  apiKey: string;
}

export interface UploadedImageResult {
  url: string;
  publicId: string;
}

export interface ProductResponse {
  message: string;
  product: ProductFormOutput & {
    _id: string;
    createdAt: string;
    updatedAt: string;
  };
}

/**
 * Compress and convert an image file to WebP in the browser before uploading.
 */
export const compressImageToWebP = async (
  file: File,
  maxDimension = 1800,
  quality = 0.85,
): Promise<File> => {
  if (!file.type.startsWith("image/") || file.type === "image/gif") {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > maxDimension || height > maxDimension) {
        if (width >= height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, "");
          const webpFile = new File([blob], `${baseName}.webp`, {
            type: "image/webp",
          });
          resolve(webpFile.size < file.size ? webpFile : file);
        },
        "image/webp",
        quality,
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
};

export const uploadImageToCloudinary = async (
  file: File,
  options?: {
    folder?: string;
    compress?: boolean;
    onProgress?: (percent: number) => void;
  },
): Promise<UploadedImageResult> => {
  const folder = options?.folder ?? "frmic/products";
  const shouldCompress = options?.compress ?? true;

  const fileToUpload = shouldCompress ? await compressImageToWebP(file) : file;

  const { data: sig } = await api.post<CloudinarySignatureResponse>(
    "/api/upload/cloudinary-signature",
    { folder },
  );

  const formData = new FormData();
  formData.append("file", fileToUpload);
  formData.append("api_key", sig.apiKey);
  formData.append("timestamp", String(sig.timestamp));
  formData.append("signature", sig.signature);
  formData.append("folder", sig.folder);

  const uploadUrl = `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`;
  const { data } = await axios.post<{
    secure_url: string;
    public_id: string;
  }>(uploadUrl, formData, {
    onUploadProgress: (evt) => {
      if (evt.total && options?.onProgress) {
        options.onProgress(Math.round((evt.loaded * 100) / evt.total));
      }
    },
  });

  return {
    url: data.secure_url,
    publicId: data.public_id,
  };
};

export const deleteCloudinaryImage = async (publicId: string) => {
  const { data } = await api.post("/api/upload/cloudinary-delete", {
    publicId,
  });
  return data;
};

export const checkSlugAvailability = async (
  slug: string,
  excludeId?: string,
): Promise<{ slug: string; available: boolean }> => {
  const { data } = await api.get<{ slug: string; available: boolean }>(
    "/api/products/check-slug",
    {
      params: { slug, ...(excludeId ? { excludeId } : {}) },
    },
  );
  return data;
};

export const createProduct = async (
  payload: ProductFormOutput,
): Promise<ProductResponse> => {
  const { data } = await api.post<ProductResponse>("/api/products", payload);
  return data;
};

export const updateProduct = async (
  id: string,
  payload: Partial<ProductFormOutput>,
): Promise<ProductResponse> => {
  const { data } = await api.patch<ProductResponse>(
    `/api/products/${id}`,
    payload,
  );
  return data;
};
