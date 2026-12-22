import { api } from "@/axios/axios";

export type AttributeType = "text" | "color" | "image";

export interface AttributeTerm {
  _id?: string;
  label: string;
  slug?: string;
  colorHex?: string;
  imageUrl?: string;
  publicId?: string;
}

export interface GlobalAttribute {
  _id: string;
  name: string;
  slug: string;
  type: AttributeType;
  terms: AttributeTerm[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateAttributePayload {
  name: string;
  slug?: string;
  type: AttributeType;
  terms: AttributeTerm[];
}

export const getAllAttributes = async (): Promise<GlobalAttribute[]> => {
  const { data } = await api.get<{ attributes: GlobalAttribute[] }>(
    "/api/attributes",
  );
  return data.attributes;
};

export const createAttribute = async (
  payload: CreateAttributePayload,
): Promise<GlobalAttribute> => {
  const { data } = await api.post<{
    message: string;
    attribute: GlobalAttribute;
  }>("/api/attributes", payload);
  return data.attribute;
};

export const updateAttribute = async (
  id: string,
  payload: Partial<CreateAttributePayload>,
): Promise<GlobalAttribute> => {
  const { data } = await api.patch<{
    message: string;
    attribute: GlobalAttribute;
  }>(`/api/attributes/${id}`, payload);
  return data.attribute;
};

export const addAttributeTerm = async (
  attributeId: string,
  term: Omit<AttributeTerm, "_id" | "slug">,
): Promise<GlobalAttribute> => {
  const { data } = await api.post<{
    message: string;
    attribute: GlobalAttribute;
  }>(`/api/attributes/${attributeId}/terms`, term);
  return data.attribute;
};

export const deleteAttribute = async (id: string): Promise<void> => {
  await api.delete(`/api/attributes/${id}`);
};

export const getPublicAttributes = async (): Promise<GlobalAttribute[]> => {
  const baseUrl =
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    "http://localhost:5000";

  try {
    const res = await fetch(`${baseUrl}/api/attributes`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { attributes: GlobalAttribute[] };
    return data.attributes ?? [];
  } catch {
    return [];
  }
};
