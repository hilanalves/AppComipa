"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const OPCOES_RELIGIAO = [
  "Católica praticante",
  "Católica não praticante",
  "Evangélica",
  "Matriz Africana (Umbanda / Candomblé)",
  "Sem Religião / Agnóstico / Ateu",
  "Espírita/Kardecista",
  "Outra",
];

export default function CadastroBasicoPage() {
  const router = useRouter();
  const supabase = createClient();

  const [userId, setUserId] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState(false);

  const [form, setForm] = useState({
    cor_raca: "",
    sexo_biologico: "",
    orientacao_sexual: "",
    escolaridade: "",
    estado_civil: "",
    endereco: "",
    qtd_pessoas_residencia: "",
    instagram: "",
    religiao: "",
    praticou_outras_religioes: "",
  });

  useEffect(() => {
    async function carregar() {
      const { data: sessao } = await supabase.auth.getUser();
      if (!sessao.user) {
        router.push("/login");
        return;
      }
      setUserId(sessao.user.id);

      const { data } = await supabase
        .from("cadastro_basico")
        .select("*")
        .eq("paroquiano_id", sessao.user.id)
        .maybeSingle();

      if (data) {
        setForm({
          cor_raca: data.cor_raca ?? "",
          sexo_biologico: data.sexo_biologico ?? "",
          orientacao_sexual: data.orientacao_sexual ?? "",
          escolaridade: data.escolaridade ?? "",
          estado_civil: data.estado_civil ?? "",
          endereco: data.endereco ?? "",
          qtd_pessoas_residencia: data.qtd_pessoas_residencia?.toString() ?? "",
          instagram: data.instagram ?? "",
          religiao: data.religiao ?? "",
          praticou_outras_religioes: data.praticou_outras_religioes ?? "",
        });
      }
      setCarregando(false);
    }
    carregar();
  }, []);

  function atualizarCampo(campo: string, valor: string) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;
    setSalvando(true);
    setErro(null);

    const { error } = await supabase.from("cadastro_basico").upsert({
      paroquiano_id: userId,
      ...form,
      qtd_pessoas_residencia: form.qtd_pessoas_residencia
        ? Number(form.qtd_pessoas_residencia)
        : null,
      concluido: true,
    });

    setSalvando(false);

    if (error) {
      setErro("Erro ao salvar: " + error.message);
      return;
    }
    setSucesso(true);
  }

  if (carregando) return <p style={{ padding: 24 }}>Carregando...</p>;

  return (
    <div style={{ maxWidth: 520, margin: "40px auto", fontFamily: "sans-serif", padding: "0 16px" }}>
      <h1>Cadastro Básico</h1>
      <p style={{ color: "#555" }}>
        Essa é a única etapa obrigatória. As demais (saúde, social, funcional, lazer,
        devocional) você poderá completar depois, quando quiser — vamos te convidar por
        e-mail ou WhatsApp.
      </p>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Campo label="Cor ou raça">
          <input style={inputStyle} value={form.cor_raca} onChange={(e) => atualizarCampo("cor_raca", e.target.value)} />
        </Campo>

        <Campo label="Sexo biológico">
          <select style={inputStyle} value={form.sexo_biologico} onChange={(e) => atualizarCampo("sexo_biologico", e.target.value)}>
            <option value="">Selecione</option>
            <option value="masculino">Masculino</option>
            <option value="feminino">Feminino</option>
          </select>
        </Campo>

        <Campo label="Orientação sexual">
          <select style={inputStyle} value={form.orientacao_sexual} onChange={(e) => atualizarCampo("orientacao_sexual", e.target.value)}>
            <option value="">Prefiro não informar</option>
            <option value="heteroafetivo">Heteroafetivo</option>
            <option value="homoafetivo">Homoafetivo</option>
          </select>
        </Campo>

        <Campo label="Escolaridade">
          <input style={inputStyle} value={form.escolaridade} onChange={(e) => atualizarCampo("escolaridade", e.target.value)} />
        </Campo>

        <Campo label="Estado civil">
          <input style={inputStyle} value={form.estado_civil} onChange={(e) => atualizarCampo("estado_civil", e.target.value)} />
        </Campo>

        <Campo label="Endereço">
          <input style={inputStyle} value={form.endereco} onChange={(e) => atualizarCampo("endereco", e.target.value)} />
        </Campo>

        <Campo label="Quantas pessoas moram na residência?">
          <input type="number" min={1} style={inputStyle} value={form.qtd_pessoas_residencia} onChange={(e) => atualizarCampo("qtd_pessoas_residencia", e.target.value)} />
        </Campo>

        <Campo label="Instagram">
          <input style={inputStyle} value={form.instagram} onChange={(e) => atualizarCampo("instagram", e.target.value)} />
        </Campo>

        <Campo label="Religião">
          <select style={inputStyle} value={form.religiao} onChange={(e) => atualizarCampo("religiao", e.target.value)}>
            <option value="">Selecione</option>
            {OPCOES_RELIGIAO.map((op) => (
              <option key={op} value={op}>{op}</option>
            ))}
          </select>
        </Campo>

        <Campo label="Já praticou outras religiões? Quais?">
          <input style={inputStyle} value={form.praticou_outras_religioes} onChange={(e) => atualizarCampo("praticou_outras_religioes", e.target.value)} />
        </Campo>

        {erro && <p style={{ color: "crimson" }}>{erro}</p>}
        {sucesso && <p style={{ color: "green" }}>Cadastro básico salvo com sucesso!</p>}

        <button type="submit" disabled={salvando} style={buttonStyle}>
          {salvando ? "Salvando..." : "Salvar cadastro básico"}
        </button>
      </form>
    </div>
  );
}

function Campo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <span style={{ fontSize: 14, color: "#333" }}>{label}</span>
      {children}
    </label>
  );
}

const inputStyle: React.CSSProperties = {
  padding: 8,
  fontSize: 16,
  borderRadius: 6,
  border: "1px solid #ccc",
};

const buttonStyle: React.CSSProperties = {
  padding: "10px 16px",
  fontSize: 16,
  borderRadius: 6,
  border: "none",
  background: "#2b6cb0",
  color: "white",
  cursor: "pointer",
  marginTop: 8,
};
