'use client';

import { useState, FormEvent } from 'react';
import { Mail, CheckCircle, AlertCircle, Loader } from 'lucide-react';

interface NewsletterSignupProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export default function NewsletterSignup({
  variant = 'light',
  className = ''
}: NewsletterSignupProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Inline validation
    if (!email.trim()) {
      setStatus('error');
      setMessage('Please enter your email address');
      return;
    }

    if (!validateEmail(email)) {
      setStatus('error');
      setMessage('Please enter a valid email address');
      return;
    }

    setStatus('loading');
    setMessage('');

    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus('success');
        setMessage(data.message || 'Please check your email to confirm your subscription.');
        setEmail('');
      } else {
        setStatus('error');
        setMessage(data.error || 'Something went wrong. Please try again.');
      }
    } catch (error) {
      console.error('Newsletter subscription error:', error);
      setStatus('error');
      setMessage('Unable to subscribe. Please try again later.');
    }
  };

  const isDark = variant === 'dark';

  return (
    <div className={className}>
      <form onSubmit={handleSubmit} className="w-full max-w-md">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Mail
              className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${
                isDark ? 'text-white/50' : 'text-text-muted'
              }`}
            />
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === 'error') setStatus('idle');
              }}
              placeholder="Enter your email"
              disabled={status === 'loading' || status === 'success'}
              className={`w-full pl-12 pr-4 py-3.5 rounded-sm border transition-all duration-200 font-body ${
                isDark
                  ? 'bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:bg-white/10 focus:border-rhosyn-red'
                  : 'bg-white border-text-muted/20 text-text-primary placeholder:text-text-light focus:border-rhosyn-red focus:ring-2 focus:ring-rhosyn-red/20'
              } ${
                status === 'error'
                  ? 'border-rhosyn-red'
                  : ''
              } disabled:opacity-50 disabled:cursor-not-allowed outline-none`}
            />
          </div>
          <button
            type="submit"
            disabled={status === 'loading' || status === 'success'}
            className={`px-8 py-3.5 rounded-sm font-body font-semibold text-sm uppercase tracking-wider transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 whitespace-nowrap ${
              isDark
                ? 'bg-rhosyn-red hover:bg-rhosyn-crimson text-white shadow-md hover:shadow-lg hover:-translate-y-0.5'
                : 'bg-rhosyn-red hover:bg-rhosyn-crimson text-white shadow-md hover:shadow-lg hover:-translate-y-0.5'
            }`}
          >
            {status === 'loading' ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                <span>Subscribing...</span>
              </>
            ) : status === 'success' ? (
              <>
                <CheckCircle className="w-4 h-4" />
                <span>Subscribed!</span>
              </>
            ) : (
              <span>Subscribe</span>
            )}
          </button>
        </div>

        {/* Feedback message */}
        {message && (
          <div
            className={`mt-3 flex items-start gap-2 text-sm ${
              status === 'success'
                ? isDark ? 'text-health-green-light' : 'text-health-green'
                : isDark ? 'text-rhosyn-light' : 'text-rhosyn-red'
            }`}
          >
            {status === 'success' ? (
              <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            )}
            <p>{message}</p>
          </div>
        )}
      </form>
    </div>
  );
}
