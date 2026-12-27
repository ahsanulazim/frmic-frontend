import { api } from "@/axios/axios";
import type { MetaTrackingContext } from "@/lib/metaPixel";
import type { ContactFormValues } from "@/schema/contactSchema";

export interface SubmitContactPayload extends ContactFormValues {
  turnstileToken: string;
  metaTracking?: MetaTrackingContext;
}

export interface SubmitContactResponse {
  message: string;
  contact: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    subject: string;
    createdAt: string;
  };
}

export const submitContactMessage = async (
  payload: SubmitContactPayload,
): Promise<SubmitContactResponse> => {
  const { data } = await api.post<SubmitContactResponse>(
    "/api/contact",
    payload,
  );
  return data;
};
