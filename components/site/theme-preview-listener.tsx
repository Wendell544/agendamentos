// components/site/theme-preview-listener.tsx
"use client";

/**
 * Só funciona quando o site está aberto DENTRO do painel (tela Aparência):
 * recebe as cores em edição e aplica na hora, sem salvar nada.
 * Mensagens de outros sites são ignoradas.
 */
import { useEffect } from "react";

import { isPreviewThemeMessage, PREVIEW_READY_MESSAGE } from "@/lib/theme/preview";

export function ThemePreviewListener() {
  useEffect(() => {
    if (window.self === window.top) return;
    const origin = window.location.origin;

    function onMessage(event: MessageEvent) {
      if (event.origin !== origin || !isPreviewThemeMessage(event.data)) return;
      const root = document.documentElement;
      for (const [name, value] of Object.entries(event.data.variables)) {
        if (name.startsWith("--") && typeof value === "string") root.style.setProperty(name, value);
      }
      root.classList.toggle("dark", event.data.mode === "dark");
      root.dataset.buttonStyle = event.data.buttonStyle;
    }

    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: PREVIEW_READY_MESSAGE }, origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return null;
}
