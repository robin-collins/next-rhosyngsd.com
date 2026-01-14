'use client';

import { useState, useEffect, FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { Mail, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import Link from 'next/link';

export default function UnsubscribePage() {
  const searchParams = useSearchParams();
  const tokenFromUrl = searchParams.get('token');

  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    // If token is provided in URL, automatically unsubscribe
    if (tokenFromUrl) {
      handleTokenUnsubscribe(tokenFromUrl);
    }
  }, [tokenFromUrl]);

  const handleTokenUnsubscribe = async (token: string) => {
    setStatus('loading');

    try {
      const response = await fetch('/api/newsletter/unsubscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus('success');
        setMessage(data.message || 'You have been successfully unsubscribed from our newsletter.');
      } else {
        setStatus('error');
        setMessage(data.error || 'Failed to unsubscribe. Please try again.');
      }
    } catch (error) {
      console.error('Unsubscribe error:', error);
      setStatus('error');
      setMessage('An error occurred. Please try again.');
    }
  };

  const handleEmailUnsubscribe = async (e: FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      setStatus('error');
      setMessage('Please enter your email address');
      return;
    }

    setStatus('loading');
    setMessage('');

    try {
      const response = await fetch('/api/newsletter/unsubscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus('success');
        setMessage(data.message || 'You have been unsubscribed from our newsletter.');
        setEmail('');
      } else {
        setStatus('error');
        setMessage(data.error || 'Failed to unsubscribe. Please try again.');
      }
    } catch (error) {
      console.error('Unsubscribe error:', error);
      setStatus('error');
      setMessage('An error occurred. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-cream-light flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-sm shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-br from-rhosyn-red to-rhosyn-crimson text-white px-8 py-10 text-center">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8" />
            </div>
            <h1 className="font-display text-3xl font-semibold mb-2">
              Newsletter Unsubscribe
            </h1>
            <p className="text-sm opacity-90 uppercase tracking-wider">
              Rhosyn German Shepherds
            </p>
          </div>

          {/* Content */}
          <div className="px-8 py-10">
            {status === 'success' ? (
              <div className="text-center">
                <div className="w-16 h-16 bg-health-green rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-white" />
                </div>
                <h2 className="font-display text-2xl font-semibold text-text-primary mb-3">
                  Unsubscribed Successfully
                </h2>
                <p className="text-text-secondary mb-6">{message}</p>
                <p className="text-sm text-text-muted mb-6">
                  We're sorry to see you go. You can resubscribe at any time from our website.
                </p>
                <Link
                  href="/"
                  className="inline-block bg-rhosyn-red hover:bg-rhosyn-crimson text-white px-8 py-3 rounded-sm font-semibold text-sm uppercase tracking-wider transition-all duration-200 shadow-md hover:shadow-lg"
                >
                  Return to Homepage
                </Link>
              </div>
            ) : status === 'loading' && tokenFromUrl ? (
              <div className="text-center">
                <Loader className="w-12 h-12 text-rhosyn-red animate-spin mx-auto mb-4" />
                <p className="text-text-secondary">Processing your request...</p>
              </div>
            ) : (
              <>
                <div className="text-center mb-8">
                  <h2 className="font-display text-2xl font-semibold text-text-primary mb-3">
                    Unsubscribe from Newsletter
                  </h2>
                  <p className="text-text-secondary">
                    We're sorry to see you go. Enter your email address below to unsubscribe from our newsletter.
                  </p>
                </div>

                <form onSubmit={handleEmailUnsubscribe}>
                  <div className="mb-6">
                    <label htmlFor="email" className="block text-sm font-medium text-text-secondary mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                      <input
                        type="email"
                        id="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (status === 'error') setStatus('idle');
                        }}
                        placeholder="your@email.com"
                        disabled={status === 'loading'}
                        className="w-full pl-12 pr-4 py-3 rounded-sm border border-text-muted/20 text-text-primary placeholder:text-text-light focus:border-rhosyn-red focus:ring-2 focus:ring-rhosyn-red/20 outline-none transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        required
                      />
                    </div>
                  </div>

                  {message && status === 'error' && (
                    <div className="mb-6 flex items-start gap-2 text-sm text-rhosyn-red bg-rose-tint border border-rhosyn-red/20 rounded-sm p-3">
                      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <p>{message}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="w-full bg-rhosyn-red hover:bg-rhosyn-crimson text-white px-6 py-3.5 rounded-sm font-semibold text-sm uppercase tracking-wider transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                  >
                    {status === 'loading' ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        <span>Unsubscribing...</span>
                      </>
                    ) : (
                      <span>Unsubscribe</span>
                    )}
                  </button>

                  <div className="mt-6 text-center">
                    <Link
                      href="/"
                      className="text-sm text-rhosyn-red hover:text-rhosyn-crimson transition-colors"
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
        {status !== 'success' && (
          <div className="mt-6 text-center text-sm text-text-muted">
            <p>If you're having trouble unsubscribing, please contact us directly.</p>
          </div>
        )}
      </div>
    </div>
  );
}
