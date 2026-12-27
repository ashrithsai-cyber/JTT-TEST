import { useEffect, useRef } from "react";

let scriptPromise;

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.addEventListener("load", () => {
        if (window.turnstile) resolve(window.turnstile);
        else reject(new Error("Anti-spam verification did not initialize."));
      }, { once: true });
      script.addEventListener("error", () => {
        scriptPromise = null;
        reject(new Error("Anti-spam verification could not load."));
      }, { once: true });
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

export function TurnstileWidget({ siteKey, resetKey, onToken, onError }) {
  const containerRef = useRef(null);

  useEffect(() => {
    let active = true;
    let widgetId;
    onToken("");
    onError("");

    loadTurnstile()
      .then((turnstile) => {
        if (!active || !containerRef.current) return;
        widgetId = turnstile.render(containerRef.current, {
          sitekey: siteKey,
          action: "enquiry",
          callback: (token) => {
            if (active) onToken(token);
          },
          "expired-callback": () => {
            if (active) onToken("");
          },
          "error-callback": () => {
            if (active) {
              onToken("");
              onError("Anti-spam verification failed to load. Please retry.");
            }
          },
        });
      })
      .catch(() => {
        if (active) onError("Anti-spam verification is unavailable. Please try again later.");
      });

    return () => {
      active = false;
      if (widgetId !== undefined) window.turnstile?.remove(widgetId);
    };
  }, [siteKey, resetKey, onToken, onError]);

  return <div className="turnstile-widget" ref={containerRef} aria-label="Anti-spam verification" />;
}
