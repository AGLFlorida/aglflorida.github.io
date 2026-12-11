'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface FormData {
  name: string;
  email: string;
  message: string;
}

interface ValidationErrors {
  name?: string;
  email?: string;
  message?: string;
  captcha?: string;
}

interface TurnstileOptions {
  sitekey: string;
  callback: (token: string) => void;
  'expired-callback': () => void;
  'error-callback': () => void;
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileOptions) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
}

type Status = 'sending' | 'success' | 'error' | null;

const success = "Got it. We'll be in touch within a few business days.";

const CONTACT_ENDPOINT = '/api/contact';
const DEFAULT_ERROR = 'Error sending message. Please try again.';
const TURNSTILE_SCRIPT_URL =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
// Turnstile's always-passing dummy key; the server rejects its tokens unless it uses a dummy secret
const TURNSTILE_DUMMY_SITE_KEY = '1x00000000000000000000AA';

// Without a key, only non-production builds use the dummy key; production shows a notice instead
function getSiteKey(): string {
  const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  if (key) {
    return key;
  }
  return process.env.NODE_ENV === 'production' ? '' : TURNSTILE_DUMMY_SITE_KEY;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export default function ContactForm() {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    message: '',
  });

  const [status, setStatus] = useState<Status>(null);
  // After a send the form is replaced by the confirmation
  const sent = status === 'success';
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  // The widget loads on first interaction so visitors who never use the form load nothing
  const [widgetWanted, setWidgetWanted] = useState(false);
  const siteKey = getSiteKey();
  const [widgetFailed, setWidgetFailed] = useState(false);
  const confirmation = useRef<HTMLParagraphElement>(null);
  const widgetContainer = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);

  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});

  const handleToken = useCallback((token: string | null) => {
    setCaptchaToken(token);
    if (token) {
      setValidationErrors((current) => ({ ...current, captcha: undefined }));
    }
  }, []);

  useEffect(() => {
    const container = widgetContainer.current;
    if (sent || !widgetWanted || !container || !siteKey) {
      return;
    }
    let cancelled = false;

    const render = () => {
      if (cancelled || !window.turnstile || widgetId.current) {
        return;
      }
      widgetId.current = window.turnstile.render(container, {
        sitekey: siteKey,
        callback: (token) => handleToken(token),
        'expired-callback': () => handleToken(null),
        'error-callback': () => handleToken(null),
      });
    };

    setWidgetFailed(false);
    // A failed script element is dropped so the next mount creates a fresh one
    const onScriptError = () => {
      script?.remove();
      setWidgetFailed(true);
    };
    let script: HTMLScriptElement | null = null;
    if (window.turnstile) {
      render();
    } else {
      script = document.querySelector<HTMLScriptElement>(`script[src="${TURNSTILE_SCRIPT_URL}"]`);
      if (!script) {
        script = document.createElement('script');
        script.src = TURNSTILE_SCRIPT_URL;
        script.async = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', render);
      script.addEventListener('error', onScriptError);
    }

    return () => {
      cancelled = true;
      script?.removeEventListener('load', render);
      script?.removeEventListener('error', onScriptError);
      if (widgetId.current) {
        window.turnstile?.remove(widgetId.current);
        widgetId.current = undefined;
      }
    };
  }, [handleToken, widgetWanted, siteKey, sent]);

  // The form unmounts on success, so focus moves to the confirmation
  useEffect(() => {
    if (sent) {
      confirmation.current?.focus();
    }
  }, [sent]);

  // Tokens are single use, so the widget resets after every attempt
  const resetWidget = () => {
    setCaptchaToken(null);
    if (widgetId.current) {
      window.turnstile?.reset(widgetId.current);
    }
  };

  const validateForm = (): boolean => {
    const errors: ValidationErrors = {};

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.message.trim()) {
      errors.message = 'Message is required';
    }

    if (!captchaToken) {
      errors.captcha = 'Please complete the verification';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear validation error for this field when user starts typing
    if (validationErrors[name as keyof ValidationErrors]) {
      setValidationErrors({ ...validationErrors, [name]: undefined });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMessage(null);
    setValidationErrors({});

    // Honeypot check
    const honeypot = (e.currentTarget.elements.namedItem('website') as HTMLInputElement).value;
    if (honeypot) {
      setStatus('error');
      return;
    }

    // Validate form
    if (!validateForm()) {
      setStatus('error');
      return;
    }

    try {
      const response = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, website: '', token: captchaToken }),
      });

      if (!response.ok) {
        const result: { error?: string } = await response.json().catch(() => ({}));
        setErrorMessage(result.error || DEFAULT_ERROR);
        setStatus('error');
        resetWidget();
        return;
      }

      setStatus('success');
      setFormData({ name: '', email: '', message: '' });
    } catch (error) {
      // Only log in development
      if (process.env.NODE_ENV === 'development') {
        console.error('Form submission error:', error);
      }
      setErrorMessage(DEFAULT_ERROR);
      setStatus('error');
      resetWidget();
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md border border-gray-100">
      <h2 className="font-heading text-h3 font-semibold mb-4">Contact Us</h2>
      {!sent && (
        <>
          <p className="text-m mb-4">Expect to hear back from us within 3-5 business days.</p>
          <form
            onSubmit={handleSubmit}
            onFocus={() => setWidgetWanted(true)}
            className="space-y-4"
            noValidate
          >
            <div>
              <label htmlFor="name" className="block text-sm font-medium">
                Name:{' '}
                <span className="text-red-600" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                id="name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                aria-invalid={!!validationErrors.name}
                aria-describedby={validationErrors.name ? 'name-error' : undefined}
                className={`w-full p-2 border rounded-md ${
                  validationErrors.name ? 'border-red-500' : ''
                }`}
              />
              {validationErrors.name && (
                <p id="name-error" className="text-red-600 text-sm mt-1" role="alert">
                  {validationErrors.name}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium">
                Email:{' '}
                <span className="text-red-600" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                aria-invalid={!!validationErrors.email}
                aria-describedby={validationErrors.email ? 'email-error' : undefined}
                className={`w-full p-2 border rounded-md ${
                  validationErrors.email ? 'border-red-500' : ''
                }`}
              />
              {validationErrors.email && (
                <p id="email-error" className="text-red-600 text-sm mt-1" role="alert">
                  {validationErrors.email}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-medium">
                Message:{' '}
                <span className="text-red-600" aria-hidden="true">
                  *
                </span>
              </label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows={5}
                aria-invalid={!!validationErrors.message}
                aria-describedby={validationErrors.message ? 'message-error' : undefined}
                className={`w-full p-2 border rounded-md ${
                  validationErrors.message ? 'border-red-500' : ''
                }`}
              />
              {validationErrors.message && (
                <p id="message-error" className="text-red-600 text-sm mt-1" role="alert">
                  {validationErrors.message}
                </p>
              )}
            </div>
            {/* Honeypot field - hidden from users and screen readers */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{ position: 'absolute', left: '-9999px' }}
            />
            <div className="flex justify-center my-4" aria-live="polite">
              <div>
                <div ref={widgetContainer} className="min-h-[65px]" />
                {(!siteKey || widgetFailed) && (
                  <p className="text-red-600 text-sm mt-1 text-center" role="alert">
                    {siteKey
                      ? 'Verification could not load. Disable content blockers and reload the page.'
                      : 'This form is unavailable here. Please use aglflorida.com.'}
                  </p>
                )}
                {validationErrors.captcha && (
                  <p className="text-red-600 text-sm mt-1 text-center" role="alert">
                    {validationErrors.captcha}
                  </p>
                )}
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-gray-800 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-700 hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={status === 'sending' || !siteKey}
              aria-busy={status === 'sending'}
            >
              {status === 'sending' ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Sending...
                </span>
              ) : (
                'Send Message'
              )}
            </button>
          </form>
        </>
      )}
      <div aria-live="polite" aria-atomic="true">
        {status === 'success' && (
          <p ref={confirmation} tabIndex={-1} className="text-green-600" role="status">
            {success}
          </p>
        )}
        {status === 'error' && !Object.keys(validationErrors).length && (
          <p className="text-red-600" role="alert">
            {errorMessage || DEFAULT_ERROR}
          </p>
        )}
      </div>
    </div>
  );
}
