// lib/admin/errors.ts
/** Traduz erros do banco e do login para mensagens simples em português. */

type DbError = { code?: string; message?: string; details?: string | null } | null | undefined;

/** Erros do banco (Postgres/PostgREST). */
export function friendlyDbError(error: DbError, fallback = "Não foi possível salvar. Tente novamente."): string {
  if (!error) return fallback;
  const message = error.message ?? "";

  switch (error.code) {
    case "23505":
      if (message.includes("slug")) {
        return "Já existe outro cadastro com esse endereço (slug). Escolha outro.";
      }
      return "Já existe um cadastro igual a este.";
    case "23503":
      return "Este registro está ligado a outro cadastro e não pode ser alterado assim.";
    case "23P01":
      return "Esse horário já está ocupado. Escolha outro horário.";
    case "40P01":
      // Duas pessoas mexeram no mesmo horário no mesmo instante.
      return "Outra pessoa estava marcando esse mesmo horário agora. Atualize a agenda e tente de novo.";
    case "23514":
      return "Algum valor está fora do permitido. Confira os campos.";
    case "22P02":
    case "22007":
    case "22008":
      return "Algum valor está em um formato inválido.";
    case "42501":
      return message && /[à-ú]/i.test(message)
        ? message
        : "Você não tem permissão para fazer isso.";
    case "PGRST116":
      return "Registro não encontrado. Atualize a página e tente de novo.";
    case "P0001":
      // Mensagens criadas no schema.sql (já estão em português)
      return message || fallback;
    default:
      break;
  }

  if (/fetch failed|network|ECONNREFUSED|ENOTFOUND/i.test(message)) {
    return "Sem conexão com o banco de dados. Verifique a internet e tente de novo.";
  }
  // Mensagens em português vindas das funções do banco
  if (/[ãõçáéíóúâêô]/i.test(message)) return message;
  return fallback;
}

type AuthErrorLike = { code?: string; message?: string; status?: number } | null | undefined;

/** Erros do login (Supabase Auth). */
export function friendlyAuthError(error: AuthErrorLike, fallback = "Não foi possível concluir. Tente novamente."): string {
  if (!error) return fallback;
  const code = error.code ?? "";
  const message = (error.message ?? "").toLowerCase();

  if (code === "invalid_credentials" || message.includes("invalid login credentials")) {
    return "E-mail ou senha incorretos.";
  }
  if (code === "email_not_confirmed" || message.includes("email not confirmed")) {
    return "Este e-mail ainda não foi confirmado. Abra o link enviado para o seu e-mail.";
  }
  if (code === "over_request_rate_limit" || code === "over_email_send_rate_limit" || error.status === 429) {
    return "Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.";
  }
  if (code === "same_password" || message.includes("should be different")) {
    return "A nova senha precisa ser diferente da atual.";
  }
  if (code === "weak_password" || message.includes("password should be")) {
    return "Senha fraca. Use pelo menos 8 caracteres, misturando letras e números.";
  }
  if (code === "reauthentication_needed" || code === "reauthentication_not_valid") {
    return "Por segurança, saia e entre de novo no painel antes de trocar a senha.";
  }
  if (code === "user_already_exists" || code === "email_exists" || message.includes("already been registered")) {
    return "Já existe um usuário com este e-mail.";
  }
  if (code === "user_not_found") return "Usuário não encontrado.";
  if (code === "otp_expired" || message.includes("expired")) {
    return "Este link expirou. Peça um novo link.";
  }
  if (code === "session_not_found" || code === "refresh_token_not_found" || message.includes("session")) {
    return "Sua sessão expirou. Entre novamente.";
  }
  if (message.includes("fetch failed") || message.includes("network")) {
    return "Sem conexão com o servidor. Verifique a internet e tente de novo.";
  }
  return fallback;
}
