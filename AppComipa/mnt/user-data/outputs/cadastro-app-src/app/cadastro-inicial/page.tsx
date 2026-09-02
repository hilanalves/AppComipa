"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function CadastroInicialPage() {
  const router = useRouter();
  const supabase = createClient();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);

    // 1. Cria o usuário no Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha,
      options: { data: { nome_completo: nome } },
    });

    if (error) {
      setErro(traduzErro(error.message));
      setCarregando(false);
      return;
    }

    const userId = data.user?.id;
    if (!userId) {
      setErro("Não foi possível criar sua conta. Tente novamente.");
      setCarregando(false);
      return;
    }

    // 2. Cria a linha correspondente em "paroquianos"
    const { error: erroPerfil } = await supabase.from("paroquianos").insert({
      id: userId,
      nome_completo: nome,
      email,
    });

    if (erroPerfil) {
      setErro("Conta criada, mas houve um erro ao salvar seu perfil: " + erroPerfil.message);
      setCarregando(false);
      return;
    }

    router.push("/meu-cadastro/basico");
  }

  return (
    <div style={{ maxWidth: 420, margin: "60px auto", fontFamily: "sans-serif" }}>
      <h1>Cadastro de Paroquianos</h1>
      <p>Paróquia Santíssima Trindade</p>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <label>
          Nome completo
          <input
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            style={inputStyle}
          />
        </label>

        <label>
          E-mail
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={inputStyle}
          />
        </label>

        <label>
          Senha
          <input
            required
            type="password"
            minLength={6}
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            style={inputStyle}
          />
        </label>

        {erro && <p style={{ color: "crimson" }}>{erro}</p>}

        <button type="submit" disabled={carregando} style={buttonStyle}>
          {carregando ? "Criando conta..." : "Criar minha conta"}
        </button>
      </form>

      <p style={{ marginTop: 16, fontSize: 14 }}>
        Já tem conta? <a href="/login">Entrar</a>
      </p>
    </div>
  );
}

function traduzErro(msg: string) {
  if (msg.includes("already registered")) return "Este e-mail já está cadastrado. Tente entrar.";
  if (msg.includes("Password")) return "A senha precisa ter pelo menos 6 caracteres.";
  return "Erro ao criar conta: " + msg;
}

const inputStyle: React.CSSProperties = {
  padding: 8,
  fontSize: 16,
  borderRadius: 6,
  border: "1px solid #ccc",
  marginTop: 4,
};

const buttonStyle: React.CSSProperties = {
  padding: "10px 16px",
  fontSize: 16,
  borderRadius: 6,
  border: "none",
  background: "#2b6cb0",
  color: "white",
  cursor: "pointer",
};
