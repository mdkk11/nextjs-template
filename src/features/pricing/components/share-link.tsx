import { useState } from "react";

import { LinkIcon } from "@/components/icons/link-icon";
import { Button } from "@/components/ui/button/button";

export function ShareLink({
  query,
  disabled,
  copy,
}: {
  query: string;
  disabled: boolean;
  copy: (url: string) => Promise<void>;
}) {
  const [status, setStatus] = useState<
    { kind: "idle" | "copied" } | { kind: "fallback"; url: string }
  >({ kind: "idle" });
  async function share() {
    const url = new URL(window.location.href);
    url.search = query;
    try {
      await copy(url.href);
      setStatus({ kind: "copied" });
    } catch {
      setStatus({ kind: "fallback", url: url.href });
    }
  }
  return (
    <div className="relative">
      <Button variant="secondary" className="px-3" disabled={disabled} onClick={() => void share()}>
        <LinkIcon size={16} />
        <span aria-live="polite">{status.kind === "copied" ? "Link copied" : "Share link"}</span>
      </Button>
      {status.kind === "fallback" && (
        <div className="absolute top-full right-0 z-10 mt-2 w-64 rounded-xl border border-border bg-white p-3 text-sm shadow-lg">
          <label>
            Copy this link manually
            <input
              readOnly
              className="mt-1 w-full rounded border border-border p-1"
              value={status.url}
              onFocus={(e) => e.target.select()}
            />
          </label>
          <Button variant="ghost" className="mt-1" onClick={() => setStatus({ kind: "idle" })}>
            Done
          </Button>
        </div>
      )}
    </div>
  );
}
