"use client";

import { useState, FormEvent } from "react";
import { Mail, CheckCircle, AlertCircle, Loader } from "lucide-react";

export default function NewsletterFooter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !validateEmail(email)) {
      setStatus("error");
      setMessage("Please enter a valid email address");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus("success");
        setMessage("Check your email to confirm!");
        setEmail("");
      } else {
        setStatus("error");
        setMessage(data.error || "Failed to subscribe");
      }
    } catch (error) {
      console.error("Newsletter subscription error:", error);
      setStatus("error");
      setMessage("Unable to subscribe");
    }
  };

  return (
    <div className="w-full">
      <div className="mb-3">
        <h3 className="font-display text-text-on-dark mb-1 text-lg font-semibold">
          Newsletter
        </h3>
        <p className="text-sm text-white/70">
          Get updates on puppies, shows, and breeding news
        </p>
      </div>

      <form onSubmit={handleSubmit} className="w-full">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-white/50" />
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === "error") setStatus("idle");
              }}
              placeholder="Your email"
              disabled={status === "loading" || status === "success"}
              className="focus:border-rhosyn-red w-full rounded-sm border border-white/10 bg-white/5 py-2.5 pr-3 pl-10 text-sm text-white transition-all duration-200 outline-none placeholder:text-white/30 focus:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
          <button
            type="submit"
            disabled={status === "loading" || status === "success"}
            className="bg-rhosyn-red hover:bg-rhosyn-crimson font-body inline-flex items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-sm font-semibold tracking-wider whitespace-nowrap text-white uppercase transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {status === "loading" ? (
              <Loader className="h-4 w-4 animate-spin" />
            ) : status === "success" ? (
              <CheckCircle className="h-4 w-4" />
            ) : (
              "Join"
            )}
          </button>
        </div>

        {message && (
          <div
            className={`mt-2 flex items-center gap-1.5 text-xs ${
              status === "success"
                ? "text-health-green-light"
                : "text-rhosyn-light"
            }`}
          >
            {status === "success" ? (
              <CheckCircle className="h-3.5 w-3.5 flex-shrink-0" />
            ) : (
              <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
            )}
            <p>{message}</p>
          </div>
        )}
      </form>
    </div>
  );
}
