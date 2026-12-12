// lib/sections/registry.tsx
/**
 * REGISTRO ÚNICO DE SEÇÕES
 *
 * Cada tipo de seção da página inicial é declarado UMA vez aqui, com:
 * - nome e descrição (aparecem no painel em "Adicionar seção");
 * - campos do formulário (o painel monta o formulário sozinho);
 * - conteúdo e estilo padrão (usados ao adicionar a seção);
 * - componente que desenha a seção no site.
 *
 * Para criar um tipo novo: crie o componente em components/sections/ e
 * adicione uma entrada em SECTION_REGISTRY. Nada mais precisa mudar
 * (nem o banco de dados).
 */
import "server-only";

import {
  Award,
  CircleHelp,
  Contact,
  Images,
  Info,
  LayoutTemplate,
  MapPin,
  Megaphone,
  Quote,
  Star,
  Tags,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { AboutSection, type AboutContent } from "@/components/sections/about-section";
import { CategoriesSection, type CategoriesContent } from "@/components/sections/categories-section";
import { ContactSection, type ContactContent } from "@/components/sections/contact-section";
import { CtaSection, type CtaContent } from "@/components/sections/cta-section";
import { FaqSection, type FaqContent } from "@/components/sections/faq-section";
import { FeaturedSection, type FeaturedContent } from "@/components/sections/featured-section";
import { GallerySection, type GalleryContent } from "@/components/sections/gallery-section";
import { HeroSection, type HeroContent } from "@/components/sections/hero-section";
import { LocationSection, type LocationContent } from "@/components/sections/location-section";
import { StatsSection, type StatsContent } from "@/components/sections/stats-section";
import { TeamSection, type TeamContent } from "@/components/sections/team-section";
import { TestimonialsSection, type TestimonialsContent } from "@/components/sections/testimonials-section";
import type { SectionComponentProps } from "@/components/sections/types";

import { DEFAULT_SECTION_STYLE } from "./content";
import type { SectionContent, SectionDataSource, SectionField, SectionStyle, SectionTypeInfo } from "./types";

/* ------------------------------ Definição ------------------------------ */

export type SectionDefinition = {
  label: string;
  description: string;
  icon: LucideIcon;
  /** Telas do painel onde ficam os dados que a seção mostra (atalhos no editor). */
  dataSources: SectionDataSource[];
  fields: SectionField[];
  defaultContent: SectionContent;
  defaultStyle: SectionStyle;
  render: (props: SectionComponentProps<SectionContent>) => ReactNode;
};

function defineSection<C extends SectionContent>(definition: {
  label: string;
  description: string;
  icon: LucideIcon;
  dataSources?: SectionDataSource[];
  fields: SectionField[];
  defaultContent: C;
  defaultStyle?: Partial<SectionStyle>;
  component: (props: SectionComponentProps<C>) => ReactNode | Promise<ReactNode>;
}): SectionDefinition {
  const { component: Component, defaultStyle, dataSources, ...rest } = definition;
  return {
    ...rest,
    dataSources: dataSources ?? [],
    defaultStyle: { ...DEFAULT_SECTION_STYLE, ...defaultStyle },
    render: (props) => <Component {...props} content={props.content as C} />,
  };
}

/* --------------------------- Campos repetidos --------------------------- */

const eyebrowField: SectionField = {
  type: "text",
  name: "eyebrow",
  label: "Texto pequeno acima do título",
  help: "Opcional. Ex.: Sobre nós",
};
const titleField: SectionField = { type: "text", name: "title", label: "Título" };
const subtitleField: SectionField = { type: "textarea", name: "subtitle", label: "Subtítulo", rows: 2 };
const buttonHelp = "Deixe o texto vazio para esconder o botão.";

/* ------------------------------- Registro ------------------------------- */

export const SECTION_REGISTRY = {
  hero: defineSection<HeroContent>({
    label: "Banner principal",
    description: "A primeira coisa que o visitante vê: título grande, foto e botões.",
    icon: LayoutTemplate,
    fields: [
      eyebrowField,
      { type: "textarea", name: "title", label: "Título", rows: 2 },
      { type: "textarea", name: "subtitle", label: "Subtítulo", rows: 3 },
      {
        type: "images",
        name: "images",
        label: "Fotos de fundo",
        help: "Com mais de uma foto, o banner vira um carrossel. Sem foto, usa as cores do tema.",
        max: 6,
      },
      { type: "link", name: "primaryButton", label: "Botão principal", help: buttonHelp },
      { type: "link", name: "secondaryButton", label: "Segundo botão", help: buttonHelp },
      {
        type: "select",
        name: "height",
        label: "Altura",
        options: [
          { value: "medium", label: "Média" },
          { value: "large", label: "Grande" },
          { value: "full", label: "Tela inteira" },
        ],
      },
      {
        type: "select",
        name: "align",
        label: "Posição do texto",
        options: [
          { value: "center", label: "Centralizado" },
          { value: "left", label: "À esquerda" },
        ],
      },
      {
        type: "number",
        name: "overlay",
        label: "Escurecer a foto (%)",
        help: "Deixa o texto mais fácil de ler em cima da foto.",
        min: 0,
        max: 90,
        step: 5,
      },
    ],
    defaultContent: {
      eyebrow: "",
      title: "Título do banner",
      subtitle: "Uma frase curta que explica o que a sua empresa faz.",
      images: [],
      primaryButton: { label: "Agendar horário", href: "/agendar" },
      secondaryButton: { label: "Ver catálogo", href: "/catalogo" },
      height: "large",
      align: "center",
      overlay: 50,
    },
    defaultStyle: { anchor: "inicio" },
    component: HeroSection,
  }),

  about: defineSection<AboutContent>({
    label: "Sobre",
    description: "Conte a história da empresa, com texto e foto.",
    icon: Info,
    fields: [
      eyebrowField,
      titleField,
      {
        type: "textarea",
        name: "text",
        label: "Texto",
        rows: 7,
        help: "Deixe uma linha em branco para começar outro parágrafo.",
      },
      { type: "image", name: "image", label: "Foto" },
      {
        type: "select",
        name: "imagePosition",
        label: "Posição da foto",
        options: [
          { value: "right", label: "À direita do texto" },
          { value: "left", label: "À esquerda do texto" },
        ],
      },
      { type: "link", name: "button", label: "Botão", help: buttonHelp },
    ],
    defaultContent: {
      eyebrow: "Sobre nós",
      title: "Nossa história",
      text: "Conte aqui como a empresa começou, o que vocês fazem de melhor e por que os clientes confiam em vocês.",
      image: null,
      imagePosition: "right",
      button: { label: "Fale com a gente", href: "whatsapp" },
    },
    defaultStyle: { anchor: "sobre" },
    component: AboutSection,
  }),

  categories: defineSection<CategoriesContent>({
    label: "Categorias",
    description: "Atalhos para as categorias do catálogo.",
    icon: Tags,
    dataSources: [{ label: "Categorias do catálogo", href: "/admin/catalogo/categorias" }],
    fields: [
      eyebrowField,
      titleField,
      subtitleField,
      { type: "number", name: "limit", label: "Quantas categorias mostrar", min: 1, max: 12 },
    ],
    defaultContent: {
      eyebrow: "",
      title: "O que oferecemos",
      subtitle: "Escolha uma categoria e veja todos os detalhes.",
      limit: 6,
    },
    defaultStyle: { background: "muted", anchor: "categorias" },
    component: CategoriesSection,
  }),

  featured: defineSection<FeaturedContent>({
    label: "Itens em destaque",
    description: "Os serviços e produtos marcados como “destaque” no Catálogo.",
    icon: Star,
    dataSources: [{ label: "Catálogo", href: "/admin/catalogo" }],
    fields: [
      eyebrowField,
      titleField,
      subtitleField,
      {
        type: "number",
        name: "limit",
        label: "Quantos itens mostrar",
        help: "Marque os itens como “destaque” na tela Catálogo.",
        min: 1,
        max: 12,
      },
      { type: "link", name: "button", label: "Botão abaixo dos itens", help: buttonHelp },
    ],
    defaultContent: {
      eyebrow: "",
      title: "Mais procurados",
      subtitle: "Os favoritos dos nossos clientes.",
      limit: 6,
      button: { label: "Ver catálogo completo", href: "/catalogo" },
    },
    defaultStyle: { anchor: "destaques" },
    component: FeaturedSection,
  }),

  gallery: defineSection<GalleryContent>({
    label: "Galeria",
    description: "Grade de fotos do espaço ou dos trabalhos (amplia ao tocar).",
    icon: Images,
    fields: [
      titleField,
      subtitleField,
      { type: "images", name: "images", label: "Fotos", max: 24 },
    ],
    defaultContent: {
      title: "Galeria",
      subtitle: "Um pouco do nosso espaço e do nosso trabalho.",
      images: [],
    },
    defaultStyle: { anchor: "galeria" },
    component: GallerySection,
  }),

  testimonials: defineSection<TestimonialsContent>({
    label: "Depoimentos",
    description: "Opiniões de clientes (cadastradas na tela Depoimentos e perguntas).",
    icon: Quote,
    dataSources: [{ label: "Depoimentos", href: "/admin/depoimentos" }],
    fields: [titleField, subtitleField],
    defaultContent: {
      title: "O que dizem nossos clientes",
      subtitle: "A opinião de quem já passou por aqui.",
    },
    defaultStyle: { anchor: "depoimentos" },
    component: TestimonialsSection,
  }),

  team: defineSection<TeamContent>({
    label: "Equipe",
    description: "Profissionais com foto, cargo e botão para agendar.",
    icon: Users,
    dataSources: [{ label: "Equipe", href: "/admin/equipe" }],
    fields: [
      titleField,
      subtitleField,
      { type: "boolean", name: "showBookingButton", label: "Mostrar botão de agendar em cada profissional" },
      { type: "text", name: "bookingButtonLabel", label: "Texto do botão de agendar" },
    ],
    defaultContent: {
      title: "Nossa equipe",
      subtitle: "Profissionais experientes e apaixonados pelo que fazem.",
      showBookingButton: true,
      bookingButtonLabel: "Agendar",
    },
    defaultStyle: { background: "muted", anchor: "equipe" },
    component: TeamSection,
  }),

  faq: defineSection<FaqContent>({
    label: "Perguntas frequentes",
    description: "Perguntas e respostas que abrem e fecham (cadastradas na tela Depoimentos e perguntas).",
    icon: CircleHelp,
    dataSources: [{ label: "Perguntas frequentes", href: "/admin/depoimentos?aba=perguntas" }],
    fields: [titleField, subtitleField],
    defaultContent: {
      title: "Perguntas frequentes",
      subtitle: "Tire suas dúvidas.",
    },
    defaultStyle: { anchor: "perguntas" },
    component: FaqSection,
  }),

  stats: defineSection<StatsContent>({
    label: "Números e diferenciais",
    description: "Números de destaque, como anos de experiência e clientes atendidos.",
    icon: Award,
    fields: [
      { type: "text", name: "title", label: "Título", help: "Opcional." },
      { type: "textarea", name: "subtitle", label: "Subtítulo", rows: 2, help: "Opcional." },
      {
        type: "list",
        name: "items",
        label: "Números",
        itemLabel: "Número",
        max: 8,
        fields: [
          { type: "text", name: "value", label: "Valor", placeholder: "Ex.: 10+" },
          { type: "text", name: "label", label: "Legenda", placeholder: "Ex.: Anos de experiência" },
        ],
      },
    ],
    defaultContent: {
      title: "",
      subtitle: "",
      items: [
        { value: "10+", label: "Anos de experiência" },
        { value: "1.000+", label: "Clientes atendidos" },
        { value: "4,9", label: "Nota média" },
      ],
    },
    defaultStyle: { background: "secondary", spacing: "compact", anchor: "numeros" },
    component: StatsSection,
  }),

  cta: defineSection<CtaContent>({
    label: "Chamada para ação",
    description: "Faixa com uma frase e botões, como “Agende agora”.",
    icon: Megaphone,
    fields: [
      titleField,
      { type: "textarea", name: "text", label: "Texto", rows: 3 },
      { type: "link", name: "primaryButton", label: "Botão principal", help: buttonHelp },
      { type: "link", name: "secondaryButton", label: "Segundo botão", help: buttonHelp },
    ],
    defaultContent: {
      title: "Pronto para agendar?",
      text: "Escolha o melhor horário para você. É rápido e fácil.",
      primaryButton: { label: "Agendar agora", href: "/agendar" },
      secondaryButton: { label: "Chamar no WhatsApp", href: "whatsapp" },
    },
    defaultStyle: { background: "primary", anchor: "agendar" },
    component: CtaSection,
  }),

  location: defineSection<LocationContent>({
    label: "Mapa, endereço e horários",
    description: "Mapa do Google, endereço e horário de funcionamento.",
    icon: MapPin,
    dataSources: [
      { label: "Endereço e mapa (Configurações)", href: "/admin/configuracoes" },
      { label: "Horários", href: "/admin/horarios" },
    ],
    fields: [
      titleField,
      subtitleField,
      { type: "boolean", name: "showMap", label: "Mostrar mapa" },
      { type: "boolean", name: "showAddress", label: "Mostrar endereço" },
      { type: "boolean", name: "showHours", label: "Mostrar horários de funcionamento" },
      { type: "text", name: "directionsLabel", label: "Texto do botão de rota", help: buttonHelp },
    ],
    defaultContent: {
      title: "Onde estamos",
      subtitle: "Venha nos visitar.",
      showMap: true,
      showAddress: true,
      showHours: true,
      directionsLabel: "Como chegar",
    },
    defaultStyle: { anchor: "localizacao" },
    component: LocationSection,
  }),

  contact: defineSection<ContactContent>({
    label: "Contato",
    description: "WhatsApp, telefone, e-mail, endereço e redes sociais.",
    icon: Contact,
    dataSources: [{ label: "Contatos e redes sociais (Configurações)", href: "/admin/configuracoes" }],
    fields: [
      titleField,
      subtitleField,
      { type: "boolean", name: "showWhatsapp", label: "Mostrar WhatsApp" },
      { type: "boolean", name: "showPhone", label: "Mostrar telefone" },
      { type: "boolean", name: "showEmail", label: "Mostrar e-mail" },
      { type: "boolean", name: "showAddress", label: "Mostrar endereço" },
      { type: "boolean", name: "showSocial", label: "Mostrar redes sociais" },
    ],
    defaultContent: {
      title: "Fale com a gente",
      subtitle: "Estamos prontos para atender você.",
      showWhatsapp: true,
      showPhone: true,
      showEmail: true,
      showAddress: false,
      showSocial: true,
    },
    defaultStyle: { background: "muted", anchor: "contato" },
    component: ContactSection,
  }),
} satisfies Record<string, SectionDefinition>;

export type SectionType = keyof typeof SECTION_REGISTRY;

export function getSectionDefinition(type: string): SectionDefinition | null {
  return type in SECTION_REGISTRY ? SECTION_REGISTRY[type as SectionType] : null;
}

/** Lista para o painel (só dados, sem componentes). */
export function getSectionTypes(): (SectionTypeInfo & { icon: ReactNode })[] {
  return Object.entries(SECTION_REGISTRY).map(([type, definition]) => {
    const Icon = definition.icon;
    return {
      type,
      label: definition.label,
      description: definition.description,
      fields: definition.fields,
      defaultContent: definition.defaultContent,
      defaultStyle: definition.defaultStyle,
      dataSources: definition.dataSources,
      icon: <Icon className="size-5" aria-hidden="true" />,
    };
  });
}
