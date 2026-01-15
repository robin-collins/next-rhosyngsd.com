"use client";

import { useState } from "react";
import { z } from "zod";
import VerificationModal from "./VerificationModal";

// Form validation schema
const contactFormSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long"),
  email: z.string().email("Please enter a valid email address"),
  subject: z.enum(["general", "puppies", "stud", "other"], {
    required_error: "Please select a subject",
  }),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message is too long"),
  honeypot: z.string().max(0, "Bot detected"), // Honeypot field - should be empty
});

export type ContactFormData = z.infer<typeof contactFormSchema>;

const SUBJECT_OPTIONS = [
  { value: "general", label: "General Inquiry" },
  { value: "puppies", label: "Puppy Availability" },
  { value: "stud", label: "Stud Service" },
  { value: "other", label: "Other" },
] as const;

export default function ContactForm() {
  const [formData, setFormData] = useState<ContactFormData>({
    name: "",
    email: "",
    subject: "general",
    message: "",
    honeypot: "",
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof ContactFormData, string>>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showVerification, setShowVerification] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error for this field when user starts typing
    if (errors[name as keyof ContactFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    try {
      contactFormSchema.parse(formData);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Partial<Record<keyof ContactFormData, string>> = {};
        error.errors.forEach((err) => {
          const field = err.path[0] as keyof ContactFormData;
          newErrors[field] = err.message;
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to submit form");
      }

      // Success - show verification modal
      setShowVerification(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "An error occurred. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerificationSuccess = () => {
    // Reset form after successful verification
    setFormData({
      name: "",
      email: "",
      subject: "general",
      message: "",
      honeypot: "",
    });
    setShowVerification(false);
  };

  const handleVerificationClose = () => {
    setShowVerification(false);
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Honeypot field - hidden from users, bots will fill it */}
        <input
          type="text"
          name="honeypot"
          value={formData.honeypot}
          onChange={handleChange}
          tabIndex={-1}
          autoComplete="off"
          className="pointer-events-none absolute opacity-0"
          aria-hidden="true"
        />

        {/* Name field */}
        <div>
          <label
            htmlFor="name"
            className="text-text-on-dark mb-2 block text-sm font-semibold"
          >
            Name <span className="text-rhosyn-light">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className={`w-full border bg-white/5 px-4 py-3 ${
              errors.name ? "border-rhosyn-red" : "border-white/10"
            } focus:border-rhosyn-red text-text-on-dark rounded transition-colors placeholder:text-white/30 focus:outline-none`}
            placeholder="Your name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
          />
          {errors.name && (
            <p id="name-error" className="text-rhosyn-light mt-1 text-sm">
              {errors.name}
            </p>
          )}
        </div>

        {/* Email field */}
        <div>
          <label
            htmlFor="email"
            className="text-text-on-dark mb-2 block text-sm font-semibold"
          >
            Email <span className="text-rhosyn-light">*</span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className={`w-full border bg-white/5 px-4 py-3 ${
              errors.email ? "border-rhosyn-red" : "border-white/10"
            } focus:border-rhosyn-red text-text-on-dark rounded transition-colors placeholder:text-white/30 focus:outline-none`}
            placeholder="your.email@example.com"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
          {errors.email && (
            <p id="email-error" className="text-rhosyn-light mt-1 text-sm">
              {errors.email}
            </p>
          )}
        </div>

        {/* Subject dropdown */}
        <div>
          <label
            htmlFor="subject"
            className="text-text-on-dark mb-2 block text-sm font-semibold"
          >
            Subject <span className="text-rhosyn-light">*</span>
          </label>
          <select
            id="subject"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            required
            className={`w-full border bg-white/5 px-4 py-3 ${
              errors.subject ? "border-rhosyn-red" : "border-white/10"
            } focus:border-rhosyn-red text-text-on-dark cursor-pointer rounded transition-colors focus:outline-none`}
            aria-invalid={!!errors.subject}
            aria-describedby={errors.subject ? "subject-error" : undefined}
          >
            {SUBJECT_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
                className="bg-gsd-charcoal text-text-on-dark"
              >
                {option.label}
              </option>
            ))}
          </select>
          {errors.subject && (
            <p id="subject-error" className="text-rhosyn-light mt-1 text-sm">
              {errors.subject}
            </p>
          )}
        </div>

        {/* Message textarea */}
        <div>
          <label
            htmlFor="message"
            className="text-text-on-dark mb-2 block text-sm font-semibold"
          >
            Message <span className="text-rhosyn-light">*</span>
          </label>
          <textarea
            id="message"
            name="message"
            value={formData.message}
            onChange={handleChange}
            required
            rows={6}
            className={`w-full border bg-white/5 px-4 py-3 ${
              errors.message ? "border-rhosyn-red" : "border-white/10"
            } focus:border-rhosyn-red text-text-on-dark resize-y rounded transition-colors placeholder:text-white/30 focus:outline-none`}
            placeholder="Tell us how we can help you..."
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? "message-error" : undefined}
          />
          {errors.message && (
            <p id="message-error" className="text-rhosyn-light mt-1 text-sm">
              {errors.message}
            </p>
          )}
          <p className="mt-1 text-xs text-white/50">
            {formData.message.length} / 2000 characters
          </p>
        </div>

        {/* Submit error message */}
        {submitError && (
          <div
            className="bg-rhosyn-red/10 border-rhosyn-red/30 text-rhosyn-light rounded border p-4"
            role="alert"
          >
            {submitError}
          </div>
        )}

        {/* Submit button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-rhosyn-red hover:bg-rhosyn-crimson focus:ring-rhosyn-red focus:ring-offset-gsd-charcoal w-full rounded px-6 py-3 font-semibold text-white transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Sending..." : "Send Message"}
        </button>

        <p className="text-center text-xs text-white/50">
          By submitting this form, you agree to receive a verification email to
          confirm your submission.
        </p>
      </form>

      {/* Verification modal */}
      {showVerification && (
        <VerificationModal
          email={formData.email}
          onSuccess={handleVerificationSuccess}
          onClose={handleVerificationClose}
        />
      )}
    </>
  );
}
