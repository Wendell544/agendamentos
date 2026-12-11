// components/admin/media/media-image.tsx
/* eslint-disable @next/next/no-img-element -- Miniaturas do painel: as fotos já são otimizadas no envio, e assim não gastamos a cota de otimização de imagens da Vercel. */
/** Foto da biblioteca exibida no painel. */
export function MediaImage({ alt = "", loading = "lazy", ...props }: React.ComponentProps<"img">) {
  return <img alt={alt} loading={loading} decoding="async" {...props} />;
}
