import nodemailer from "nodemailer";

function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

interface DadosEmail {
  para: string;
  nome: string;
  senha: string;
  urlLogin: string;
}

/** Envia o login e a senha provisória para quem acabou de fazer o cadastro básico. */
export async function enviarCredenciais({ para, nome, senha, urlLogin }: DadosEmail) {
  const usuario = process.env.SMTP_USER;
  const senhaApp = process.env.SMTP_PASS;

  if (!usuario || !senhaApp) {
    throw new Error("SMTP_USER ou SMTP_PASS não configuradas.");
  }

  // Padrão: Gmail. Se um dia trocar de provedor de e-mail, basta definir
  // SMTP_HOST e SMTP_PORT na Vercel — sem mexer no código.
  const porta = Number(process.env.SMTP_PORT ?? 465);
  const transporte = nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? "smtp.gmail.com",
    port: porta,
    secure: porta === 465,
    auth: { user: usuario, pass: senhaApp },
  });

  const primeiroNome = escaparHtml(nome.trim().split(/\s+/)[0] || "irmão(ã)");

  const texto = [
    `Olá, ${nome.trim().split(/\s+/)[0] || "irmão(ã)"}!`,
    "",
    "Recebemos o seu cadastro no censo da Paróquia Santíssima Trindade. Muito obrigado por participar!",
    "",
    "Para completar as outras fichas e atualizar seus dados quando quiser, entre com:",
    "",
    `Login: ${para}`,
    `Senha provisória: ${senha}`,
    "",
    `Acesse: ${urlLogin}`,
    "",
    "Ao entrar, o sistema vai te lembrar de criar a sua própria senha.",
    "Se você não fez esse cadastro, pode ignorar esta mensagem.",
    "",
    "Que a paz de Cristo esteja com você.",
    "Paróquia Santíssima Trindade",
  ].join("\n");

  const html = `
  <div style="font-family:Segoe UI,Arial,sans-serif;max-width:480px;margin:0 auto;color:#1B2733;line-height:1.5">
    <h2 style="color:#12385F;margin-bottom:4px">Paróquia Santíssima Trindade</h2>
    <p>Olá, <strong>${primeiroNome}</strong>!</p>
    <p>Recebemos o seu cadastro no censo da paróquia. Muito obrigado por participar!</p>
    <p>Para completar as outras fichas e atualizar seus dados quando quiser, entre com:</p>
    <div style="background:#EEF2F6;border-radius:10px;padding:14px 18px;margin:16px 0">
      <div><span style="color:#6B7A8C">Login:</span> <strong>${escaparHtml(para)}</strong></div>
      <div style="margin-top:6px"><span style="color:#6B7A8C">Senha provisória:</span>
        <strong style="font-family:Consolas,monospace;font-size:17px;letter-spacing:1px">${escaparHtml(senha)}</strong></div>
    </div>
    <p><a href="${escaparHtml(urlLogin)}"
       style="display:inline-block;background:#12385F;color:#fff;text-decoration:none;padding:11px 22px;border-radius:8px">Entrar no meu cadastro</a></p>
    <p style="font-size:13px;color:#6B7A8C">Ao entrar, o sistema vai te lembrar de criar a sua própria senha.
       Se você não fez esse cadastro, pode ignorar esta mensagem.</p>
    <p style="font-size:13px;color:#6B7A8C">Que a paz de Cristo esteja com você.</p>
  </div>`;

  await transporte.sendMail({
    from: `"Paróquia Santíssima Trindade" <${usuario}>`,
    to: para,
    subject: "Seu acesso ao cadastro — Paróquia Santíssima Trindade",
    text: texto,
    html,
  });
}
