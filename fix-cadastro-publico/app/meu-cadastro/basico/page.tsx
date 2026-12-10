"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { geocodificarEndereco } from "@/lib/geocode";
import { enviarFotoPerfil, obterUrlFoto } from "@/lib/photo";
import CamposBasico, { FORM_BASICO_VAZIO, type FormBasico } from "@/components/CamposBasico";

function vazioParaNulo(v: string): string | null {
  const limpo = v.trim();
  return limpo === "" ? null : limpo;
}

export default function CadastroBasicoPage() {
  const router = useRouter();
  const supabase = createClient();

  const [userId, setUserId] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState(false);
  const [consentimentoJaDado, setConsentimentoJaDado] = useState(false);
  const [consentimentoMarcado, setConsentimentoMarcado] = useState(false);
  const [fotoUrl, setFotoUrl] = useState<string | null>(null);
  const [enviandoFoto, setEnviandoFoto] = useState(false);

  const [form, setForm] = useState<FormBasico>(FORM_BASICO_VAZIO);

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

      const { data: perfil } = await supabase
        .from("paroquianos")
        .select("nome_completo, data_nascimento, telefone_whatsapp, foto_path")
        .eq("id", sessao.user.id)
        .maybeSingle();

      if (data) {
        setForm({
          nome_completo: perfil?.nome_completo ?? "",
          data_nascimento: perfil?.data_nascimento ?? "",
          cor_raca: data.cor_raca ?? "",
          sexo_biologico: data.sexo_biologico ?? "",
          orientacao_sexual: data.orientacao_sexual ?? "",
          escolaridade: data.escolaridade ?? "",
          estado_civil: data.estado_civil ?? "",
          logradouro_numero: data.logradouro_numero ?? "",
          bairro: data.bairro ?? "",
          cidade: data.cidade ?? "",
          cep: data.cep ?? "",
          qtd_pessoas_residencia: data.qtd_pessoas_residencia?.toString() ?? "",
          telefone_whatsapp: perfil?.telefone_whatsapp ?? "",
          instagram: data.instagram ?? "",
          religiao: data.religiao ?? "",
          religiao_outra: data.religiao_outra ?? "",
          praticou_outras_religioes:
            data.praticou_outras_religioes === true ? "sim" : data.praticou_outras_religioes === false ? "nao" : "",
          praticou_outras_religioes_quais: data.praticou_outras_religioes_quais ?? "",
        });
      } else if (perfil) {
        setForm((f) => ({
          ...f,
          nome_completo: perfil.nome_completo ?? "",
          data_nascimento: perfil.data_nascimento ?? "",
          telefone_whatsapp: perfil.telefone_whatsapp ?? "",
        }));
      }

      const { data: consentimento } = await supabase
        .from("consentimentos")
        .select("id")
        .eq("paroquiano_id", sessao.user.id)
        .eq("secao", "cadastro_basico")
        .maybeSingle();
      if (consentimento) {
        setConsentimentoJaDado(true);
        setConsentimentoMarcado(true);
      }

      if (perfil?.foto_path) {
        const url = await obterUrlFoto(supabase, perfil.foto_path);
        setFotoUrl(url);
      }

      setCarregando(false);
    }
    carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function atualizarCampo(campo: string, valor: string) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function handleFotoSelecionada(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    if (!arquivo || !userId) return;
    setEnviandoFoto(true);
    try {
      const caminho = await enviarFotoPerfil(supabase, userId, arquivo);
      await supabase.from("paroquianos").update({ foto_path: caminho }).eq("id", userId);
      const url = await obterUrlFoto(supabase, caminho);
      setFotoUrl(url);
    } catch {
      // silencioso — a pessoa pode tentar de novo
    }
    setEnviandoFoto(false);
    e.target.value = "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;

    if (!consentimentoMarcado) {
      setErro("Marque a autorização de uso dos dados antes de salvar.");
      return;
    }

    setSalvando(true);
    setErro(null);

    // Junta o endereço em partes num texto único, usado pra geocodificação
    // e pro mapa/território do painel admin.
    const enderecoCompleto = [form.logradouro_numero, form.bairro, form.cidade, form.cep]
      .filter(Boolean)
      .join(", ");
    const coordenadas = enderecoCompleto ? await geocodificarEndereco(enderecoCompleto) : null;

    const payload: Record<string, unknown> = {
      paroquiano_id: userId,
      cor_raca: vazioParaNulo(form.cor_raca),
      sexo_biologico: vazioParaNulo(form.sexo_biologico),
      orientacao_sexual: vazioParaNulo(form.orientacao_sexual),
      escolaridade: vazioParaNulo(form.escolaridade),
      estado_civil: vazioParaNulo(form.estado_civil),
      logradouro_numero: vazioParaNulo(form.logradouro_numero),
      bairro: vazioParaNulo(form.bairro),
      cidade: vazioParaNulo(form.cidade),
      cep: vazioParaNulo(form.cep),
      endereco: enderecoCompleto || null,
      qtd_pessoas_residencia: form.qtd_pessoas_residencia ? Number(form.qtd_pessoas_residencia) : null,
      instagram: vazioParaNulo(form.instagram),
      religiao: vazioParaNulo(form.religiao),
      religiao_outra: form.religiao === "Outra" ? vazioParaNulo(form.religiao_outra) : null,
      praticou_outras_religioes:
        form.praticou_outras_religioes === "sim" ? true : form.praticou_outras_religioes === "nao" ? false : null,
      praticou_outras_religioes_quais:
        form.praticou_outras_religioes === "sim" ? vazioParaNulo(form.praticou_outras_religioes_quais) : null,
      concluido: true,
    };
    if (coordenadas) {
      payload.latitude = coordenadas.lat;
      payload.longitude = coordenadas.lng;
    }

    const { error } = await supabase.from("cadastro_basico").upsert(payload);

    // Nome, data de nascimento e telefone/WhatsApp ficam na tabela
    // "paroquianos" (são dados da conta, não da seção básica).
    if (!error) {
      await supabase
        .from("paroquianos")
        .update({
          nome_completo: vazioParaNulo(form.nome_completo),
          data_nascimento: vazioParaNulo(form.data_nascimento),
          telefone_whatsapp: vazioParaNulo(form.telefone_whatsapp),
        })
        .eq("id", userId);
    }

    if (!error && !consentimentoJaDado) {
      await supabase
        .from("consentimentos")
        .upsert({ paroquiano_id: userId, secao: "cadastro_basico" }, { onConflict: "paroquiano_id,secao" });
      setConsentimentoJaDado(true);
    }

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
      <a href="/meu-cadastro" style={{ fontSize: 14, color: "#2b6cb0", textDecoration: "none" }}>
        ← Voltar ao painel
      </a>
      <h1>Cadastro Básico</h1>
      <p style={{ color: "#555" }}>
        Essa é a única etapa obrigatória. As demais (saúde, social, funcional, lazer,
        devocional) você pode completar quando quiser.
      </p>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: "50%",
              background: "#eef2f7",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {fotoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={fotoUrl} alt="Foto de perfil" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <span style={{ fontSize: 24, color: "#aaa" }}>👤</span>
            )}
          </div>
          <label
            style={{
              display: "inline-block",
              padding: "6px 12px",
              fontSize: 13,
              border: "1px solid #ccc",
              borderRadius: 6,
              cursor: "pointer",
              background: "white",
            }}
          >
            {enviandoFoto ? "Enviando..." : "Adicionar/trocar foto"}
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFotoSelecionada}
              disabled={enviandoFoto}
              style={{ display: "none" }}
            />
          </label>
        </div>

        <CamposBasico form={form} atualizarCampo={atualizarCampo} />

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
            checked={consentimentoMarcado}
            onChange={(e) => setConsentimentoMarcado(e.target.checked)}
            style={{ marginTop: 3 }}
          />
          <span>
            Autorizo o uso destas informações (incluindo cor/raça, orientação sexual e religião)
            pela Paróquia Santíssima Trindade, exclusivamente para fins pastorais e de organização
            interna, conforme a Lei Geral de Proteção de Dados (LGPD).
            {consentimentoJaDado && (
              <span style={{ display: "block", color: "green", marginTop: 4 }}>
                ✓ Autorização já registrada anteriormente.
              </span>
            )}
          </span>
        </label>

        {erro && <p style={{ color: "crimson" }}>{erro}</p>}
        {sucesso && (
          <p style={{ color: "green" }}>
            Cadastro básico salvo com sucesso! <a href="/meu-cadastro/saude">Ir para Cadastro de Saúde →</a>
          </p>
        )}

        <button type="submit" disabled={salvando} style={buttonStyle}>
          {salvando ? "Salvando..." : "Salvar cadastro básico"}
        </button>
      </form>
    </div>
  );
}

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
