"use client";

import { useState, useEffect, useRef } from "react";

interface VerificationModalProps {
  email: string;
  onSuccess: () => void;
  onClose: () => void;
}

const VERIFICATION_CODE_LENGTH = 6;
const INITIAL_TIMER = 15 * 60; // 15 minutes in seconds

export default function VerificationModal({
  email,
  onSuccess,
  onClose,
}: VerificationModalProps) {
  const [code, setCode] = useState<string[]>(
    Array(VERIFICATION_CODE_LENGTH).fill(""),
  );
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(INITIAL_TIMER);
  const [canResend, setCanResend] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Timer countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Enable resend after 60 seconds
    const resendTimer = setTimeout(() => {
      setCanResend(true);
    }, 60000);

    return () => {
      clearInterval(interval);
      clearTimeout(resendTimer);
    };
  }, []);

  // Format time remaining as MM:SS
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Handle input change
  const handleChange = (index: number, value: string) => {
    // Only allow digits
    const digit = value.replace(/[^0-9]/g, "");

    if (digit.length > 1) {
      // If pasting multiple digits, fill multiple inputs
      const digits = digit.slice(0, VERIFICATION_CODE_LENGTH).split("");
      const newCode = [...code];
      digits.forEach((d, i) => {
        if (index + i < VERIFICATION_CODE_LENGTH) {
          newCode[index + i] = d;
        }
      });
      setCode(newCode);

      // Focus the next empty input or the last input
      const nextIndex = Math.min(
        index + digits.length,
        VERIFICATION_CODE_LENGTH - 1,
      );
      inputRefs.current[nextIndex]?.focus();
    } else {
      // Single digit input
      const newCode = [...code];
      newCode[index] = digit;
      setCode(newCode);

      // Auto-focus next input
      if (digit && index < VERIFICATION_CODE_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    }

    setError(null);
  };

  // Handle backspace
  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // Handle paste
  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/[^0-9]/g, "");
    const digits = pastedData.slice(0, VERIFICATION_CODE_LENGTH).split("");

    const newCode = [...code];
    digits.forEach((digit, index) => {
      newCode[index] = digit;
    });
    setCode(newCode);

    // Focus the next empty input or the last input
    const nextIndex = Math.min(digits.length, VERIFICATION_CODE_LENGTH - 1);
    inputRefs.current[nextIndex]?.focus();
  };

  // Verify code
  const handleVerify = async () => {
    const verificationCode = code.join("");

    if (verificationCode.length !== VERIFICATION_CODE_LENGTH) {
      setError("Please enter the complete verification code");
      return;
    }

    setIsVerifying(true);
    setError(null);

    try {
      const response = await fetch("/api/contact/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          code: verificationCode,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Verification failed");
      }

      // Success!
      setSuccess(true);
      setTimeout(() => {
        onSuccess();
      }, 2000);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Verification failed. Please try again.",
      );
    } finally {
      setIsVerifying(false);
    }
  };

  // Resend verification code
  const handleResend = async () => {
    setIsResending(true);
    setError(null);

    try {
      const response = await fetch("/api/contact/resend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to resend code");
      }

      // Reset timer and code
      setTimeRemaining(INITIAL_TIMER);
      setCode(Array(VERIFICATION_CODE_LENGTH).fill(""));
      setCanResend(false);

      // Re-enable resend after 60 seconds
      setTimeout(() => {
        setCanResend(true);
      }, 60000);

      inputRefs.current[0]?.focus();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to resend code",
      );
    } finally {
      setIsResending(false);
    }
  };

  // Auto-submit when all digits are entered
  useEffect(() => {
    if (code.every((digit) => digit !== "") && !isVerifying && !success) {
      handleVerify();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div
        className="bg-gsd-charcoal w-full max-w-md rounded-lg border border-white/10 p-8 shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="verification-title"
      >
        {success ? (
          <div className="text-center">
            <div className="bg-green-health/20 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
              <svg
                className="text-green-health h-8 w-8"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h2 className="font-display text-text-on-dark mb-2 text-2xl font-semibold">
              Verified!
            </h2>
            <p className="text-white/70">
              Your message has been sent successfully.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-6 text-center">
              <h2
                id="verification-title"
                className="font-display text-text-on-dark mb-2 text-2xl font-semibold"
              >
                Verify Your Email
              </h2>
              <p className="text-sm text-white/70">
                We sent a 6-digit code to{" "}
                <span className="text-text-on-dark font-semibold">{email}</span>
              </p>
            </div>

            {/* Code input */}
            <div className="mb-6">
              <div className="flex justify-center gap-2" onPaste={handlePaste}>
                {code.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className="focus:border-rhosyn-red text-text-on-dark h-14 w-12 rounded border border-white/10 bg-white/5 text-center text-2xl font-semibold transition-colors focus:outline-none"
                    aria-label={`Digit ${index + 1}`}
                    autoFocus={index === 0}
                  />
                ))}
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div
                className="bg-rhosyn-red/10 border-rhosyn-red/30 text-rhosyn-light mb-4 rounded border p-3 text-center text-sm"
                role="alert"
              >
                {error}
              </div>
            )}

            {/* Timer and resend */}
            <div className="mb-6 text-center">
              <p className="mb-2 text-sm text-white/50">
                Code expires in{" "}
                <span
                  className={`font-semibold ${timeRemaining < 60 ? "text-rhosyn-light" : "text-text-on-dark"}`}
                >
                  {formatTime(timeRemaining)}
                </span>
              </p>
              <button
                type="button"
                onClick={handleResend}
                disabled={!canResend || isResending || timeRemaining === 0}
                className="text-rhosyn-red hover:text-rhosyn-light text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isResending ? "Sending..." : "Didn't receive the code? Resend"}
              </button>
            </div>

            {/* Verify button */}
            <button
              type="button"
              onClick={handleVerify}
              disabled={isVerifying || code.some((digit) => !digit)}
              className="bg-rhosyn-red hover:bg-rhosyn-crimson w-full rounded px-6 py-3 font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isVerifying ? "Verifying..." : "Verify"}
            </button>

            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              className="mt-3 w-full px-6 py-2 text-sm text-white/70 transition-colors hover:text-white"
            >
              Cancel
            </button>
          </>
        )}
      </div>
    </div>
  );
}
