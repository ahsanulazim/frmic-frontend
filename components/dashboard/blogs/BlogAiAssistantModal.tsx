"use client";

import { useState } from "react";
import {
  LuArrowLeft,
  LuLightbulb,
  LuSparkles,
  LuWandSparkles,
} from "react-icons/lu";
import { toast } from "sonner";
import {
  clarifyAiPrompt,
  generateAiBlogDraft,
  type AiClarifyResponse,
  type AiGeneratedBlogDraft,
} from "@/api/ai";

interface BlogAiAssistantModalProps {
  ref: React.RefObject<HTMLDialogElement | null>;
  onApplyDraft: (draft: AiGeneratedBlogDraft) => void;
}

const BlogAiAssistantModal = ({
  ref,
  onApplyDraft,
}: BlogAiAssistantModalProps) => {
  const [step, setStep] = useState<"prompt" | "clarify">("prompt");
  const [prompt, setPrompt] = useState("");
  const [language, setLanguage] = useState("English");
  const [tone, setTone] = useState("Helpful & Engaging");
  const [length, setLength] = useState("Medium (600-900 words)");
  const [includeStoreContext, setIncludeStoreContext] = useState(true);

  const [clarifyData, setClarifyData] = useState<AiClarifyResponse | null>(
    null,
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleClose = () => {
    if (isAnalyzing || isGenerating) return;
    ref.current?.close();
  };

  const handleAnalyzePrompt = async () => {
    const trimmed = prompt.trim();
    if (!trimmed) {
      toast.error("Please enter a blog topic or idea first");
      return;
    }

    setIsAnalyzing(true);
    try {
      const res = await clarifyAiPrompt({
        prompt: `${trimmed} (Language: ${language}, Tone: ${tone}, Length: ${length})`,
        feature: "blog",
      });
      setClarifyData(res);
      setAnswers({});
      setStep("clarify");
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "Failed to analyze prompt with AI",
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const formattedAnswers = (clarifyData?.questions ?? [])
        .map((q) => ({
          question: q.question,
          answer: (answers[q.id] || "").trim(),
        }))
        .filter((a) => a.answer.length > 0);

      const draft = await generateAiBlogDraft({
        prompt: prompt.trim(),
        answers: formattedAnswers,
        tone,
        language,
        length,
        includeStoreContext,
      });

      onApplyDraft(draft);
      toast.success("AI draft applied to editor! Review and edit before saving.");
      ref.current?.close();
      setStep("prompt");
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "Failed to generate blog draft",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <dialog
      ref={ref}
      className="modal"
      onCancel={(e) => {
        if (isAnalyzing || isGenerating) e.preventDefault();
      }}
    >
      <div className="modal-box max-w-2xl">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-box bg-brand-primary/10 text-brand-primary">
              <LuSparkles className="size-5" />
            </span>
            <div>
              <h3 className="font-bold text-lg">AI Blog Assistant</h3>
              <p className="text-xs opacity-65">
                {step === "prompt"
                  ? "Step 1: Describe your topic — AI will ask clarifying questions first"
                  : "Step 2: Answer quick questions & review AI suggestions"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="btn btn-ghost btn-xs"
          >
            ✕
          </button>
        </div>

        {step === "prompt" ? (
          <div className="space-y-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text font-medium">
                  What should this blog be about? *
                </span>
              </label>
              <textarea
                rows={4}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. How to choose the right wooden wall frame size for a living room gallery wall..."
                className="textarea textarea-bordered w-full"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-medium">
                    Language
                  </span>
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="select select-bordered select-sm w-full"
                >
                  <option value="English">English</option>
                  <option value="Bangla">Bangla</option>
                  <option value="Banglish">Banglish</option>
                </select>
              </div>

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-medium">Tone</span>
                </label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="select select-bordered select-sm w-full"
                >
                  <option value="Helpful & Engaging">Helpful & Engaging</option>
                  <option value="Professional & Editorial">
                    Professional & Editorial
                  </option>
                  <option value="Friendly & Casual">Friendly & Casual</option>
                  <option value="Storytelling">Storytelling</option>
                </select>
              </div>

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-medium">Length</span>
                </label>
                <select
                  value={length}
                  onChange={(e) => setLength(e.target.value)}
                  className="select select-bordered select-sm w-full"
                >
                  <option value="Short (350-500 words)">Short</option>
                  <option value="Medium (600-900 words)">Medium</option>
                  <option value="Long (1000-1400 words)">Long</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={includeStoreContext}
                onChange={(e) => setIncludeStoreContext(e.target.checked)}
                className="checkbox checkbox-sm checkbox-primary"
              />
              <span className="text-xs">
                Include Framic store products & categories context (for relevant
                recommendations & internal links)
              </span>
            </label>

            <div className="modal-action">
              <button
                type="button"
                onClick={handleClose}
                className="btn btn-ghost btn-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={handleAnalyzePrompt}
                className="btn btn-sm bg-brand-primary text-white hover:bg-brand-primary/90 border-0"
              >
                {isAnalyzing ? (
                  <>
                    <span className="loading loading-spinner loading-xs" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <LuWandSparkles className="size-4" />
                    Analyze & Continue
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
            {clarifyData?.detectedIntent && (
              <div className="text-xs bg-base-200 px-3 py-2 rounded-box">
                <span className="font-semibold">Detected Goal:</span>{" "}
                {clarifyData.detectedIntent}
              </div>
            )}

            {clarifyData?.suggestions && clarifyData.suggestions.length > 0 && (
              <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-box p-3 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                  <LuLightbulb className="size-4" />
                  AI Suggestions
                </div>
                <ul className="list-disc pl-4 text-xs space-y-1 opacity-85">
                  {clarifyData.suggestions.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {clarifyData?.questions && clarifyData.questions.length > 0 ? (
              <div className="space-y-3">
                {clarifyData.questions.map((q, idx) => (
                  <div
                    key={q.id || idx}
                    className="p-3 border border-base-300 rounded-box space-y-2"
                  >
                    <p className="text-sm font-medium">
                      {idx + 1}. {q.question}
                    </p>
                    {q.options && q.options.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {q.options.map((opt) => {
                          const selected = answers[q.id] === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: opt,
                                }))
                              }
                              className={`btn btn-xs ${
                                selected
                                  ? "bg-brand-primary text-white border-0"
                                  : "btn-outline"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    )}
                    <input
                      type="text"
                      value={answers[q.id] || ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [q.id]: e.target.value,
                        }))
                      }
                      placeholder={q.placeholder || "Type your answer..."}
                      className="input input-bordered input-xs w-full"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm opacity-75">
                Your prompt is clear! Click Generate Blog Draft to create the
                article.
              </p>
            )}

            <div className="modal-action">
              <button
                type="button"
                onClick={() => setStep("prompt")}
                className="btn btn-ghost btn-sm"
              >
                <LuArrowLeft className="size-4" />
                Back
              </button>
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerate}
                className="btn btn-sm bg-brand-primary text-white hover:bg-brand-primary/90 border-0"
              >
                {isGenerating ? (
                  <>
                    <span className="loading loading-spinner loading-xs" />
                    Generating Draft...
                  </>
                ) : (
                  <>
                    <LuSparkles className="size-4" />
                    Generate Blog Draft
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="submit" disabled={isAnalyzing || isGenerating}>
          close
        </button>
      </form>
    </dialog>
  );
};

export default BlogAiAssistantModal;
