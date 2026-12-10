import { NextResponse } from "next/server";
import { criarClienteAdmin } from "@/lib/supabase/admin";
import { gerarSenhaProvisoria } from "@/lib/senha";
import { enviarCredenciais } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

/* ---------- proteção básica contra abuso ---------- */

// Limite por IP (melhor esforço: em ambiente serverless a memória
// reinicia de tempos em tempos, mas já barra repetição óbvia).
const tentativas = new Map<string, number[]>();
const LIMITE_POR_HORA = 5;
const JANELA_MS = 60 * 60 * 1000;

function excedeuLimite(ip: string): boolean {
  const agora = Date.now();
  const recentes = (tentativas.get(ip) ?? []).filter((t) => agora - t < JANELA_MS);
  recentes.push(agora);
  tentativas.set(ip, recentes);
  return recentes.length > LIMITE_POR_HORA;
}

/* ---------- validação (nada do que vem do navegador é confiável) ---------- */

function texto(v: unknown, max = 200): string | null {
  if (typeof v !== "string") return null;
  const limpo = v.trim().slice(0, max);
  return limpo === "" ? null : limpo;
}

function inteiro(v: unknown, min: number, max: number): number | null {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
}

function coordenada(v: unknown, min: number, max: number): number | null {
  return typeof v === "number" && Number.isFinite(v) && v >= min && v <= max ? v : null;
}

