import type { NextConfig } from "next";

type RemotePattern = NonNullable<
  NonNullable<NextConfig["images"]>["remotePatterns"]
>[number];

/**
 * Libera as fotos do Supabase Storage no componente <Image> do Next.js.
 * Cada cliente tem o seu próprio projeto Supabase, então aceitamos qualquer
 * endereço "*.supabase.co" e também um domínio próprio do Supabase, se houver.
 * Também funciona com o Supabase rodando no computador (localhost).
 */
function supabaseImages(): {
  patterns: RemotePattern[];
  isLocal: boolean;
} {
  const patterns: RemotePattern[] = [
    {
      protocol: "https",
      hostname: "*.supabase.co",
      pathname: "/storage/v1/object/public/**",
    },
  ];
  let isLocal = false;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (supabaseUrl) {
    try {
      const { protocol, hostname, port } = new URL(supabaseUrl);
      isLocal = hostname === "localhost" || hostname === "127.0.0.1";
      if (isLocal || !hostname.endsWith(".supabase.co")) {
        patterns.push({
          protocol: protocol === "http:" ? "http" : "https",
          hostname,
          port,
          pathname: "/storage/v1/object/public/**",
        });
      }
    } catch {
      // Endereço inválido: o erro aparece ao conectar no Supabase.
    }
  }

  return { patterns, isLocal };
}

const supabase = supabaseImages();

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: supabase.patterns,
    // Só liga quando o Supabase está no próprio computador (desenvolvimento).
    dangerouslyAllowLocalIP: supabase.isLocal,
    // Cada foto enviada ganha um endereço novo e nunca muda,
    // então a versão otimizada pode ficar guardada por 31 dias.
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Só o próprio site pode se exibir dentro de um <iframe>
          // (usado pela prévia ao vivo do painel).
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
