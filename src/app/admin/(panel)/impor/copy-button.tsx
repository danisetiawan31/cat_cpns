"use client";

import { CopyIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <Button
      variant="outline"
      className="rounded-full px-4"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
      }}
    >
      <CopyIcon aria-hidden />
      {copied ? "Tersalin" : "Salin"}
    </Button>
  );
}
