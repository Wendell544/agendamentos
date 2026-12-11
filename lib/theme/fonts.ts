// lib/theme/fonts.ts
/**
 * Carregamento das fontes do Google com next/font.
 *
 * - Os arquivos das fontes são baixados no momento do build e servidos pelo
 *   próprio site (o navegador do visitante não acessa o Google).
 * - preload: false → o navegador só baixa a fonte que estiver em uso.
 * - Cada fonte cria uma variável CSS (ex.: --font-inter). O tema escolhe
 *   quais variáveis usar (ver lib/theme/css.ts).
 *
 * Para adicionar uma fonte: inclua aqui E em lib/theme/font-list.ts.
 */
import {
  Bebas_Neue,
  Cormorant_Garamond,
  DM_Sans,
  DM_Serif_Display,
  Dancing_Script,
  Inter,
  Lato,
  Lora,
  Merriweather,
  Montserrat,
  Nunito,
  Open_Sans,
  Oswald,
  Outfit,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Poppins,
  Raleway,
} from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap", preload: false });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins", display: "swap", preload: false });
const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", display: "swap", preload: false });
const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", display: "swap", preload: false });
const lato = Lato({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-lato", display: "swap", preload: false });
const openSans = Open_Sans({ subsets: ["latin"], variable: "--font-open-sans", display: "swap", preload: false });
const raleway = Raleway({ subsets: ["latin"], variable: "--font-raleway", display: "swap", preload: false });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap", preload: false });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap", preload: false });
const plusJakartaSans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-plus-jakarta-sans", display: "swap", preload: false });
const playfairDisplay = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair-display", display: "swap", preload: false });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora", display: "swap", preload: false });
const merriweather = Merriweather({ subsets: ["latin"], variable: "--font-merriweather", display: "swap", preload: false });
const cormorantGaramond = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-cormorant-garamond", display: "swap", preload: false });
const dmSerifDisplay = DM_Serif_Display({ subsets: ["latin"], weight: ["400"], variable: "--font-dm-serif-display", display: "swap", preload: false });
const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald", display: "swap", preload: false });
const bebasNeue = Bebas_Neue({ subsets: ["latin"], weight: ["400"], variable: "--font-bebas-neue", display: "swap", preload: false });
const dancingScript = Dancing_Script({ subsets: ["latin"], variable: "--font-dancing-script", display: "swap", preload: false });

/** Classes que criam TODAS as variáveis de fonte (vão no <html>). */
export const fontVariablesClassName = [
  inter,
  poppins,
  montserrat,
  nunito,
  lato,
  openSans,
  raleway,
  dmSans,
  outfit,
  plusJakartaSans,
  playfairDisplay,
  lora,
  merriweather,
  cormorantGaramond,
  dmSerifDisplay,
  oswald,
  bebasNeue,
  dancingScript,
]
  .map((font) => font.variable)
  .join(" ");
