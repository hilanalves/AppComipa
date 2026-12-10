"use client";

import { formatarTelefone } from "@/lib/formatarTelefone";

const OPCOES_COR_RACA = ["Preto", "Branco", "Pardo", "Amarelo", "Indígena"];

const OPCOES_ESCOLARIDADE = [
  "Sem instrução",
  "Fundamental incompleto",
  "Fundamental completo",
  "Nível médio incompleto",
  "Nível médio completo",
  "Nível superior incompleto",
  "Nível superior completo",
  "Pós-graduação",
];

const OPCOES_ESTADO_CIVIL = ["Solteiro", "Casado", "Separado", "Divorciado", "Viúvo", "União estável"];

const OPCOES_RELIGIAO = [
  "Católica praticante",
  "Católica não praticante",
  "Evangélica",
  "Matriz Africana (Umbanda / Candomblé)",
  "Sem Religião / Agnóstico / Ateu",
  "Espírita/Kardecista",
  "Outra",
];

export interface FormBasico {
  nome_completo: string;
  /** Só existe no cadastro público (é pra onde vai o login). */
  email?: string;
  data_nascimento: string;
  cor_raca: string;
  sexo_biologico: string;
  orientacao_sexual: string;
  escolaridade: string;
  estado_civil: string;
  logradouro_numero: string;
  bairro: string;
  cidade: string;
  cep: string;
  qtd_pessoas_residencia: string;
  telefone_whatsapp: string;
  instagram: string;
  religiao: string;
  religiao_outra: string;
  praticou_outras_religioes: string; // "sim" | "nao" | ""
  praticou_outras_religioes_quais: string;
}

export const FORM_BASICO_VAZIO: FormBasico = {
  nome_completo: "",
  data_nascimento: "",
  cor_raca: "",
  sexo_biologico: "",
  orientacao_sexual: "",
  escolaridade: "",
  estado_civil: "",
  logradouro_numero: "",
  bairro: "",
  cidade: "",
  cep: "",
  qtd_pessoas_residencia: "",
  telefone_whatsapp: "",
  instagram: "",
  religiao: "",
  religiao_outra: "",
  praticou_outras_religioes: "",
  praticou_outras_religioes_quais: "",
};

interface Props {
  form: FormBasico;
  atualizarCampo: (campo: string, valor: string) => void;
  mostrarEmail?: boolean;
}

export default function CamposBasico({ form, atualizarCampo, mostrarEmail = false }: Props) {
  return (
    <>
      <Campo label="Nome completo">
        <input
          required
          style={inputStyle}
          value={form.nome_completo}
          onChange={(e) => atualizarCampo("nome_completo", e.target.value)}
        />
      </Campo>

      {mostrarEmail && (
        <Campo label="E-mail (é pra ele que enviaremos seu login e senha)">
          <input
            required
            type="email"
            autoComplete="email"
            style={inputStyle}
            value={form.email ?? ""}
            onChange={(e) => atualizarCampo("email", e.target.value)}
          />
        </Campo>
      )}

      <Campo label="Data de nascimento">
        <input
          type="date"
          style={inputStyle}
          value={form.data_nascimento}
          max={new Date().toISOString().split("T")[0]}
          onChange={(e) => atualizarCampo("data_nascimento", e.target.value)}
        />
      </Campo>

      <Campo label="Cor ou raça">
        <select style={inputStyle} value={form.cor_raca} onChange={(e) => atualizarCampo("cor_raca", e.target.value)}>
          <option value="">Selecione</option>
          {OPCOES_COR_RACA.map((op) => (
            <option key={op} value={op}>{op}</option>
          ))}
        </select>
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
        <select style={inputStyle} value={form.escolaridade} onChange={(e) => atualizarCampo("escolaridade", e.target.value)}>
          <option value="">Selecione</option>
          {OPCOES_ESCOLARIDADE.map((op) => (
            <option key={op} value={op}>{op}</option>
          ))}
        </select>
      </Campo>

      <Campo label="Estado civil">
        <select style={inputStyle} value={form.estado_civil} onChange={(e) => atualizarCampo("estado_civil", e.target.value)}>
          <option value="">Selecione</option>
          {OPCOES_ESTADO_CIVIL.map((op) => (
            <option key={op} value={op}>{op}</option>
          ))}
        </select>
      </Campo>

      <Campo label="Logradouro e número">
        <input style={inputStyle} value={form.logradouro_numero} onChange={(e) => atualizarCampo("logradouro_numero", e.target.value)} placeholder="Rua tal, 123" />
      </Campo>

      <Campo label="Bairro">
        <input style={inputStyle} value={form.bairro} onChange={(e) => atualizarCampo("bairro", e.target.value)} />
      </Campo>

      <Campo label="Cidade">
        <input style={inputStyle} value={form.cidade} onChange={(e) => atualizarCampo("cidade", e.target.value)} />
      </Campo>

      <Campo label="CEP">
        <input style={inputStyle} value={form.cep} onChange={(e) => atualizarCampo("cep", e.target.value)} placeholder="00000-000" />
      </Campo>

      <Campo label="Quantas pessoas moram na residência?">
        <input type="number" min={1} style={inputStyle} value={form.qtd_pessoas_residencia} onChange={(e) => atualizarCampo("qtd_pessoas_residencia", e.target.value)} />
      </Campo>

      <Campo label="Telefone/WhatsApp">
        <input
          type="tel"
          placeholder="(21) 99999-9999"
          style={inputStyle}
          value={form.telefone_whatsapp}
          onChange={(e) => atualizarCampo("telefone_whatsapp", formatarTelefone(e.target.value))}
        />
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

      {form.religiao === "Outra" && (
        <Campo label="Qual?">
          <input
            style={inputStyle}
            value={form.religiao_outra}
            onChange={(e) => atualizarCampo("religiao_outra", e.target.value)}
          />
        </Campo>
      )}

      <Campo label="Já praticou outras religiões?">
        <select
          style={inputStyle}
          value={form.praticou_outras_religioes}
          onChange={(e) => atualizarCampo("praticou_outras_religioes", e.target.value)}
        >
          <option value="">Selecione</option>
          <option value="sim">Sim</option>
          <option value="nao">Não</option>
        </select>
      </Campo>

      {form.praticou_outras_religioes === "sim" && (
        <Campo label="Quais?">
          <input
            style={inputStyle}
            value={form.praticou_outras_religioes_quais}
            onChange={(e) => atualizarCampo("praticou_outras_religioes_quais", e.target.value)}
          />
        </Campo>
      )}
    </>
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
