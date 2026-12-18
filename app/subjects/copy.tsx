"use client";

import { useState } from "react";

export function Copy({ context }: { context: string }) {
  const [state, setState] = useState<"ready" | "done" | "manual">("ready");
  async function copy() {
    try {
      await navigator.clipboard.writeText(context);
      setState("done");
      setTimeout(() => setState("ready"), 2500);
    } catch {
      setState("manual");
    }
  }
  return (
    <>
      <button type="button" onClick={copy} aria-live="polite">
        {state === "done" ? "Copied" : "Copy question"}
      </button>
      {state === "manual" && (
        <textarea
          aria-label="Select and copy this question"
          readOnly
          value={context}
          onFocus={(e) => e.target.select()}
        />
      )}
    </>
  );
}
