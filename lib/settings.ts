// lib/settings.ts
/**
 * Dados da empresa (tabela "settings"): tipos, valores PADRÃO e funções
 * de apoio. Os valores padrão só aparecem se o banco estiver vazio.
 */
import type { Json, Tables } from "@/types/database";

export type BusinessType = Tables<"settings">["business_type"];

export const BUSINESS_TYPE_LABELS: Record<BusinessType, { label: string; help: string }> = {
  services: { label: "Serviços", help: "Clientes agendam horários pelo site." },
  products: { label: "Produtos", help: "Catálogo com pedido pelo WhatsApp (sem agendamento)." },
  both: { label: "Serviços e produtos", help: "Agendamento online e catálogo de produtos." },
};

/* ----------------------------- Redes sociais ----------------------------- */

export const SOCIAL_NETWORKS = [
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/suaempresa" },
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/suaempresa" },
  { key: "tiktok", label: "TikTok", placeholder: "https://tiktok.com/@suaempresa" },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@suaempresa" },
  { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/company/suaempresa" },
  { key: "x", label: "X (Twitter)", placeholder: "https://x.com/suaempresa" },
  { key: "pinterest", label: "Pinterest", placeholder: "https://pinterest.com/suaempresa" },
  { key: "threads", label: "Threads", placeholder: "https://threads.net/@suaempresa" },
] as const;

export type SocialKey = (typeof SOCIAL_NETWORKS)[number]["key"];
export type SocialLinks = Record<SocialKey, string>;

/* --------------------------- Textos das páginas --------------------------- */

export const PAGE_TEXT_FIELDS = [
  { key: "header_cta", label: "Botão do cabeçalho", help: "Ex.: Agendar horário", multiline: false },
  { key: "catalog_title", label: "Catálogo: título", help: "", multiline: false },
  { key: "catalog_subtitle", label: "Catálogo: subtítulo", help: "", multiline: true },
  { key: "booking_title", label: "Agendamento: título", help: "", multiline: false },
  { key: "booking_subtitle", label: "Agendamento: subtítulo", help: "", multiline: true },
  { key: "booking_success_title", label: "Confirmação: título", help: "", multiline: false },
  { key: "booking_success_pending", label: "Confirmação: texto quando fica pendente", help: "", multiline: true },
  { key: "booking_success_confirmed", label: "Confirmação: texto quando já fica confirmado", help: "", multiline: true },
  {
    key: "booking_whatsapp_message",
    label: "Mensagem de confirmação pelo WhatsApp",
    help: "Use {servico}, {profissional}, {data}, {hora}, {nome} e {codigo}.",
    multiline: true,
  },
  { key: "my_booking_title", label: "Meu agendamento: título", help: "", multiline: false },
  { key: "my_booking_subtitle", label: "Meu agendamento: subtítulo", help: "", multiline: true },
  {
    key: "product_whatsapp_message",
    label: "Mensagem de pedido de produto pelo WhatsApp",
    help: "Use {produto}, {preco} e {link}.",
    multiline: true,
  },
  { key: "not_found_title", label: "Página não encontrada: título", help: "", multiline: false },
  { key: "not_found_message", label: "Página não encontrada: texto", help: "", multiline: true },
  {
    key: "customer_contact_message",
    label: "Painel: mensagem ao chamar um cliente no WhatsApp",
    help: "Use {nome}, {servico}, {data} e {hora}.",
    multiline: true,
  },
] as const;

export type PageTextKey = (typeof PAGE_TEXT_FIELDS)[number]["key"];
export type PageTexts = Record<PageTextKey, string>;

export const DEFAULT_PAGE_TEXTS: PageTexts = {
  header_cta: "Agendar horário",
  catalog_title: "Catálogo",
  catalog_subtitle: "Conheça nossos serviços e produtos.",
  booking_title: "Agende seu horário",
  booking_subtitle: "Escolha o serviço, o profissional e o melhor horário para você.",
  booking_success_title: "Agendamento recebido!",
  booking_success_pending: "Recebemos seu pedido. Vamos confirmar o horário com você em breve.",
  booking_success_confirmed: "Tudo certo! Seu horário está confirmado.",
  booking_whatsapp_message:
    "Olá! Acabei de agendar pelo site.\n\nServiço: {servico}\nProfissional: {profissional}\nData: {data} às {hora}\nNome: {nome}\nCódigo: {codigo}",
  my_booking_title: "Meu agendamento",
  my_booking_subtitle:
    "Digite o código que você recebeu e o seu WhatsApp para ver ou cancelar o agendamento.",
  product_whatsapp_message: "Olá! Tenho interesse em: {produto} ({preco}).\n{link}",
  not_found_title: "Página não encontrada",
  not_found_message: "O endereço que você procurou não existe ou foi removido.",
  customer_contact_message:
    "Olá, {nome}! Tudo bem? Estamos falando sobre o seu agendamento de {servico} no dia {data} às {hora}.",
};

/* --------------------------------- Rodapé --------------------------------- */

export type FooterSettings = {
  about: string;
  show_contact: boolean;
  show_social: boolean;
  show_hours: boolean;
  copyright: string;
  /** Títulos das colunas do rodapé */
  links_title: string;
  contact_title: string;
  hours_title: string;
};

export const DEFAULT_FOOTER: FooterSettings = {
  about: "Atendimento de qualidade, com hora marcada e sem complicação.",
  show_contact: true,
  show_social: true,
  show_hours: true,
  copyright: "© {ano} {empresa}. Todos os direitos reservados.",
  links_title: "Links",
  contact_title: "Contato",
  hours_title: "Horários",
};

/* ------------------------------ Configurações ----------------------------- */

export type SiteSettings = Omit<
  Tables<"settings">,
  "social" | "page_texts" | "footer" | "singleton" | "created_at" | "updated_at"
> & {
  social: SocialLinks;
  page_texts: PageTexts;
  footer: FooterSettings;
};

const EMPTY_SOCIAL = Object.fromEntries(
  SOCIAL_NETWORKS.map((network) => [network.key, ""]),
) as SocialLinks;

export const DEFAULT_SETTINGS: SiteSettings = {
  id: "",
  business_name: "Minha Empresa",
  business_type: "both",
  tagline: "",
  description: "",
  whatsapp: "",
  phone: "",
  email: "",
  address_line: "",
  city: "",
  state: "",
  postal_code: "",
  map_url: "",
  social: EMPTY_SOCIAL,
  whatsapp_message: "Olá! Vim pelo site e gostaria de mais informações.",
  show_whatsapp_button: true,
  timezone: "America/Sao_Paulo",
  seo_title: "",
  seo_description: "",
  seo_image_id: null,
  booking_enabled: true,
  use_professionals: true,
  booking_auto_confirm: false,
  booking_buffer_minutes: 0,
  booking_min_notice_minutes: 60,
  booking_max_days_ahead: 30,
  booking_slot_interval: 30,
  booking_cancel_notice_minutes: 120,
  page_texts: DEFAULT_PAGE_TEXTS,
  footer: DEFAULT_FOOTER,
};

function asObject(value: Json | undefined): Record<string, Json | undefined> {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function pickStrings<T extends Record<string, string>>(defaults: T, value: Json | undefined): T {
  const source = asObject(value);
  const result = { ...defaults };
  for (const key of Object.keys(defaults) as (keyof T)[]) {
    const candidate = source[key as string];
    if (typeof candidate === "string") result[key] = candidate as T[keyof T];
  }
  return result;
}

export function normalizeFooter(value: Json | undefined): FooterSettings {
  const source = asObject(value);
  const bool = (key: keyof FooterSettings, fallback: boolean) =>
    typeof source[key] === "boolean" ? (source[key] as boolean) : fallback;
  const text = (key: keyof FooterSettings, fallback: string) =>
    typeof source[key] === "string" ? (source[key] as string) : fallback;
  return {
    about: text("about", DEFAULT_FOOTER.about),
    show_contact: bool("show_contact", DEFAULT_FOOTER.show_contact),
    show_social: bool("show_social", DEFAULT_FOOTER.show_social),
    show_hours: bool("show_hours", DEFAULT_FOOTER.show_hours),
    copyright: text("copyright", DEFAULT_FOOTER.copyright),
    links_title: text("links_title", DEFAULT_FOOTER.links_title),
    contact_title: text("contact_title", DEFAULT_FOOTER.contact_title),
    hours_title: text("hours_title", DEFAULT_FOOTER.hours_title),
  };
}

/** Converte a linha do banco, completando o que faltar com o padrão. */
export function normalizeSettings(row: Tables<"settings"> | null): SiteSettings {
  if (!row) return DEFAULT_SETTINGS;
  const { social, page_texts, footer, ...rest } = row;
  return {
    ...rest,
    social: pickStrings(EMPTY_SOCIAL, social),
    page_texts: pickStrings(DEFAULT_PAGE_TEXTS, page_texts),
    footer: normalizeFooter(footer),
  };
}

/* ------------------------------ Atalhos úteis ----------------------------- */

/** O negócio trabalha com serviços (agenda)? */
export function hasServices(settings: Pick<SiteSettings, "business_type">) {
  return settings.business_type !== "products";
}

/** O negócio vende produtos (pedido pelo WhatsApp)? */
export function hasProducts(settings: Pick<SiteSettings, "business_type">) {
  return settings.business_type !== "services";
}

/** O agendamento online está disponível para o visitante? */
export function isBookingOpen(
  settings: Pick<SiteSettings, "business_type" | "booking_enabled">,
) {
  return hasServices(settings) && settings.booking_enabled;
}

/** Endereço em uma linha (só com as partes preenchidas). */
export function formatAddress(
  settings: Pick<SiteSettings, "address_line" | "city" | "state" | "postal_code">,
): string {
  const cityState = [settings.city, settings.state].filter(Boolean).join("/");
  return [settings.address_line, cityState, settings.postal_code]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}

/** Link para abrir o endereço no Google Maps. */
export function mapsLink(settings: SiteSettings): string | null {
  const custom = settings.map_url.trim();
  if (custom && !custom.includes("/maps/embed")) return custom;
  const address = formatAddress(settings);
  if (!address) return custom || null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

/** Endereço do mapa para exibir dentro do site (iframe), sem chave de API. */
export function mapsEmbedUrl(settings: SiteSettings): string | null {
  const custom = settings.map_url.trim();
  if (custom.includes("/maps/embed")) return custom;
  const address = formatAddress(settings);
  if (!address) return null;
  return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=16&output=embed`;
}

/** Texto com {ano} e {empresa} trocados pelos valores reais. */
export function fillCopyright(settings: SiteSettings): string {
  return settings.footer.copyright
    .replaceAll("{ano}", String(new Date().getFullYear()))
    .replaceAll("{empresa}", settings.business_name);
}
