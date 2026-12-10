"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);

    const { error } = await supabase.auth.signInWithPassword({ email, password: senha });

    if (error) {
      setErro("E-mail ou senha incorretos.");
      setCarregando(false);
      return;
    }

    router.push("/meu-cadastro");
  }

  return (
    <div style={{ maxWidth: 420, margin: "60px auto", fontFamily: "sans-serif", padding: "0 16px" }}>
      <h1>Entrar</h1>
      <p>Paróquia Santíssima Trindade</p>
      <p style={{ fontSize: 13, color: "#666" }}>
        Use o login e a senha provisória que enviamos para o seu e-mail depois do cadastro.
      </p>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <label style={labelStyle}>
          E-mail
          <input
            required
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={inputStyle}
          />
        </label>

        <label style={labelStyle}>
          Senha
          <input
            required
            type="password"
            autoComplete="current-password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            style={inputStyle}
          />
        </label>

        {erro && <p style={{ color: "crimson" }}>{erro}</p>}

        <button type="submit" disabled={carregando} style={buttonStyle}>
          {carregando ? "Entrando..." : "Entrar"}
        </button>
      </form>

      <p style={{ marginTop: 16, fontSize: 14 }}>
        Ainda não fez seu cadastro? <a href="/cadastro">Fazer o cadastro</a>
      </p>
      <p style={{ marginTop: 8, fontSize: 14 }}>
        <a href="/esqueci-senha">Esqueci minha senha</a>
      </p>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 8,
  fontSize: 14,
  color: "#333",
};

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
};
