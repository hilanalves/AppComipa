import { createClient } from "@supabase/supabase-js";

/**
 * Cliente com poderes totais (ignora todas as regras de RLS).
 * Só deve ser usado em código que roda no SERVIDOR (rotas em app/api).
 * A chave vem de uma variável de ambiente SEM o prefixo NEXT_PUBLIC_,
 * então o Next.js nunca a envia para o navegador.
 */
export function criarClienteAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !chave) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY não configuradas.");
  }

  return createClient(url, chave, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
