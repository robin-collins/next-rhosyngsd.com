"use client";

import { useState, useEffect, useRef, FormEvent, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Mail, CheckCircle, AlertCircle, Loader } from "lucide-react";
import Link from "next/link";

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const tokenFromUrl = searchParams.get("token");

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");
  const hasProcessedToken = useRef(false);

  useEffect(() => {
    // If token is provided in URL, automatically unsubscribe
    // Use ref to prevent re-processing on re-renders
    if (tokenFromUrl && !hasProcessedToken.current) {
      hasProcessedToken.current = true;

      const processToken = async () => {
        setStatus("loading");

        try {
          const response = await fetch("/api/newsletter/unsubscribe", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ token: tokenFromUrl }),
          });

          const data = await response.json();

          if (response.ok) {
            setStatus("success");
            setMessage(
              data.message ||
                "You have been successfully unsubscribed from our newsletter.",
            );
          } else {
            setStatus("error");
            setMessage(
              data.error || "Failed to unsubscribe. Please try again.",
            );
          }
        } catch (error) {
          console.error("Unsubscribe error:", error);
          setStatus("error");
          setMessage("An error occurred. Please try again.");
        }
      };

      void processToken();
    }
  }, [tokenFromUrl]);

  const handleEmailUnsubscribe = async (e: FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      setStatus("error");
      setMessage("Please enter your email address");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/newsletter/unsubscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus("success");
        setMessage(
          data.message || "You have been unsubscribed from our newsletter.",
        );
        setEmail("");
      } else {
        setStatus("error");
        setMessage(data.error || "Failed to unsubscribe. Please try again.");
      }
    } catch (error) {
      console.error("Unsubscribe error:", error);
      setStatus("error");
      setMessage("An error occurred. Please try again.");
    }
  };

  return (
    <div className="bg-cream-light flex min-h-screen items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="overflow-hidden rounded-sm bg-white shadow-lg">
          {/* Header */}
          <div className="from-rhosyn-red to-rhosyn-crimson bg-gradient-to-br px-8 py-10 text-center text-white">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white/20">
              <Mail className="h-8 w-8" />
            </div>
            <h1 className="font-display mb-2 text-3xl font-semibold">
              Newsletter Unsubscribe
            </h1>
            <p className="text-sm tracking-wider uppercase opacity-90">
              Rhosyn German Shepherds
            </p>
          </div>

          {/* Content */}
          <div className="px-8 py-10">
            {status === "success" ? (
              <div className="text-center">
                <div className="bg-health-green mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
                  <CheckCircle className="h-8 w-8 text-white" />
                </div>
                <h2 className="font-display text-text-primary mb-3 text-2xl font-semibold">
                  Unsubscribed Successfully
                </h2>
                <p className="text-text-secondary mb-6">{message}</p>
                <p className="text-text-muted mb-6 text-sm">
                  We&apos;re sorry to see you go. You can resubscribe at any
                  time from our website.
                </p>
                <Link
                  href="/"
                  className="bg-rhosyn-red hover:bg-rhosyn-crimson inline-block rounded-sm px-8 py-3 text-sm font-semibold tracking-wider text-white uppercase shadow-md transition-all duration-200 hover:shadow-lg"
                >
                  Return to Homepage
                </Link>
              </div>
            ) : status === "loading" && tokenFromUrl ? (
              <div className="text-center">
                <Loader className="text-rhosyn-red mx-auto mb-4 h-12 w-12 animate-spin" />
                <p className="text-text-secondary">
                  Processing your request...
                </p>
              </div>
            ) : (
              <>
                <div className="mb-8 text-center">
                  <h2 className="font-display text-text-primary mb-3 text-2xl font-semibold">
                    Unsubscribe from Newsletter
                  </h2>
                  <p className="text-text-secondary">
                    We&apos;re sorry to see you go. Enter your email address
                    below to unsubscribe from our newsletter.
                  </p>
                </div>

                <form onSubmit={handleEmailUnsubscribe}>
                  <div className="mb-6">
                    <label
                      htmlFor="email"
                      className="text-text-secondary mb-2 block text-sm font-medium"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="text-text-muted absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2" />
                      <input
                        type="email"
                        id="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (status === "error") setStatus("idle");
                        }}
                        placeholder="your@email.com"
                        disabled={status === "loading"}
                        className="border-text-muted/20 text-text-primary placeholder:text-text-light focus:border-rhosyn-red focus:ring-rhosyn-red/20 w-full rounded-sm border py-3 pr-4 pl-12 transition-all duration-200 outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50"
                        required
                      />
                    </div>
                  </div>

                  {message && status === "error" && (
                    <div className="text-rhosyn-red bg-rose-tint border-rhosyn-red/20 mb-6 flex items-start gap-2 rounded-sm border p-3 text-sm">
                      <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                      <p>{message}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="bg-rhosyn-red hover:bg-rhosyn-crimson inline-flex w-full items-center justify-center gap-2 rounded-sm px-6 py-3.5 text-sm font-semibold tracking-wider text-white uppercase shadow-md transition-all duration-200 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {status === "loading" ? (
                      <>
                        <Loader className="h-4 w-4 animate-spin" />
                        <span>Unsubscribing...</span>
                      </>
                    ) : (
                      <span>Unsubscribe</span>
                    )}
                  </button>

                  <div className="mt-6 text-center">
                    <Link
                      href="/"
                      className="text-rhosyn-red hover:text-rhosyn-crimson text-sm transition-colors"
                    >
                      Return to Homepage
                    </Link>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>

        {/* Additional Info */}
        {status !== "success" && (
          <div className="text-text-muted mt-6 text-center text-sm">
            <p>
              If you&apos;re having trouble unsubscribing, please contact us
              directly.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function UnsubscribeLoading() {
  return (
    <div className="bg-cream-light flex min-h-screen items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="overflow-hidden rounded-sm bg-white shadow-lg">
          <div className="from-rhosyn-red to-rhosyn-crimson bg-gradient-to-br px-8 py-10 text-center text-white">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white/20">
              <Mail className="h-8 w-8" />
            </div>
            <h1 className="font-display mb-2 text-3xl font-semibold">
              Newsletter Unsubscribe
            </h1>
            <p className="text-sm tracking-wider uppercase opacity-90">
              Rhosyn German Shepherds
            </p>
          </div>
          <div className="px-8 py-10 text-center">
            <Loader className="text-rhosyn-red mx-auto mb-4 h-12 w-12 animate-spin" />
            <p className="text-text-secondary">Loading...</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <Suspense fallback={<UnsubscribeLoading />}>
      <UnsubscribeContent />
    </Suspense>
  );
}
