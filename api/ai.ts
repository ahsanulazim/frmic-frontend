import { api } from "@/axios/axios";

export type AiFeatureContext = "blog" | "product" | "general";

export interface AiClarifyQuestion {
  id: string;
  question: string;
  options: string[];
  placeholder: string;
}

export interface AiClarifyResponse {
  needsClarification: boolean;
  detectedIntent: string;
  questions: AiClarifyQuestion[];
  suggestions: string[];
}

export interface AiGeneratedBlogDraft {
  title: string;
  slugSuggestion: string;
  excerpt: string;
  content: string;
  tags: string[];
  suggestedCategoryName: string;
  seo: {
    metaTitle: string;
    metaDescription: string;
  };
}

export const clarifyAiPrompt = async (payload: {
  prompt: string;
  feature?: AiFeatureContext;
}): Promise<AiClarifyResponse> => {
  const { data } = await api.post<AiClarifyResponse>("/api/ai/clarify", payload);
  return data;
};

export const generateAiBlogDraft = async (payload: {
  prompt: string;
  answers?: Array<{ question: string; answer: string }>;
  tone?: string;
  language?: string;
  length?: string;
  includeStoreContext?: boolean;
}): Promise<AiGeneratedBlogDraft> => {
  const { data } = await api.post<{ draft: AiGeneratedBlogDraft }>(
    "/api/ai/blog/generate",
    payload,
  );
  return data.draft;
};

export const improveAiBlogContent = async (payload: {
  content: string;
  action: "rewrite" | "expand" | "shorten" | "fix_grammar";
  instructions?: string;
}): Promise<string> => {
  const { data } = await api.post<{ content: string }>(
    "/api/ai/blog/improve",
    payload,
  );
  return data.content;
};

export const generateAiBlogSeo = async (payload: {
  title: string;
  content: string;
}): Promise<{
  excerpt: string;
  tags: string[];
  metaTitle: string;
  metaDescription: string;
}> => {
  const { data } = await api.post<{
    excerpt: string;
    tags: string[];
    metaTitle: string;
    metaDescription: string;
  }>("/api/ai/blog/seo", payload);
  return data;
};
