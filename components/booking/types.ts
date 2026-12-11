// components/booking/types.ts
/** Dados que a página /agendar entrega ao assistente de agendamento. */

export type BookingService = {
  id: string;
  name: string;
  description: string;
  categoryName: string | null;
  durationMinutes: number;
  priceLabel: string;
  originalPriceLabel: string | null;
  imageUrl: string | null;
};

export type BookingProfessional = {
  id: string;
  name: string;
  role: string;
  photoUrl: string | null;
  /** Serviços que a pessoa faz (vazio = todos) */
  itemIds: string[];
};

export type BookingConfig = {
  useProfessionals: boolean;
  timezone: string;
  maxDaysAhead: number;
  businessName: string;
  businessAddress: string;
  whatsapp: string;
  texts: {
    successTitle: string;
    successPending: string;
    successConfirmed: string;
    whatsappMessage: string;
  };
};

export type BookingSlot = { start: string; end: string };

/** Resposta da função create_appointment do banco */
export type BookingResult = {
  code: string;
  status: "pendente" | "confirmado" | "concluido" | "cancelado" | "nao_compareceu";
  starts_at: string;
  ends_at: string;
  item_name: string;
  price: number | null;
  professional_name: string | null;
  customer_name: string;
};
