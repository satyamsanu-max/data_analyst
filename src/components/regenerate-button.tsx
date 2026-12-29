"use client";

import { useState, useTransition } from "react";
import { RefreshCw } from "lucide-react";
import { regeneratePlanAction } from "@/app/actions";
import { Button } from "./ui";

export function RegenerateButton({ finished }: { finished: number }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">
          {finished > 0
            ? `Keep the ${finished} you finished and replace the rest?`
            : "Replace today\u2019s questions?"}
        </span>
        <Button
          size="sm"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await regeneratePlanAction();
              setError(r.ok ? null : r.error);
              setConfirming(false);
            })
          }
        >
          {pending ? "Choosing\u2026" : "Replace"}
        </Button>
        <Button size="sm" variant="ghost" disabled={pending} onClick={() => setConfirming(false)}>
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {error && <span className="text-xs text-destructive">{error}</span>}
      <Button size="sm" variant="outline" onClick={() => setConfirming(true)}>
        <RefreshCw className="size-4" />
        Refresh set
      </Button>
    </div>
  );
}
