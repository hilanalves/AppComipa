"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function RedefinirSenhaPage() {
  const router = useRouter();
  const supabase = createClient();

  const [sessaoValida, setSessaoValida] = useState<boolean | null>(null);
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  useEffect(() => {
    // Funciona nos dois casos: link de "esqueci minha senha" (sessão temporária
    // de recuperação) e pessoa já logada trocando a senha provisória.
    supabase.auth.getSession().then(({ data }) => {
      setSessaoValida(!!data.session);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);

    if (senha.length < 6) {
      setErro("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    if (senha !== confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }

    setSalvando(true);
    const { error } = await supabase.auth.updateUser({
      password: senha,
      data: { senha_temporaria: false },
    });
    setSalvando(false);

    if (error) {
      setErro("Erro ao salvar: " + error.message);
      return;
    }
    setSucesso(true);
    setTimeout(() => router.push("/meu-cadastro"), 2000);
  }

  if (sessaoValida === null) {
    return <p style={{ padding: 24, fontFamily: "sans-serif" }}>Carregando...</p>;
  }

  if (!sessaoValida) {
    return (
      <div style={{ maxWidth: 420, margin: "60px auto", fontFamily: "sans-serif", padding: "0 16px" }}>
        <h1>Link inválido ou expirado</h1>
        <p>
          Esse link de redefinição não é mais válido. Peça um novo em{" "}
          <a href="/esqueci-senha">Esqueci minha senha</a>.
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 420, margin: "60px auto", fontFamily: "sans-serif", padding: "0 16px" }}>
      <h1>Criar nova senha</h1>

      {sucesso ? (
        <p style={{ color: "green" }}>Senha atualizada! Redirecionando...</p>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <label style={labelStyle}>
            Nova senha
            <input
              required
              type="password"
              autoComplete="new-password"
              minLength={6}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              style={inputStyle}
            />
          </label>

          <label style={labelStyle}>
            Confirmar nova senha
            <input
              required
              type="password"
              autoComplete="new-password"
              minLength={6}
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              style={inputStyle}
            />
          </label>

          {erro && <p style={{ color: "crimson" }}>{erro}</p>}

          <button type="submit" disabled={salvando} style={buttonStyle}>
            {salvando ? "Salvando..." : "Salvar nova senha"}
          </button>
        </form>
      )}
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
