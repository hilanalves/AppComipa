export const metadata = {
  title: "Cadastro de Paroquianos — Paróquia Santíssima Trindade",
  description: "Cadastro seguro de paroquianos",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