function dataNascimento(v: unknown): string | null {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const d = new Date(v + "T00:00:00Z");
  if (Number.isNaN(d.getTime())) return null;
  if (d > new Date() || d < new Date("1900-01-01T00:00:00Z")) return null;
  return v;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let corpo: Record<string, unknown>;
  try {
    corpo = await request.json();
  } catch {
    return NextResponse.json({ erro: "Requisição inválida." }, { status: 400 });
  }

  // Campo-isca: pessoas não veem, robôs preenchem. Finge sucesso e não faz nada.
  if (typeof corpo.website === "string" && corpo.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const ip = (request.headers.get("x-forwarded-for") ?? "desconhecido").split(",")[0].trim();
  if (excedeuLimite(ip)) {
    return NextResponse.json(
      { erro: "Muitas tentativas seguidas. Aguarde um pouco e tente novamente." },
      { status: 429 }
    );
  }

  const nome = texto(corpo.nome_completo, 150);
  const email = texto(corpo.email, 254)?.toLowerCase() ?? null;

  if (!nome) return NextResponse.json({ erro: "Informe seu nome completo." }, { status: 400 });
  if (!email || !EMAIL_REGEX.test(email)) {
    return NextResponse.json({ erro: "Informe um e-mail válido." }, { status: 400 });
  }
  if (corpo.consentimento !== true) {
    return NextResponse.json(
      { erro: "É preciso autorizar o uso dos dados para continuar." },
      { status: 400 }
    );
  }

  const sexo = texto(corpo.sexo_biologico, 20);
  if (sexo !== null && sexo !== "masculino" && sexo !== "feminino") {
    return NextResponse.json({ erro: "Sexo biológico inválido." }, { status: 400 });
  }

  const praticou =
    corpo.praticou_outras_religioes === "sim" ? true : corpo.praticou_outras_religioes === "nao" ? false : null;

  // Só estes campos entram no banco (lista fechada, nunca o que o navegador mandar).
  const dadosBasico = {
    cor_raca: texto(corpo.cor_raca, 40),
    sexo_biologico: sexo,
    orientacao_sexual: texto(corpo.orientacao_sexual, 40),
    escolaridade: texto(corpo.escolaridade, 60),
    estado_civil: texto(corpo.estado_civil, 40),
    logradouro_numero: texto(corpo.logradouro_numero, 150),
    bairro: texto(corpo.bairro, 100),
    cidade: texto(corpo.cidade, 100),
    cep: texto(corpo.cep, 12),
    endereco: texto(corpo.endereco, 400),
    qtd_pessoas_residencia: inteiro(corpo.qtd_pessoas_residencia, 1, 60),
    instagram: texto(corpo.instagram, 100),
    religiao: texto(corpo.religiao, 80),
    religiao_outra: corpo.religiao === "Outra" ? texto(corpo.religiao_outra, 100) : null,
    praticou_outras_religioes: praticou,
    praticou_outras_religioes_quais: praticou === true ? texto(corpo.praticou_outras_religioes_quais, 150) : null,
    latitude: coordenada(corpo.latitude, -90, 90),
    longitude: coordenada(corpo.longitude, -180, 180),
    concluido: true,
  };

  const dadosPerfil = {
    nome_completo: nome,
    email,
    data_nascimento: dataNascimento(corpo.data_nascimento),
    telefone_whatsapp: texto(corpo.telefone_whatsapp, 20),
  };

  let clienteAdmin: ReturnType<typeof criarClienteAdmin>;
  try {
    clienteAdmin = criarClienteAdmin();
  } catch (e) {
    console.error("[cadastro] configuração ausente:", e);
    return NextResponse.json({ erro: "O cadastro está temporariamente indisponível." }, { status: 500 });
  }
  const admin = clienteAdmin;

  /* ---------- 1. cria a conta com senha provisória ---------- */
  const senha = gerarSenhaProvisoria();

  const { data: criado, error: erroCriar } = await admin.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
    user_metadata: { nome_completo: nome, senha_temporaria: true },
  });

  if (erroCriar || !criado?.user) {
    const jaExiste = erroCriar?.code === "email_exists" || /already|registered|exists/i.test(erroCriar?.message ?? "");
    if (jaExiste) {
      return NextResponse.json(
        {
          erro:
            "Este e-mail já tem cadastro. Entre com seu login, ou use “Esqueci minha senha” se não lembrar.",
        },
        { status: 409 }
      );
    }
    console.error("[cadastro] erro ao criar usuário:", erroCriar);
    return NextResponse.json({ erro: "Não foi possível criar seu cadastro. Tente novamente." }, { status: 500 });
  }

  const userId = criado.user.id;

  // Se qualquer passo seguinte falhar, apaga a conta (as fichas saem junto,
  // por causa do "on delete cascade") para não sobrar cadastro órfão.
  async function desfazer() {
    try {
      const { error } = await admin.auth.admin.deleteUser(userId);
      // A biblioteca devolve o erro em vez de lançá-lo: precisa conferir aqui,
      // senão a conta ficaria órfã sem ninguém perceber.
      if (error) {
        console.error(`[cadastro] ATENÇÃO: não foi possível apagar a conta órfã ${userId} (${email}):`, error);
      }
    } catch (e) {
      console.error(`[cadastro] ATENÇÃO: falha ao apagar a conta órfã ${userId} (${email}):`, e);
    }
  }

  /* ---------- 2. grava os dados ---------- */
  const { error: erroPerfil } = await admin
    .from("paroquianos")
    .upsert({ id: userId, ...dadosPerfil }, { onConflict: "id" });

  if (erroPerfil) {
    console.error("[cadastro] erro no perfil:", erroPerfil);
    await desfazer();
    return NextResponse.json({ erro: "Não foi possível salvar seus dados. Tente novamente." }, { status: 500 });
  }

  const { error: erroBasico } = await admin
    .from("cadastro_basico")
    .upsert({ paroquiano_id: userId, ...dadosBasico }, { onConflict: "paroquiano_id" });

  if (erroBasico) {
    console.error("[cadastro] erro no cadastro básico:", erroBasico);
    await desfazer();
    return NextResponse.json({ erro: "Não foi possível salvar seus dados. Tente novamente." }, { status: 500 });
  }

  const { error: erroConsentimento } = await admin
    .from("consentimentos")
    .upsert({ paroquiano_id: userId, secao: "cadastro_basico" }, { onConflict: "paroquiano_id,secao" });

  if (erroConsentimento) {
    console.error("[cadastro] erro no consentimento:", erroConsentimento);
    await desfazer();
    return NextResponse.json({ erro: "Não foi possível salvar seus dados. Tente novamente." }, { status: 500 });
  }

  /* ---------- 3. envia login e senha por e-mail ---------- */
  try {
    await enviarCredenciais({
      para: email,
      nome,
      senha,
      urlLogin: new URL("/login", request.url).toString(),
    });
  } catch (e) {
    console.error("[cadastro] erro ao enviar e-mail:", e);
    await desfazer();
    return NextResponse.json(
      {
        erro:
          "Não conseguimos enviar o e-mail com seu acesso. Confira se o endereço está certo e tente novamente.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
