// lib/sections/types.ts
/**
 * Tipos do sistema de SEÇÕES da página inicial.
 *
 * Cada seção tem:
 * - content: os textos/fotos/botões (formato definido pelos "campos");
 * - style: cor de fundo, espaçamento e âncora (#contato, #sobre...).
 *
 * Os campos são declarados uma única vez no registro
 * (lib/sections/registry.tsx) e geram sozinhos o formulário do painel.
 */

/* --------------------------------- Campos -------------------------------- */

type BaseField = {
  /** Nome da propriedade dentro do content (ex.: "title") */
  name: string;
  /** Rótulo mostrado no painel */
  label: string;
  /** Dica curta abaixo do campo */
  help?: string;
};

export type TextField = BaseField & {
  type: "text";
  placeholder?: string;
  maxLength?: number;
};

export type TextareaField = BaseField & {
  type: "textarea";
  rows?: number;
  maxLength?: number;
};

/** Botão/link: { label, href } */
export type LinkField = BaseField & { type: "link" };

/** Uma foto da biblioteca (guarda o id da foto) */
export type ImageField = BaseField & { type: "image" };

/** Várias fotos da biblioteca (lista de ids, em ordem) */
export type ImagesField = BaseField & { type: "images"; max?: number };

export type SelectField = BaseField & {
  type: "select";
  options: { value: string; label: string }[];
};

export type NumberField = BaseField & {
  type: "number";
  min?: number;
  max?: number;
  step?: number;
};

export type BooleanField = BaseField & { type: "boolean" };

/** Campos que podem existir dentro de uma lista */
export type ListItemField =
  | TextField
  | TextareaField
  | LinkField
  | ImageField
  | NumberField
  | BooleanField;

/** Lista de itens repetidos (ex.: números da seção "Números") */
export type ListField = BaseField & {
  type: "list";
  /** Nome de cada item no painel (ex.: "Número") */
  itemLabel: string;
  fields: ListItemField[];
  max?: number;
};

export type SectionField =
  | TextField
  | TextareaField
  | LinkField
  | ImageField
  | ImagesField
  | SelectField
  | NumberField
  | BooleanField
  | ListField;

/* --------------------------------- Valores -------------------------------- */

export type LinkValue = { label: string; href: string };

export type SectionContent = Record<string, unknown>;

/* --------------------------------- Estilo -------------------------------- */

export const SECTION_BACKGROUNDS = [
  { value: "default", label: "Fundo do site" },
  { value: "muted", label: "Cinza suave" },
  { value: "secondary", label: "Cor secundária" },
  { value: "primary", label: "Cor principal" },
  { value: "dark", label: "Escuro (cor do rodapé)" },
  { value: "custom", label: "Outra cor" },
] as const;

export type SectionBackground = (typeof SECTION_BACKGROUNDS)[number]["value"];

export const SECTION_SPACINGS = [
  { value: "compact", label: "Pequeno" },
  { value: "normal", label: "Normal" },
  { value: "spacious", label: "Grande" },
] as const;

export type SectionSpacing = (typeof SECTION_SPACINGS)[number]["value"];

export type SectionStyle = {
  background: SectionBackground;
  /** Cor usada quando background = "custom" */
  customColor: string;
  spacing: SectionSpacing;
  /** Âncora para links do menu (ex.: "contato" → /#contato) */
  anchor: string;
};

/* --------------------------------- Seção --------------------------------- */

export type SectionRecord = {
  id: string;
  type: string;
  position: number;
  is_active: boolean;
  content: SectionContent;
  style: SectionStyle;
};

/** Tela do painel onde ficam os dados mostrados pela seção. */
export type SectionDataSource = { label: string; href: string };

/** Informações de um tipo de seção que o painel precisa (sem componentes). */
export type SectionTypeInfo = {
  type: string;
  label: string;
  description: string;
  fields: SectionField[];
  defaultContent: SectionContent;
  defaultStyle: SectionStyle;
  dataSources: SectionDataSource[];
};
