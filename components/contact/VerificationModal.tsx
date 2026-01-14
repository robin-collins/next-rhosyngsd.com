'use client';

import { useState, useEffect, useRef } from 'react';

interface VerificationModalProps {
  email: string;
  onSuccess: () => void;
  onClose: () => void;
}

const VERIFICATION_CODE_LENGTH = 6;
const INITIAL_TIMER = 15 * 60; // 15 minutes in seconds

export default function VerificationModal({ email, onSuccess, onClose }: VerificationModalProps) {
  const [code, setCode] = useState<string[]>(Array(VERIFICATION_CODE_LENGTH).fill(''));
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
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle input change
  const handleChange = (index: number, value: string) => {
    // Only allow digits
    const digit = value.replace(/[^0-9]/g, '');

    if (digit.length > 1) {
      // If pasting multiple digits, fill multiple inputs
      const digits = digit.slice(0, VERIFICATION_CODE_LENGTH).split('');
      const newCode = [...code];
      digits.forEach((d, i) => {
        if (index + i < VERIFICATION_CODE_LENGTH) {
          newCode[index + i] = d;
        }
      });
      setCode(newCode);

      // Focus the next empty input or the last input
      const nextIndex = Math.min(index + digits.length, VERIFICATION_CODE_LENGTH - 1);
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
  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // Handle paste
  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/[^0-9]/g, '');
    const digits = pastedData.slice(0, VERIFICATION_CODE_LENGTH).split('');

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
    const verificationCode = code.join('');

    if (verificationCode.length !== VERIFICATION_CODE_LENGTH) {
      setError('Please enter the complete verification code');
      return;
    }

    setIsVerifying(true);
    setError(null);

    try {
      const response = await fetch('/api/contact/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          code: verificationCode,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Verification failed');
      }

      // Success!
      setSuccess(true);
      setTimeout(() => {
        onSuccess();
      }, 2000);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Verification failed. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  // Resend verification code
  const handleResend = async () => {
    setIsResending(true);
    setError(null);

    try {
      const response = await fetch('/api/contact/resend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to resend code');
      }

      // Reset timer and code
      setTimeRemaining(INITIAL_TIMER);
      setCode(Array(VERIFICATION_CODE_LENGTH).fill(''));
      setCanResend(false);

      // Re-enable resend after 60 seconds
      setTimeout(() => {
        setCanResend(true);
      }, 60000);

      inputRefs.current[0]?.focus();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to resend code');
    } finally {
      setIsResending(false);
    }
  };

  // Auto-submit when all digits are entered
  useEffect(() => {
    if (code.every((digit) => digit !== '') && !isVerifying && !success) {
      handleVerify();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div
        className="bg-gsd-charcoal border border-white/10 rounded-lg shadow-xl max-w-md w-full p-8"
        role="dialog"
        aria-modal="true"
        aria-labelledby="verification-title"
      >
        {success ? (
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-health/20 flex items-center justify-center">
              <svg className="w-8 h-8 text-green-health" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-display font-semibold text-text-on-dark mb-2">Verified!</h2>
            <p className="text-white/70">Your message has been sent successfully.</p>
          </div>
        ) : (
          <>
            <div className="text-center mb-6">
              <h2 id="verification-title" className="text-2xl font-display font-semibold text-text-on-dark mb-2">
                Verify Your Email
              </h2>
              <p className="text-white/70 text-sm">
                We sent a 6-digit code to <span className="text-text-on-dark font-semibold">{email}</span>
              </p>
            </div>

            {/* Code input */}
            <div className="mb-6">
              <div className="flex gap-2 justify-center" onPaste={handlePaste}>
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
                    className="w-12 h-14 text-center text-2xl font-semibold bg-white/5 border border-white/10 rounded focus:outline-none focus:border-rhosyn-red text-text-on-dark transition-colors"
                    aria-label={`Digit ${index + 1}`}
                    autoFocus={index === 0}
                  />
                ))}
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div className="mb-4 p-3 bg-rhosyn-red/10 border border-rhosyn-red/30 rounded text-rhosyn-light text-sm text-center" role="alert">
                {error}
              </div>
            )}

            {/* Timer and resend */}
            <div className="mb-6 text-center">
              <p className="text-white/50 text-sm mb-2">
                Code expires in{' '}
                <span className={`font-semibold ${timeRemaining < 60 ? 'text-rhosyn-light' : 'text-text-on-dark'}`}>
                  {formatTime(timeRemaining)}
                </span>
              </p>
              <button
                type="button"
                onClick={handleResend}
                disabled={!canResend || isResending || timeRemaining === 0}
                className="text-sm text-rhosyn-red hover:text-rhosyn-light disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isResending ? 'Sending...' : "Didn't receive the code? Resend"}
              </button>
            </div>

            {/* Verify button */}
            <button
              type="button"
              onClick={handleVerify}
              disabled={isVerifying || code.some((digit) => !digit)}
              className="w-full px-6 py-3 bg-rhosyn-red hover:bg-rhosyn-crimson text-white font-semibold rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isVerifying ? 'Verifying...' : 'Verify'}
            </button>

            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              className="w-full mt-3 px-6 py-2 text-white/70 hover:text-white text-sm transition-colors"
            >
              Cancel
            </button>
          </>
        )}
      </div>
    </div>
  );
}
