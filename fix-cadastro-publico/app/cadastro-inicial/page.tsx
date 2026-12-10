import { redirect } from "next/navigation";

// O cadastro com senha escolhida pela própria pessoa foi substituído pelo
// cadastro público (/cadastro), que envia a senha provisória por e-mail.
export default function CadastroInicialAntigo() {
  redirect("/cadastro");
}
