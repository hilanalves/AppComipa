# Cadastro de Paroquianos — Paróquia Santíssima Trindade

## Como rodar localmente

1. Instale as dependências:
   ```
   npm install
   ```

2. O arquivo `.env.local` já vem preenchido com a URL e a publishable key do
   seu projeto Supabase. Não compartilhe a Secret Key em nenhum lugar deste
   projeto.

3. Rode o servidor de desenvolvimento:
   ```
   npm run dev
   ```

4. Abra http://localhost:3000/cadastro-inicial para criar sua primeira conta
   de teste, ou http://localhost:3000/login se já tiver uma.

## Estrutura desta primeira entrega

- `/cadastro-inicial` — criação de conta (nome, e-mail, senha)
- `/login` — entrada de paroquianos já cadastrados
- `/meu-cadastro/basico` — formulário do Cadastro Básico (única etapa
  obrigatória), protegido por login

## Próximos passos sugeridos

- Middleware para proteger automaticamente todas as rotas `/meu-cadastro/*`
  e `/admin/*`
- Telas das demais seções (saúde, social, funcional, lazer, devocional,
  discípulo missionário)
- Geocodificação do campo "endereço" (latitude/longitude) para o mapa
- Sistema de convites por e-mail/WhatsApp usando a tabela `convites`
- Dashboard admin com gráficos (view `vw_progresso` já criada no banco)
- Deploy na Vercel (conectar variáveis de ambiente lá também)
