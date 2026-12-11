// lib/data/content.ts
/** Equipe, depoimentos e perguntas frequentes para o site público. */
import "server-only";

import { cache } from "react";

import { toMediaItem, type MediaItem } from "@/lib/media";
import { createPublicClient } from "@/lib/supabase/public";

const MEDIA_COLUMNS = "id, path, url, alt, name, width, height";

export type Professional = {
  id: string;
  name: string;
  role: string;
  bio: string;
  photo: MediaItem | null;
  /** Serviços que a pessoa faz. Lista vazia = faz todos. */
  itemIds: string[];
};

export type Testimonial = {
  id: string;
  name: string;
  subtitle: string;
  text: string;
  rating: number;
  photo: MediaItem | null;
};

export type Faq = { id: string; question: string; answer: string };

export const getProfessionals = cache(async (): Promise<Professional[]> => {
  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("professionals")
    .select(`id, name, role, bio, photo:media(${MEDIA_COLUMNS}), professional_items(item_id)`)
    .eq("is_active", true)
    .order("position");

  if (error) {
    console.error("[site] Erro ao carregar a equipe:", error.message);
    return [];
  }
  return data.map((professional) => ({
    id: professional.id,
    name: professional.name,
    role: professional.role,
    bio: professional.bio,
    photo: professional.photo ? toMediaItem(professional.photo) : null,
    itemIds: professional.professional_items.map((link) => link.item_id),
  }));
});

export const getTestimonials = cache(async (): Promise<Testimonial[]> => {
  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("testimonials")
    .select(`id, name, subtitle, text, rating, photo:media(${MEDIA_COLUMNS})`)
    .eq("is_active", true)
    .order("position");

  if (error) {
    console.error("[site] Erro ao carregar depoimentos:", error.message);
    return [];
  }
  return data.map((testimonial) => ({
    ...testimonial,
    photo: testimonial.photo ? toMediaItem(testimonial.photo) : null,
  }));
});

export const getFaqs = cache(async (): Promise<Faq[]> => {
  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("faqs")
    .select("id, question, answer")
    .eq("is_active", true)
    .order("position");

  if (error) {
    console.error("[site] Erro ao carregar perguntas:", error.message);
    return [];
  }
  return data;
});
