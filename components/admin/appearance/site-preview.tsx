// components/admin/appearance/site-preview.tsx
"use client";

/**
 * Prévia ao vivo: o site real dentro de um quadro, no tamanho de
 * computador ou de celular, recebendo o tema que está sendo editado.
 */
import { ExternalLink, Monitor, Smartphone } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { buildPreviewMessage, PREVIEW_READY_MESSAGE } from "@/lib/theme/preview";
import type { ThemeConfig } from "@/lib/theme/types";
import { cn } from "@/lib/utils";

type Device = "desktop" | "mobile";

const FRAME_WIDTH: Record<Device, number> = { desktop: 1280, mobile: 390 };

type SitePreviewProps = {
  theme: ThemeConfig;
  pages: { value: string; label: string }[];
  /** Muda depois de salvar, para recarregar a prévia (logos, ícone...). */
  reloadKey?: string;
  defaultDevice?: Device;
  height?: number;
  className?: string;
};

export function SitePreview({ theme, pages, reloadKey = "", defaultDevice = "desktop", height = 640, className }: SitePreviewProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [device, setDevice] = useState<Device>(defaultDevice);
  const [page, setPage] = useState(pages[0]?.value ?? "/");
  const [boxWidth, setBoxWidth] = useState(0);

  const sendTheme = useCallback(() => {
    frameRef.current?.contentWindow?.postMessage(buildPreviewMessage(theme), window.location.origin);
  }, [theme]);

  // Envia o tema sempre que algo muda.
  useEffect(() => {
    sendTheme();
  }, [sendTheme]);

  // O site avisa quando está pronto para receber o tema.
  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      if ((event.data as { type?: string } | null)?.type === PREVIEW_READY_MESSAGE) sendTheme();
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [sendTheme]);

  // Ajusta a escala do quadro à largura disponível.
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => setBoxWidth(entry.contentRect.width));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const frameWidth = FRAME_WIDTH[device];
  const scale = boxWidth > 0 ? Math.min(1, boxWidth / frameWidth) : 1;

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={device}
          onValueChange={(value) => value && setDevice(value as Device)}
          aria-label="Tamanho da prévia"
        >
          <ToggleGroupItem value="desktop" aria-label="Computador">
            <Monitor />
            <span className="hidden sm:inline">Computador</span>
          </ToggleGroupItem>
          <ToggleGroupItem value="mobile" aria-label="Celular">
            <Smartphone />
            <span className="hidden sm:inline">Celular</span>
          </ToggleGroupItem>
        </ToggleGroup>
        <Select value={page} onValueChange={setPage}>
          <SelectTrigger size="sm" className="w-40" aria-label="Página da prévia">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {pages.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button asChild variant="ghost" size="sm" className="ml-auto">
          <a href={page} target="_blank" rel="noopener noreferrer">
            <ExternalLink />
            Abrir site
          </a>
        </Button>
      </div>

      <div
        ref={boxRef}
        className={cn("overflow-hidden rounded-lg border bg-muted", device === "mobile" && "flex justify-center")}
        style={{ height }}
      >
        <div
          style={{
            width: frameWidth,
            height: height / scale,
            transform: scale < 1 ? `scale(${scale})` : undefined,
            transformOrigin: "top left",
            flexShrink: 0,
          }}
          className={cn(device === "mobile" && "border-x bg-background shadow-sm")}
        >
          <iframe
            key={`${page}|${reloadKey}`}
            ref={frameRef}
            src={page}
            title="Prévia do site"
            onLoad={sendTheme}
            className="size-full border-0 bg-background"
          />
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        A prévia mostra as mudanças antes de salvar. Visitantes só veem depois que você clicar em “Salvar”.
      </p>
    </div>
  );
}
