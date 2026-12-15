"use client";

import { useState } from "react";

export function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <p className="break-all rounded-lg bg-canvas px-3 py-2.5 font-mono text-[13px] text-[#3d4340]">{url}</p>
      <button
        type="button"
        className="btn self-start"
        onClick={async () => {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
      >
        {copied ? "Copiado ✓" : "Copiar link para enviar ao hóspede"}
      </button>
    </div>
  );
}
