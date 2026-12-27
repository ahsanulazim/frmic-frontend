"use client";

import { submitContactMessage } from "@/api/contact";
import TurnstileWidget from "@/components/contact/TurnstileWidget";
import {
  generateMetaEventId,
  getMetaTrackingContext,
  trackMetaEvent,
} from "@/lib/metaPixel";
import { contactSchema, type ContactFormValues } from "@/schema/contactSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { LuCircleCheck, LuLoader } from "react-icons/lu";
import { toast } from "sonner";

const inputBaseClass =
  "w-full h-12 rounded-full border border-base-300 bg-white px-5 text-base text-base-content placeholder:text-base-content/40 transition-colors focus-visible:outline-2 focus-visible:outline-brand-primary focus-visible:outline-offset-2 focus:border-brand-primary";

const ContactForm = () => {
  const [turnstileToken, setTurnstileToken] = useState<string>("");
  const [turnstileError, setTurnstileError] = useState<string | null>(null);
  const [resetSignal, setResetSignal] = useState<number>(0);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
    },
  });

  const handleTurnstileVerify = useCallback((token: string) => {
    setTurnstileToken(token);
    setTurnstileError(null);
  }, []);

  const handleTurnstileExpire = useCallback(() => {
    setTurnstileToken("");
    setTurnstileError("Verification expired. Please verify again.");
  }, []);

  const handleTurnstileError = useCallback(() => {
    setTurnstileToken("");
    setTurnstileError("Security check failed. Please retry.");
  }, []);

  const onSubmit: SubmitHandler<ContactFormValues> = async (values) => {
    if (!turnstileToken) {
      setTurnstileError("Please complete the security verification.");
      toast.error("Please complete the security verification.");
      return;
    }

    setSubmittedMessage(null);
    setTurnstileError(null);

    try {
      const leadEventId = generateMetaEventId("lead");
      const response = await submitContactMessage({
        ...values,
        turnstileToken,
        metaTracking: getMetaTrackingContext(leadEventId),
      });

      trackMetaEvent(
        "Lead",
        {
          content_name: values.subject,
        },
        {
          eventId: leadEventId,
          sendCapi: false,
        },
      );

      toast.success(response.message);
      setSubmittedMessage(response.message);
      reset();
      setTurnstileToken("");
      setResetSignal((prev) => prev + 1);
    } catch (err: unknown) {
      const apiMessage =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to send message. Please try again.";
      toast.error(apiMessage);
      setTurnstileToken("");
      setResetSignal((prev) => prev + 1);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-labelledby="contact-form-heading"
      className="space-y-5"
    >
      <h2 id="contact-form-heading" className="sr-only">
        Send us a message
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="contact-first-name"
            className="text-sm font-semibold text-base-content"
          >
            First Name{" "}
            <span className="text-brand-primary" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="contact-first-name"
            type="text"
            autoComplete="given-name"
            enterKeyHint="next"
            placeholder="Ex. John"
            aria-invalid={Boolean(errors.firstName)}
            aria-describedby={
              errors.firstName ? "contact-first-name-error" : undefined
            }
            className={`${inputBaseClass} ${errors.firstName ? "border-error" : ""}`}
            {...register("firstName")}
          />
          {errors.firstName && (
            <p
              id="contact-first-name-error"
              role="alert"
              className="text-xs text-error px-2"
            >
              {errors.firstName.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="contact-last-name"
            className="text-sm font-semibold text-base-content"
          >
            Last Name{" "}
            <span className="text-brand-primary" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="contact-last-name"
            type="text"
            autoComplete="family-name"
            enterKeyHint="next"
            placeholder="Ex. Doe"
            aria-invalid={Boolean(errors.lastName)}
            aria-describedby={
              errors.lastName ? "contact-last-name-error" : undefined
            }
            className={`${inputBaseClass} ${errors.lastName ? "border-error" : ""}`}
            {...register("lastName")}
          />
          {errors.lastName && (
            <p
              id="contact-last-name-error"
              role="alert"
              className="text-xs text-error px-2"
            >
              {errors.lastName.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="contact-email"
            className="text-sm font-semibold text-base-content"
          >
            Email{" "}
            <span className="text-brand-primary" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            placeholder="example@gmail.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            className={`${inputBaseClass} ${errors.email ? "border-error" : ""}`}
            {...register("email")}
          />
          {errors.email && (
            <p
              id="contact-email-error"
              role="alert"
              className="text-xs text-error px-2"
            >
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="contact-phone"
            className="text-sm font-semibold text-base-content"
          >
            Phone{" "}
            <span className="text-brand-primary" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="contact-phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            enterKeyHint="next"
            placeholder="Enter Phone Number"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "contact-phone-error" : undefined}
            className={`${inputBaseClass} ${errors.phone ? "border-error" : ""}`}
            {...register("phone")}
          />
          {errors.phone && (
            <p
              id="contact-phone-error"
              role="alert"
              className="text-xs text-error px-2"
            >
              {errors.phone.message}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="contact-subject"
          className="text-sm font-semibold text-base-content"
        >
          Subject{" "}
          <span className="text-brand-primary" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="contact-subject"
          type="text"
          enterKeyHint="next"
          placeholder="Enter here.."
          aria-invalid={Boolean(errors.subject)}
          aria-describedby={
            errors.subject ? "contact-subject-error" : undefined
          }
          className={`${inputBaseClass} ${errors.subject ? "border-error" : ""}`}
          {...register("subject")}
        />
        {errors.subject && (
          <p
            id="contact-subject-error"
            role="alert"
            className="text-xs text-error px-2"
          >
            {errors.subject.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="contact-message"
          className="text-sm font-semibold text-base-content"
        >
          Your Message{" "}
          <span className="text-brand-primary" aria-hidden="true">
            *
          </span>
        </label>
        <textarea
          id="contact-message"
          rows={5}
          placeholder="Enter here.."
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message ? "contact-message-error" : undefined
          }
          className={`w-full min-h-36 rounded-2xl border border-base-300 bg-white px-5 py-4 text-base text-base-content placeholder:text-base-content/40 transition-colors resize-y focus-visible:outline-2 focus-visible:outline-brand-primary focus-visible:outline-offset-2 focus:border-brand-primary ${errors.message ? "border-error" : ""}`}
          {...register("message")}
        />
        {errors.message && (
          <p
            id="contact-message-error"
            role="alert"
            className="text-xs text-error px-2"
          >
            {errors.message.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <TurnstileWidget
          onVerify={handleTurnstileVerify}
          onExpire={handleTurnstileExpire}
          onError={handleTurnstileError}
          resetSignal={resetSignal}
        />
        {turnstileError && (
          <p role="alert" className="text-xs text-error">
            {turnstileError}
          </p>
        )}
      </div>

      {submittedMessage && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2.5 rounded-2xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success font-medium"
        >
          <LuCircleCheck className="size-5 shrink-0" />
          <span>{submittedMessage}</span>
        </div>
      )}

      <div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-brand-primary rounded-full px-8 h-12 text-sm sm:text-base font-medium"
        >
          {isSubmitting ? (
            <>
              <LuLoader className="size-4 animate-spin" />
              Sending...
            </>
          ) : (
            "Send a Message"
          )}
        </button>
      </div>
    </form>
  );
};

export default ContactForm;
