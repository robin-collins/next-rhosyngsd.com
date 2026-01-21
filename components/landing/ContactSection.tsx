"use client";

import { useState, FormEvent } from "react";
import { PhoneIcon, EmailIcon, LocationIcon } from "@/components/icons";

interface ContactFormData {
  name: string;
  phone: string;
  email: string;
  inquiryType: string;
  message: string;
}

const initialFormData: ContactFormData = {
  name: "",
  phone: "",
  email: "",
  inquiryType: "",
  message: "",
};

const inquiryTypes = [
  { value: "puppy", label: "Puppy Inquiry" },
  { value: "waiting-list", label: "Join Waiting List" },
  { value: "stud", label: "Stud Services" },
  { value: "general", label: "General Inquiry" },
];

export default function ContactSection() {
  const [formData, setFormData] = useState<ContactFormData>(initialFormData);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Create formatted email body
    const inquiryLabel =
      inquiryTypes.find((type) => type.value === formData.inquiryType)?.label ||
      formData.inquiryType;

    const emailBody = `
Name: ${formData.name}
Phone: ${formData.phone}
Email: ${formData.email}
Inquiry Type: ${inquiryLabel}

Message:
${formData.message}
    `.trim();

    // Create mailto link with subject and body
    const subject = encodeURIComponent(
      `Rhosyn Inquiry: ${inquiryLabel} - ${formData.name}`,
    );
    const body = encodeURIComponent(emailBody);
    const mailtoLink = `mailto:stephen@rhosyngsd.com?subject=${subject}&body=${body}`;

    // Open default email client
    window.location.href = mailtoLink;

    // Reset form
    setFormData(initialFormData);
  };

  return (
    <section
      className="contact py-3xl bg-gsd-charcoal relative overflow-hidden"
      id="contact"
    >
      {/* Background pattern */}
      <div
        className="contact__bg-pattern absolute inset-0"
        style={{
          background: `
            radial-gradient(circle at 15% 25%, rgba(178, 34, 52, 0.15) 0%, transparent 40%),
            radial-gradient(circle at 85% 75%, rgba(212, 175, 55, 0.1) 0%, transparent 40%)
          `,
        }}
        aria-hidden="true"
      />

      <div className="px-lg relative z-[2] container mx-auto">
        <div className="contact__grid gap-2xl grid grid-cols-1 items-start lg:grid-cols-2">
          {/* Contact Info Column */}
          <div className="contact__content">
            <span
              className="section-label text-gold mb-md justify-start"
              style={{ color: "var(--gold)" }}
            >
              Get In Touch
            </span>
            <h2 className="mb-lg text-white">Begin Your Rhosyn Journey</h2>
            <p className="mb-xl text-white/80">
              We welcome inquiries from those seeking an exceptional German
              Shepherd companion or show prospect. Contact Stephen to discuss
              current availability or to join our waiting list.
            </p>

            {/* Contact Methods */}
            <div className="contact__methods space-y-lg mb-xl">
              {/* Phone */}
              <div className="contact__method gap-md flex items-start">
                <div className="contact__method-icon bg-gold/10 border-gold/30 flex h-[50px] w-[50px] flex-shrink-0 items-center justify-center rounded border">
                  <PhoneIcon className="text-gold h-[24px] w-[24px]" />
                </div>
                <div className="contact__method-info">
                  <h4 className="mb-xs text-[1.1rem] font-semibold text-white">
                    Phone (Preferred)
                  </h4>
                  <p>
                    <a
                      href="tel:+61419212749"
                      className="hover:text-gold text-white/80 transition-colors"
                    >
                      0419 212 749
                    </a>
                  </p>
                </div>
              </div>

              {/* Email */}
              <div className="contact__method gap-md flex items-start">
                <div className="contact__method-icon bg-gold/10 border-gold/30 flex h-[50px] w-[50px] flex-shrink-0 items-center justify-center rounded border">
                  <EmailIcon className="text-gold h-[24px] w-[24px]" />
                </div>
                <div className="contact__method-info">
                  <h4 className="mb-xs text-[1.1rem] font-semibold text-white">
                    Email
                  </h4>
                  <p>
                    <a
                      href="mailto:stephen@rhosyngsd.com"
                      className="hover:text-gold text-white/80 transition-colors"
                    >
                      stephen@rhosyngsd.com
                    </a>
                  </p>
                </div>
              </div>

              {/* Location */}
              <div className="contact__method gap-md flex items-start">
                <div className="contact__method-icon bg-gold/10 border-gold/30 flex h-[50px] w-[50px] flex-shrink-0 items-center justify-center rounded border">
                  <LocationIcon className="text-gold h-[24px] w-[24px]" />
                </div>
                <div className="contact__method-info">
                  <h4 className="mb-xs text-[1.1rem] font-semibold text-white">
                    Location
                  </h4>
                  <p className="text-white/80">
                    Willunga, South Australia 5172
                  </p>
                </div>
              </div>
            </div>

            {/* Contact Note */}
            <div
              className="contact__note border-gold/60 p-md rounded border-l-4 bg-white/[0.03]"
              style={{ borderLeftColor: "var(--gold)" }}
            >
              <p className="text-[0.9rem] text-white/80">
                <strong className="text-white">Please note:</strong> No text
                messages please — phone calls preferred. Kennel visits are by
                appointment only.
              </p>
            </div>
          </div>

          {/* Contact Form Column */}
          <div className="contact__form-wrapper">
            <div
              className="p-xl rounded-xl"
              style={{
                background: "rgba(26, 26, 26, 0.6)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255, 255, 255, 0.1)",
              }}
            >
              <h3 className="contact__form-title font-display mb-xl text-[1.75rem] font-bold text-white">
                Send an Inquiry
              </h3>

              <form
                className="contact__form space-y-lg"
                onSubmit={handleSubmit}
              >
                {/* Name and Phone Row */}
                <div className="form-row gap-lg grid grid-cols-1 md:grid-cols-2">
                  {/* Name Field */}
                  <div className="form-group">
                    <label
                      htmlFor="name"
                      className="mb-xs block text-[0.9rem] font-medium text-white/90"
                    >
                      Your Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="John Smith"
                      required
                      className="px-md py-sm focus:border-gold/60 w-full rounded border border-white/20 bg-white/[0.05] text-white transition-all placeholder:text-white/40 focus:bg-white/[0.08] focus:outline-none"
                    />
                  </div>

                  {/* Phone Field */}
                  <div className="form-group">
                    <label
                      htmlFor="phone"
                      className="mb-xs block text-[0.9rem] font-medium text-white/90"
                    >
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="0400 000 000"
                      required
                      className="px-md py-sm focus:border-gold/60 w-full rounded border border-white/20 bg-white/[0.05] text-white transition-all placeholder:text-white/40 focus:bg-white/[0.08] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Email Field */}
                <div className="form-group">
                  <label
                    htmlFor="email"
                    className="mb-xs block text-[0.9rem] font-medium text-white/90"
                  >
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="john@example.com"
                    required
                    className="px-md py-sm focus:border-gold/60 w-full rounded border border-white/20 bg-white/[0.05] text-white transition-all placeholder:text-white/40 focus:bg-white/[0.08] focus:outline-none"
                  />
                </div>

                {/* Inquiry Type Select */}
                <div className="form-group">
                  <label
                    htmlFor="inquiryType"
                    className="mb-xs block text-[0.9rem] font-medium text-white/90"
                  >
                    Inquiry Type
                  </label>
                  <select
                    id="inquiryType"
                    name="inquiryType"
                    value={formData.inquiryType}
                    onChange={handleChange}
                    required
                    className="px-md py-sm focus:border-gold/60 w-full cursor-pointer appearance-none rounded border border-white/20 bg-white/[0.05] text-white transition-all focus:bg-white/[0.08] focus:outline-none"
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='rgba(255,255,255,0.6)' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3E%3C/svg%3E")`,
                      backgroundPosition: "right 0.5rem center",
                      backgroundRepeat: "no-repeat",
                      backgroundSize: "1.5em 1.5em",
                      paddingRight: "2.5rem",
                    }}
                  >
                    <option value="" disabled>
                      Select an option...
                    </option>
                    {inquiryTypes.map((type) => (
                      <option
                        key={type.value}
                        value={type.value}
                        className="bg-gsd-charcoal text-white"
                      >
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Message Textarea */}
                <div className="form-group">
                  <label
                    htmlFor="message"
                    className="mb-xs block text-[0.9rem] font-medium text-white/90"
                  >
                    Your Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us about yourself and what you're looking for..."
                    required
                    rows={5}
                    className="px-md py-sm focus:border-gold/60 resize-vertical w-full rounded border border-white/20 bg-white/[0.05] text-white transition-all placeholder:text-white/40 focus:bg-white/[0.08] focus:outline-none"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="btn btn--gold py-md px-xl text-gsd-black hover:shadow-gold gap-sm flex w-full items-center justify-center rounded font-semibold transition-all duration-300 hover:-translate-y-[2px]"
                  style={{
                    background:
                      "linear-gradient(135deg, var(--gold), var(--gold-bright))",
                  }}
                >
                  <EmailIcon className="h-[18px] w-[18px]" />
                  <span>Send Inquiry</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
