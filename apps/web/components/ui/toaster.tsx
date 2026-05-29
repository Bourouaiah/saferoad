"use client";

import { useToast } from "./use-toast";
import { Button } from "./button";

export function Toaster() {
  const { toasts, dismiss } = useToast();
  if (!toasts.length) return null;

  return (
    <div className="sr-toaster" role="region" aria-label="Notifications">
      {toasts.map((t) => (
        <div key={t.id} className="sr-toast" role="status" aria-live="polite">
          <div className="sr-toast-title">{t.title}</div>
          {t.description ? <div className="sr-toast-desc">{t.description}</div> : null}
          <div className="sr-toast-actions">
            <Button variant="outline" size="sm" type="button" onClick={() => dismiss(t.id)}>
              OK
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

