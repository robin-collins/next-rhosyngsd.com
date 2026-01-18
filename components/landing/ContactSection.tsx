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
    >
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
      `Rhosyn Inquiry: ${inquiryLabel} - ${formData.name}`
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

      <div className="container mx-auto px-lg relative z-[2]">
        <div className="contact__grid grid grid-cols-1 lg:grid-cols-2 gap-2xl items-start">
          {/* Contact Info Column */}
          <div className="contact__content fade-in-left">
            <span
              className="section-label text-gold justify-start mb-md"
              style={{ color: "var(--gold)" }}
            >
              Get In Touch
            </span>
            <h2 className="text-white mb-lg">Begin Your Rhosyn Journey</h2>
            <p className="text-white/80 mb-xl">
              We welcome inquiries from those seeking an exceptional German
              Shepherd companion or show prospect. Contact Stephen to discuss
              current availability or to join our waiting list.
            </p>

            {/* Contact Methods */}
            <div className="contact__methods space-y-lg mb-xl">
              {/* Phone */}
              <div className="contact__method flex items-start gap-md">
                <div className="contact__method-icon w-[50px] h-[50px] bg-gold/10 border border-gold/30 rounded flex items-center justify-center flex-shrink-0">
                  <PhoneIcon className="w-[24px] h-[24px] text-gold" />
                </div>
                <div className="contact__method-info">
                  <h4 className="text-white font-semibold text-[1.1rem] mb-xs">
                    Phone (Preferred)
                  </h4>
                  <p>
                    <a
                      href="tel:+61419212749"
                      className="text-white/80 hover:text-gold transition-colors"
                    >
                      0419 212 749
                    </a>
                  </p>
                </div>
              </div>

              {/* Email */}
              <div className="contact__method flex items-start gap-md">
                <div className="contact__method-icon w-[50px] h-[50px] bg-gold/10 border border-gold/30 rounded flex items-center justify-center flex-shrink-0">
                  <EmailIcon className="w-[24px] h-[24px] text-gold" />
                </div>
                <div className="contact__method-info">
                  <h4 className="text-white font-semibold text-[1.1rem] mb-xs">
                    Email
                  </h4>
                  <p>
                    <a
                      href="mailto:stephen@rhosyngsd.com"
                      className="text-white/80 hover:text-gold transition-colors"
                    >
                      stephen@rhosyngsd.com
                    </a>
                  </p>
                </div>
              </div>

              {/* Location */}
              <div className="contact__method flex items-start gap-md">
                <div className="contact__method-icon w-[50px] h-[50px] bg-gold/10 border border-gold/30 rounded flex items-center justify-center flex-shrink-0">
                  <LocationIcon className="w-[24px] h-[24px] text-gold" />
                </div>
                <div className="contact__method-info">
                  <h4 className="text-white font-semibold text-[1.1rem] mb-xs">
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
              className="contact__note bg-white/[0.03] border-l-4 border-gold/60 p-md rounded"
              style={{ borderLeftColor: "var(--gold)" }}
            >
              <p className="text-white/80 text-[0.9rem]">
                <strong className="text-white">Please note:</strong> No text
                messages please — phone calls preferred. Kennel visits are by
                appointment only.
              </p>
            </div>
          </div>

          {/* Contact Form Column */}
          <div className="contact__form-wrapper fade-in-right">
            <div
              className="rounded-xl p-xl"
              style={{
                background: "rgba(26, 26, 26, 0.6)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255, 255, 255, 0.1)",
              }}
            >
              <h3 className="contact__form-title text-white font-display text-[1.75rem] font-bold mb-xl">
                Send an Inquiry
              </h3>

              <form className="contact__form space-y-lg" onSubmit={handleSubmit}>
                {/* Name and Phone Row */}
                <div className="form-row grid grid-cols-1 md:grid-cols-2 gap-lg">
                  {/* Name Field */}
                  <div className="form-group">
                    <label
                      htmlFor="name"
                      className="block text-white/90 text-[0.9rem] font-medium mb-xs"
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
                      className="w-full px-md py-sm bg-white/[0.05] border border-white/20 rounded text-white placeholder:text-white/40 focus:outline-none focus:border-gold/60 focus:bg-white/[0.08] transition-all"
                    />
                  </div>

                  {/* Phone Field */}
                  <div className="form-group">
                    <label
                      htmlFor="phone"
                      className="block text-white/90 text-[0.9rem] font-medium mb-xs"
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
                      className="w-full px-md py-sm bg-white/[0.05] border border-white/20 rounded text-white placeholder:text-white/40 focus:outline-none focus:border-gold/60 focus:bg-white/[0.08] transition-all"
                    />
                  </div>
                </div>

                {/* Email Field */}
                <div className="form-group">
                  <label
                    htmlFor="email"
                    className="block text-white/90 text-[0.9rem] font-medium mb-xs"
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
                    className="w-full px-md py-sm bg-white/[0.05] border border-white/20 rounded text-white placeholder:text-white/40 focus:outline-none focus:border-gold/60 focus:bg-white/[0.08] transition-all"
                  />
                </div>

                {/* Inquiry Type Select */}
                <div className="form-group">
                  <label
                    htmlFor="inquiryType"
                    className="block text-white/90 text-[0.9rem] font-medium mb-xs"
                  >
                    Inquiry Type
                  </label>
                  <select
                    id="inquiryType"
                    name="inquiryType"
                    value={formData.inquiryType}
                    onChange={handleChange}
                    required
                    className="w-full px-md py-sm bg-white/[0.05] border border-white/20 rounded text-white focus:outline-none focus:border-gold/60 focus:bg-white/[0.08] transition-all appearance-none cursor-pointer"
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
                    className="block text-white/90 text-[0.9rem] font-medium mb-xs"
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
                    className="w-full px-md py-sm bg-white/[0.05] border border-white/20 rounded text-white placeholder:text-white/40 focus:outline-none focus:border-gold/60 focus:bg-white/[0.08] transition-all resize-vertical"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="btn btn--gold w-full py-md px-xl rounded font-semibold text-gsd-black transition-all duration-300 hover:shadow-gold hover:-translate-y-[2px] flex items-center justify-center gap-sm"
                  style={{
                    background:
                      "linear-gradient(135deg, var(--gold), var(--gold-bright))",
                  }}
                >
                  <EmailIcon className="w-[18px] h-[18px]" />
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
