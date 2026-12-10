"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const SECOES = [
  { href: "/meu-cadastro/basico", label: "Cadastro Básico", coluna: "basico_ok" },
  { href: "/meu-cadastro/saude", label: "Cadastro de Saúde", coluna: "saude_ok" },
  { href: "/meu-cadastro/social", label: "Cadastro Social", coluna: "social_ok" },
  { href: "/meu-cadastro/funcional", label: "Cadastro Funcional", coluna: "funcional_ok" },
  { href: "/meu-cadastro/lazer", label: "Cadastro de Lazer", coluna: "lazer_ok" },
  { href: "/meu-cadastro/devocional", label: "Cadastro Devocional", coluna: "devocional_ok" },
  { href: "/meu-cadastro/discipulo", label: "Cadastro Discípulo Missionário", coluna: "discipulo_ok" },
];

const TABELAS_DADOS = [
  "cadastro_basico",
  "cadastro_saude",
  "cadastro_social",
  "cadastro_funcional",
  "cadastro_lazer",
  "cadastro_devocional",
  "cadastro_discipulo",
];

export default function MeuCadastroIndexPage() {
  const router = useRouter();
  const supabase = createClient();
  const [carregando, setCarregando] = useState(true);
  const [progresso, setProgresso] = useState<Record<string, boolean> | null>(null);
  const [percentual, setPercentual] = useState(0);
  const [liberaDiscipulo, setLiberaDiscipulo] = useState(false);
  const [senhaTemporaria, setSenhaTemporaria] = useState(false);

  const [baixando, setBaixando] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [erroExclusao, setErroExclusao] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    async function carregar() {
      const { data: sessao } = await supabase.auth.getUser();
      if (!sessao.user) {
        router.push("/login");
        return;
      }
      setUserId(sessao.user.id);
      setSenhaTemporaria(sessao.user.user_metadata?.senha_temporaria === true);

      const { data } = await supabase
        .from("vw_progresso")
        .select("*")
        .eq("paroquiano_id", sessao.user.id)
        .maybeSingle();

      if (data) {
        setProgresso(data as Record<string, boolean>);
        setPercentual(Number((data as Record<string, number>).percentual_total ?? 0));
      }

      // Discípulo Missionário só libera pra quem já participa de alguma
      // pastoral ou já se dispôs a ajudar em alguma área (Cadastro Devocional).
      const { data: devocional } = await supabase
        .from("cadastro_devocional")
        .select("participacao_atual, area_interesse_ajudar")
        .eq("paroquiano_id", sessao.user.id)
        .maybeSingle();

      const pastorais = (devocional?.participacao_atual ?? []).filter((p: string) => p !== "Nenhuma");
      const areas = devocional?.area_interesse_ajudar ?? [];
      setLiberaDiscipulo(pastorais.length > 0 || areas.length > 0);

      setCarregando(false);
    }
    carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function baixarMeusDados() {
    if (!userId) return;
    setBaixando(true);

    const dados: Record<string, unknown> = {};
    const { data: perfilCompleto } = await supabase
      .from("paroquianos")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    dados["meus_dados_basicos_de_conta"] = perfilCompleto;

    for (const t of TABELAS_DADOS) {
      const { data } = await supabase.from(t).select("*").eq("paroquiano_id", userId).maybeSingle();
      dados[t] = data ?? null;
    }

    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "meus-dados-paroquia.json";
    a.click();
    URL.revokeObjectURL(url);
    setBaixando(false);
  }

  async function excluirMinhaConta() {
    setExcluindo(true);
    setErroExclusao(null);
    const { error } = await supabase.rpc("excluir_minha_conta");
    if (error) {
      setErroExclusao("Erro ao excluir: " + error.message);
      setExcluindo(false);
      return;
    }
    await supabase.auth.signOut();
    router.push("/login");
  }

  if (carregando) return <p style={{ padding: 24 }}>Carregando...</p>;

  return (
    <div style={{ maxWidth: 520, margin: "40px auto", fontFamily: "sans-serif", padding: "0 16px" }}>
      <h1>Meu Cadastro</h1>
      <p style={{ color: "#555" }}>
        Só o Cadastro Básico é obrigatório. As demais seções são opcionais — complete quando
        puder.
      </p>

      {senhaTemporaria && (
        <div
          role="status"
          style={{
            background: "#FFF8E1",
            border: "1px solid #F0B429",
            borderRadius: 10,
            padding: "12px 14px",
            margin: "16px 0",
            fontSize: 14,
            lineHeight: 1.45,
          }}
        >
          <strong>Você está usando uma senha provisória.</strong> Crie a sua própria senha para
          proteger seus dados.{" "}
          <a href="/redefinir-senha" style={{ color: "#12385F", fontWeight: 600 }}>
            Criar minha senha →
          </a>
        </div>
      )}

      <div style={{ margin: "16px 0" }}>
        <div style={{ background: "#eee", borderRadius: 8, overflow: "hidden", height: 16 }}>
          <div
            style={{
              width: `${percentual}%`,
              background: "#2b6cb0",
              height: "100%",
              transition: "width .3s",
            }}
          />
        </div>
        <p style={{ fontSize: 13, color: "#666", marginTop: 4 }}>{percentual}% do cadastro completo</p>
      </div>

      <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
        {SECOES.map((s) => {
          const concluido = progresso?.[s.coluna] === true;
          const bloqueado = s.coluna === "discipulo_ok" && !liberaDiscipulo;

          if (bloqueado) {
            return (
              <li key={s.href}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "10px 14px",
                    border: "1px solid #eee",
                    borderRadius: 8,
                    color: "#aaa",
                    background: "#fafafa",
                  }}
                >
                  <span>{s.label}</span>
                  <span style={{ fontSize: 12 }}>🔒 Disponível pra quem participa de pastoral</span>
                </div>
              </li>
            );
          }

          return (
            <li key={s.href}>
              <a
                href={s.href}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "10px 14px",
                  border: "1px solid #ddd",
                  borderRadius: 8,
                  textDecoration: "none",
                  color: "#222",
                }}
              >
                <span>{s.label}</span>
                <span style={{ color: concluido ? "green" : "#999" }}>
                  {concluido ? "✓ Concluído" : "Pendente"}
                </span>
              </a>
            </li>
          );
        })}
      </ul>

      <div style={{ marginTop: 32, paddingTop: 20, borderTop: "1px solid #eee" }}>
        <h2 style={{ fontSize: 15, color: "#555" }}>Minha conta</h2>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
          <a href="/redefinir-senha" style={{ ...botaoSecundario, textDecoration: "none", color: "#222" }}>
            Alterar minha senha
          </a>
          <button onClick={baixarMeusDados} disabled={baixando} style={botaoSecundario}>
            {baixando ? "Gerando arquivo..." : "Baixar meus dados"}
          </button>
          <button onClick={() => setConfirmandoExclusao(true)} style={botaoPerigo}>
            Excluir minha conta
          </button>
        </div>

        {confirmandoExclusao && (
          <div style={{ marginTop: 12, background: "#fff5f5", border: "1px solid #feb2b2", borderRadius: 8, padding: 12 }}>
            <p style={{ fontSize: 14, margin: 0 }}>
              Isso apaga permanentemente sua conta e todos os dados de cadastro. Essa ação não pode
              ser desfeita. Tem certeza?
            </p>
            {erroExclusao && <p style={{ color: "crimson", fontSize: 13 }}>{erroExclusao}</p>}
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <button onClick={excluirMinhaConta} disabled={excluindo} style={botaoPerigo}>
                {excluindo ? "Excluindo..." : "Sim, excluir tudo"}
              </button>
              <button onClick={() => setConfirmandoExclusao(false)} style={botaoSecundario}>
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const botaoSecundario: React.CSSProperties = {
  padding: "8px 14px",
  fontSize: 14,
  borderRadius: 8,
  border: "1px solid #ccc",
  background: "white",
  cursor: "pointer",
};

const botaoPerigo: React.CSSProperties = {
  padding: "8px 14px",
  fontSize: 14,
  borderRadius: 8,
  border: "1px solid #e53e3e",
  background: "#e53e3e",
  color: "white",
  cursor: "pointer",
};
