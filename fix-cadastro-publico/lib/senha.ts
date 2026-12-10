import { randomInt } from "crypto";

// Sem caracteres que se confundem ao ler (0/O, 1/l/I).
const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";

/** Senha provisória aleatória (criptograficamente segura), fácil de digitar. */
export function gerarSenhaProvisoria(tamanho = 10): string {
  let senha = "";
  for (let i = 0; i < tamanho; i++) {
    senha += ALFABETO[randomInt(ALFABETO.length)];
  }
  return senha;
}
