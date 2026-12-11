// types/database.ts
// Tipos do banco de dados (gerados a partir de supabase/schema.sql).
// Se você mudar o schema.sql, gere de novo com:
//   npx supabase gen types typescript --project-id <id> --schema public > types/database.ts
// (as colunas com lista fixa de valores aqui já vêm como união de textos)

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      admins: {
        Row: {
          id: string;
          user_id: string;
          email: string;
          role: "owner" | "editor";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          email?: string;
          role?: "owner" | "editor";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          email?: string;
          role?: "owner" | "editor";
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      appointments: {
        Row: {
          id: string;
          code: string;
          item_id: string | null;
          professional_id: string | null;
          item_name: string;
          price: number | null;
          customer_name: string;
          customer_phone: string;
          customer_email: string | null;
          notes: string;
          admin_notes: string;
          starts_at: string;
          ends_at: string;
          blocked_until: string;
          schedule_key: string;
          status: "pendente" | "confirmado" | "concluido" | "cancelado" | "nao_compareceu";
          created_by: "site" | "admin";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          item_id?: string | null;
          professional_id?: string | null;
          item_name?: string;
          price?: number | null;
          customer_name: string;
          customer_phone: string;
          customer_email?: string | null;
          notes?: string;
          admin_notes?: string;
          starts_at: string;
          ends_at: string;
          blocked_until: string;
          schedule_key: string;
          status?: "pendente" | "confirmado" | "concluido" | "cancelado" | "nao_compareceu";
          created_by?: "site" | "admin";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          item_id?: string | null;
          professional_id?: string | null;
          item_name?: string;
          price?: number | null;
          customer_name?: string;
          customer_phone?: string;
          customer_email?: string | null;
          notes?: string;
          admin_notes?: string;
          starts_at?: string;
          ends_at?: string;
          blocked_until?: string;
          schedule_key?: string;
          status?: "pendente" | "confirmado" | "concluido" | "cancelado" | "nao_compareceu";
          created_by?: "site" | "admin";
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "appointments_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "appointments_professional_id_fkey";
            columns: ["professional_id"];
            isOneToOne: false;
            referencedRelation: "professionals";
            referencedColumns: ["id"];
          },
        ];
      };
      blocked_periods: {
        Row: {
          id: string;
          starts_at: string;
          ends_at: string;
          all_day: boolean;
          reason: string;
          professional_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          starts_at: string;
          ends_at: string;
          all_day?: boolean;
          reason?: string;
          professional_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          starts_at?: string;
          ends_at?: string;
          all_day?: boolean;
          reason?: string;
          professional_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "blocked_periods_professional_id_fkey";
            columns: ["professional_id"];
            isOneToOne: false;
            referencedRelation: "professionals";
            referencedColumns: ["id"];
          },
        ];
      };
      business_hours: {
        Row: {
          id: string;
          weekday: number;
          open_time: string | null;
          close_time: string | null;
          break_start: string | null;
          break_end: string | null;
          is_closed: boolean;
          professional_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          weekday: number;
          open_time?: string | null;
          close_time?: string | null;
          break_start?: string | null;
          break_end?: string | null;
          is_closed?: boolean;
          professional_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          weekday?: number;
          open_time?: string | null;
          close_time?: string | null;
          break_start?: string | null;
          break_end?: string | null;
          is_closed?: boolean;
          professional_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "business_hours_professional_id_fkey";
            columns: ["professional_id"];
            isOneToOne: false;
            referencedRelation: "professionals";
            referencedColumns: ["id"];
          },
        ];
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string;
          image_id: string | null;
          position: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string;
          image_id?: string | null;
          position?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string;
          image_id?: string | null;
          position?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "categories_image_id_fkey";
            columns: ["image_id"];
            isOneToOne: false;
            referencedRelation: "media";
            referencedColumns: ["id"];
          },
        ];
      };
      faqs: {
        Row: {
          id: string;
          question: string;
          answer: string;
          is_active: boolean;
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          question: string;
          answer: string;
          is_active?: boolean;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          question?: string;
          answer?: string;
          is_active?: boolean;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      item_images: {
        Row: {
          id: string;
          item_id: string;
          media_id: string;
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          item_id: string;
          media_id: string;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          item_id?: string;
          media_id?: string;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "item_images_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "item_images_media_id_fkey";
            columns: ["media_id"];
            isOneToOne: false;
            referencedRelation: "media";
            referencedColumns: ["id"];
          },
        ];
      };
      items: {
        Row: {
          id: string;
          type: "service" | "product";
          category_id: string | null;
          name: string;
          slug: string;
          description: string;
          price: number | null;
          promo_price: number | null;
          price_on_request: boolean;
          price_from: boolean;
          duration_minutes: number | null;
          is_featured: boolean;
          is_active: boolean;
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          type?: "service" | "product";
          category_id?: string | null;
          name: string;
          slug: string;
          description?: string;
          price?: number | null;
          promo_price?: number | null;
          price_on_request?: boolean;
          price_from?: boolean;
          duration_minutes?: number | null;
          is_featured?: boolean;
          is_active?: boolean;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          type?: "service" | "product";
          category_id?: string | null;
          name?: string;
          slug?: string;
          description?: string;
          price?: number | null;
          promo_price?: number | null;
          price_on_request?: boolean;
          price_from?: boolean;
          duration_minutes?: number | null;
          is_featured?: boolean;
          is_active?: boolean;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "items_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      media: {
        Row: {
          id: string;
          path: string;
          url: string;
          name: string;
          alt: string;
          width: number | null;
          height: number | null;
          size: number | null;
          mime_type: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          path: string;
          url: string;
          name?: string;
          alt?: string;
          width?: number | null;
          height?: number | null;
          size?: number | null;
          mime_type?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          path?: string;
          url?: string;
          name?: string;
          alt?: string;
          width?: number | null;
          height?: number | null;
          size?: number | null;
          mime_type?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      menu_items: {
        Row: {
          id: string;
          label: string;
          href: string;
          location: "header" | "footer";
          position: number;
          is_active: boolean;
          open_in_new_tab: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          label: string;
          href: string;
          location?: "header" | "footer";
          position?: number;
          is_active?: boolean;
          open_in_new_tab?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          label?: string;
          href?: string;
          location?: "header" | "footer";
          position?: number;
          is_active?: boolean;
          open_in_new_tab?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      professional_items: {
        Row: {
          id: string;
          professional_id: string;
          item_id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          professional_id: string;
          item_id: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          professional_id?: string;
          item_id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "professional_items_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "professional_items_professional_id_fkey";
            columns: ["professional_id"];
            isOneToOne: false;
            referencedRelation: "professionals";
            referencedColumns: ["id"];
          },
        ];
      };
      professionals: {
        Row: {
          id: string;
          name: string;
          role: string;
          bio: string;
          photo_id: string | null;
          is_active: boolean;
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          role?: string;
          bio?: string;
          photo_id?: string | null;
          is_active?: boolean;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          role?: string;
          bio?: string;
          photo_id?: string | null;
          is_active?: boolean;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "professionals_photo_id_fkey";
            columns: ["photo_id"];
            isOneToOne: false;
            referencedRelation: "media";
            referencedColumns: ["id"];
          },
        ];
      };
      sections: {
        Row: {
          id: string;
          page: string;
          type: string;
          position: number;
          is_active: boolean;
          content: Json;
          style: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          page?: string;
          type: string;
          position?: number;
          is_active?: boolean;
          content?: Json;
          style?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          page?: string;
          type?: string;
          position?: number;
          is_active?: boolean;
          content?: Json;
          style?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      settings: {
        Row: {
          id: string;
          singleton: boolean;
          business_name: string;
          business_type: "services" | "products" | "both";
          tagline: string;
          description: string;
          whatsapp: string;
          phone: string;
          email: string;
          address_line: string;
          city: string;
          state: string;
          postal_code: string;
          map_url: string;
          social: Json;
          whatsapp_message: string;
          show_whatsapp_button: boolean;
          timezone: string;
          seo_title: string;
          seo_description: string;
          seo_image_id: string | null;
          booking_enabled: boolean;
          use_professionals: boolean;
          booking_auto_confirm: boolean;
          booking_buffer_minutes: number;
          booking_min_notice_minutes: number;
          booking_max_days_ahead: number;
          booking_slot_interval: number;
          booking_cancel_notice_minutes: number;
          page_texts: Json;
          footer: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          singleton?: boolean;
          business_name?: string;
          business_type?: "services" | "products" | "both";
          tagline?: string;
          description?: string;
          whatsapp?: string;
          phone?: string;
          email?: string;
          address_line?: string;
          city?: string;
          state?: string;
          postal_code?: string;
          map_url?: string;
          social?: Json;
          whatsapp_message?: string;
          show_whatsapp_button?: boolean;
          timezone?: string;
          seo_title?: string;
          seo_description?: string;
          seo_image_id?: string | null;
          booking_enabled?: boolean;
          use_professionals?: boolean;
          booking_auto_confirm?: boolean;
          booking_buffer_minutes?: number;
          booking_min_notice_minutes?: number;
          booking_max_days_ahead?: number;
          booking_slot_interval?: number;
          booking_cancel_notice_minutes?: number;
          page_texts?: Json;
          footer?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          singleton?: boolean;
          business_name?: string;
          business_type?: "services" | "products" | "both";
          tagline?: string;
          description?: string;
          whatsapp?: string;
          phone?: string;
          email?: string;
          address_line?: string;
          city?: string;
          state?: string;
          postal_code?: string;
          map_url?: string;
          social?: Json;
          whatsapp_message?: string;
          show_whatsapp_button?: boolean;
          timezone?: string;
          seo_title?: string;
          seo_description?: string;
          seo_image_id?: string | null;
          booking_enabled?: boolean;
          use_professionals?: boolean;
          booking_auto_confirm?: boolean;
          booking_buffer_minutes?: number;
          booking_min_notice_minutes?: number;
          booking_max_days_ahead?: number;
          booking_slot_interval?: number;
          booking_cancel_notice_minutes?: number;
          page_texts?: Json;
          footer?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "settings_seo_image_id_fkey";
            columns: ["seo_image_id"];
            isOneToOne: false;
            referencedRelation: "media";
            referencedColumns: ["id"];
          },
        ];
      };
      testimonials: {
        Row: {
          id: string;
          name: string;
          subtitle: string;
          text: string;
          rating: number;
          photo_id: string | null;
          is_active: boolean;
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          subtitle?: string;
          text: string;
          rating?: number;
          photo_id?: string | null;
          is_active?: boolean;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          subtitle?: string;
          text?: string;
          rating?: number;
          photo_id?: string | null;
          is_active?: boolean;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "testimonials_photo_id_fkey";
            columns: ["photo_id"];
            isOneToOne: false;
            referencedRelation: "media";
            referencedColumns: ["id"];
          },
        ];
      };
      theme: {
        Row: {
          id: string;
          singleton: boolean;
          preset: string;
          colors: Json;
          font_heading: string;
          font_body: string;
          radius: "none" | "soft" | "round";
          button_style: "solid" | "outline";
          mode: "light" | "dark";
          logo_light_id: string | null;
          logo_dark_id: string | null;
          favicon_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          singleton?: boolean;
          preset?: string;
          colors?: Json;
          font_heading?: string;
          font_body?: string;
          radius?: "none" | "soft" | "round";
          button_style?: "solid" | "outline";
          mode?: "light" | "dark";
          logo_light_id?: string | null;
          logo_dark_id?: string | null;
          favicon_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          singleton?: boolean;
          preset?: string;
          colors?: Json;
          font_heading?: string;
          font_body?: string;
          radius?: "none" | "soft" | "round";
          button_style?: "solid" | "outline";
          mode?: "light" | "dark";
          logo_light_id?: string | null;
          logo_dark_id?: string | null;
          favicon_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "theme_favicon_id_fkey";
            columns: ["favicon_id"];
            isOneToOne: false;
            referencedRelation: "media";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "theme_logo_dark_id_fkey";
            columns: ["logo_dark_id"];
            isOneToOne: false;
            referencedRelation: "media";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "theme_logo_light_id_fkey";
            columns: ["logo_light_id"];
            isOneToOne: false;
            referencedRelation: "media";
            referencedColumns: ["id"];
          },
        ];
      };
      theme_history: {
        Row: {
          id: string;
          snapshot: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          snapshot: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          snapshot?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      theme_presets: {
        Row: {
          id: string;
          key: string;
          name: string;
          description: string;
          colors: Json;
          font_heading: string;
          font_body: string;
          radius: "none" | "soft" | "round";
          button_style: "solid" | "outline";
          mode: "light" | "dark";
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          key: string;
          name: string;
          description?: string;
          colors: Json;
          font_heading: string;
          font_body: string;
          radius: "none" | "soft" | "round";
          button_style: "solid" | "outline";
          mode: "light" | "dark";
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          key?: string;
          name?: string;
          description?: string;
          colors?: Json;
          font_heading?: string;
          font_body?: string;
          radius?: "none" | "soft" | "round";
          button_style?: "solid" | "outline";
          mode?: "light" | "dark";
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      customers: {
        Row: {
          phone: string | null;
          name: string | null;
          email: string | null;
          visits: number | null;
          total_appointments: number | null;
          last_visit: string | null;
          next_appointment: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      admin_get_available_slots: {
        Args: {
          p_item_id: string;
          p_professional_id?: string | null;
          p_date?: string | null;
          p_ignore_appointment_id?: string | null;
        };
        Returns: {
          slot_start: string;
          slot_end: string;
          professional_id: string;
        }[];
      };
      cancel_appointment_by_code: {
        Args: {
          p_code: string;
          p_phone: string;
        };
        Returns: Json;
      };
      create_appointment: {
        Args: {
          p_item_id: string;
          p_professional_id: string | null;
          p_starts_at: string;
          p_customer_name: string;
          p_customer_phone: string;
          p_customer_email?: string | null;
          p_notes?: string | null;
        };
        Returns: Json;
      };
      get_appointment_by_code: {
        Args: {
          p_code: string;
          p_phone: string;
        };
        Returns: Json;
      };
      get_available_dates: {
        Args: {
          p_item_id: string;
          p_professional_id?: string | null;
          p_from?: string | null;
          p_to?: string | null;
        };
        Returns: {
          day: string;
        }[];
      };
      get_available_slots: {
        Args: {
          p_item_id: string;
          p_professional_id?: string | null;
          p_date?: string | null;
        };
        Returns: {
          slot_start: string;
          slot_end: string;
        }[];
      };
      get_media_usage: {
        Args: never;
        Returns: {
          media_id: string;
          places: string[];
        }[];
      };
      is_admin: {
        Args: never;
        Returns: boolean;
      };
      is_owner: {
        Args: never;
        Returns: boolean;
      };
      reorder_rows: {
        Args: {
          p_table: string;
          p_ids: string[];
        };
        Returns: undefined;
      };
      undo_theme_change: {
        Args: never;
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type PublicSchema = Database["public"];

/** Linha de uma tabela. Ex.: Tables<"items"> */
export type Tables<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Row"];
/** Dados para inserir numa tabela */
export type TablesInsert<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Insert"];
/** Dados para atualizar uma tabela */
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Update"];
/** Linha de uma visão (view). Ex.: Views<"customers"> */
export type Views<T extends keyof PublicSchema["Views"]> = PublicSchema["Views"][T]["Row"];
/** Retorno de uma função do banco. Ex.: FunctionReturns<"get_available_slots"> */
export type FunctionReturns<T extends keyof PublicSchema["Functions"]> = PublicSchema["Functions"][T]["Returns"];
