"use client";

import { useEffect, useEffectEvent, useRef } from "react";

type Props = {
  siteKey: string;
  onToken: (token: string) => void;
  onExpire?: () => void;
  onError?: () => void;
};

declare global {
  interface Window {
    turnstile?: {
      render: (
        element: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
          theme?: "light" | "dark" | "auto";
        },
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

/**
 * Cloudflare Turnstile widget — only mount when a site key is provided.
 */
export function TurnstileWidget({ siteKey, onToken, onExpire, onError }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  const handleToken = useEffectEvent((token: string) => {
    onToken(token);
  });
  const handleExpire = useEffectEvent(() => {
    onExpire?.();
  });
  const handleError = useEffectEvent(() => {
    onError?.();
  });

  useEffect(() => {
    let cancelled = false;

    function mount() {
      if (cancelled || !containerRef.current || !window.turnstile) return;
      if (widgetIdRef.current) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        callback: (token) => handleToken(token),
        "expired-callback": () => handleExpire(),
        "error-callback": () => handleError(),
        theme: "light",
      });
    }

    function fail(event: Event) {
      // Drop the failed tag so the next mount can load the script again.
      (event.currentTarget as HTMLScriptElement).remove();
      if (!cancelled) handleError();
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-mirori-turnstile="true"]',
    );

    if (window.turnstile) {
      mount();
    } else if (existing) {
      existing.addEventListener("load", mount);
      existing.addEventListener("error", fail);
    } else {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.dataset.miroriTurnstile = "true";
      script.addEventListener("load", mount);
      script.addEventListener("error", fail);
      document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [siteKey]);

  return <div ref={containerRef} className="mt-2" />;
}
