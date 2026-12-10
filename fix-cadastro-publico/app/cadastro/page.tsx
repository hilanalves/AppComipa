"use client";

import { useState } from "react";
import { geocodificarEndereco } from "@/lib/geocode";
import CamposBasico, { FORM_BASICO_VAZIO, type FormBasico } from "@/components/CamposBasico";

export default function CadastroPublicoPage() {
  const [form, setForm] = useState<FormBasico>({ ...FORM_BASICO_VAZIO, email: "" });
  const [consentimento, setConsentimento] = useState(false);
  const [website, setWebsite] = useState(""); // campo-isca contra robôs
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [enviadoPara, setEnviadoPara] = useState<string | null>(null);

  function atualizarCampo(campo: string, valor: string) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);

    if (!consentimento) {
      setErro("Marque a autorização de uso dos dados antes de enviar.");
      return;
    }

    setEnviando(true);

    const enderecoCompleto = [form.logradouro_numero, form.bairro, form.cidade, form.cep]
      .filter(Boolean)
      .join(", ");
    const coordenadas = enderecoCompleto ? await geocodificarEndereco(enderecoCompleto) : null;

    try {
      const resposta = await fetch("/api/cadastro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          endereco: enderecoCompleto,
          latitude: coordenadas?.lat ?? null,
          longitude: coordenadas?.lng ?? null,
          consentimento: true,
          website,
        }),
      });
      const resultado = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        setErro(resultado.erro ?? "Não foi possível enviar. Tente novamente.");
        setEnviando(false);
        return;
      }

      setEnviadoPara(form.email ?? "");
    } catch {
      setErro("Sem conexão no momento. Verifique sua internet e tente de novo.");
    }
    setEnviando(false);
  }

  if (enviadoPara) {
    return (
      <div style={{ maxWidth: 480, margin: "48px auto", fontFamily: "sans-serif", padding: "0 16px", textAlign: "center" }}>
        <div style={{ fontSize: 44 }}>✉️</div>
        <h1 style={{ marginBottom: 8 }}>Cadastro recebido!</h1>
        <p style={{ color: "#444", lineHeight: 1.5 }}>
          Enviamos o seu <strong>login e uma senha provisória</strong> para{" "}
          <strong>{enviadoPara}</strong>.
        </p>
        <p style={{ color: "#666", fontSize: 14, lineHeight: 1.5 }}>
          Pode demorar alguns minutos. Se não aparecer na caixa de entrada, olhe também o spam ou a
          lixeira. Com esse acesso você completa as outras fichas quando quiser.
        </p>
        <a
          href="/login"
          style={{
            display: "inline-block",
            marginTop: 12,
            padding: "11px 22px",
            background: "#12385F",
            color: "white",
            borderRadius: 8,
            textDecoration: "none",
          }}
        >
          Ir para o login
        </a>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 520, margin: "40px auto", fontFamily: "sans-serif", padding: "0 16px" }}>
      <h1 style={{ marginBottom: 6 }}>Cadastro Básico</h1>
      <p style={{ color: "#555", marginTop: 0, lineHeight: 1.5 }}>
        Preencha esta primeira ficha e envie. Em seguida você recebe, por e-mail, um login e uma
        senha provisória para completar as outras fichas — só as que quiser, quando puder.
      </p>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <CamposBasico form={form} atualizarCampo={atualizarCampo} mostrarEmail />

        {/* Campo-isca: invisível para pessoas */}
        <div style={{ position: "absolute", left: "-10000px", height: 0, overflow: "hidden" }} aria-hidden="true">
          <label>
            Não preencha este campo
            <input
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </label>
        </div>

        <label
          style={{
            display: "flex",
            gap: 8,
            alignItems: "flex-start",
            background: "#f7f9fc",
            padding: 12,
            borderRadius: 8,
            fontSize: 13,
            color: "#333",
          }}
        >
          <input
            type="checkbox"
            checked={consentimento}
            onChange={(e) => setConsentimento(e.target.checked)}
            style={{ marginTop: 3 }}
          />
          <span>
            Autorizo o uso destas informações (incluindo cor/raça, orientação sexual e religião)
            pela Paróquia Santíssima Trindade, exclusivamente para fins pastorais e de organização
            interna, conforme a Lei Geral de Proteção de Dados (LGPD).
          </span>
        </label>

        {erro && (
          <p role="alert" style={{ color: "crimson", margin: 0 }}>
            {erro}
          </p>
        )}

        <button
          type="submit"
          disabled={enviando}
          style={{
            padding: "12px 16px",
            fontSize: 16,
            borderRadius: 8,
            border: "none",
            background: "#12385F",
            color: "white",
            cursor: enviando ? "default" : "pointer",
            opacity: enviando ? 0.7 : 1,
          }}
        >
          {enviando ? "Enviando..." : "Enviar cadastro"}
        </button>

        <p style={{ fontSize: 14, textAlign: "center", margin: "4px 0 0" }}>
          Já fez seu cadastro? <a href="/login">Entrar</a>
        </p>
      </form>
    </div>
  );
}
