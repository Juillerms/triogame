# TRIO — Jogo de Cartas (Web)

Versão web do jogo **TRIO** em Next.js, com foco na jogabilidade e no design do **modo clássico**. Sem banco de dados nem autenticação; preparado para deploy na Netlify.

## Regras (modo clássico)

- **Baralho:** 36 cartas (números 1 a 12, três de cada).
- **Objetivo:** Formar **3 trios** (três cartas do mesmo número) ou o **trio de 7s** para vencer.
- **Turno:** Até 3 ações por vez:
  - Virar uma carta da mesa (face down), ou
  - Pedir a **menor** ou **maior** carta da mão de qualquer jogador (incluindo você).
- Se revelar 3 cartas do mesmo número → fica com o trio e joga de novo.
- Se revelar uma carta de valor diferente → turno termina, as cartas voltam ao lugar e passa a vez.

## Número de jogadores

- **3 a 8 jogadores.** Com 8, a distribuição é: 4 cartas por jogador e 4 na mesa (mesmo baralho de 36 cartas).

## Fluxo da aplicação

1. **Página inicial:** dois botões — **Criar sala** e **Entrar na sala**.
2. **Criar sala:** o mestre informa o nome e recebe um **código de 6 dígitos** para compartilhar.
3. **Entrar na sala:** jogadores informam apelido e o código da sala.
4. **Saguão:** lista de jogadores; quando todos estiverem, o **mestre** clica em **Iniciar jogo**.
5. **Jogo:** mesa com cartas, vez de cada jogador, ações “virar mesa” ou “menor/maior” da mão.

O saguão e a sincronização em tempo real são feitos com **Ably**. Sem a chave, a tela avisa para configurar `NEXT_PUBLIC_ABLY_API_KEY`.

## Configuração

```bash
npm install
```

Crie um arquivo `.env.local` na raiz do projeto:

```env
NEXT_PUBLIC_ABLY_API_KEY=sua-chave-ably
```

Obtenha uma chave em [ably.com](https://ably.com) (há plano gratuito).

## Desenvolvimento

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Deploy (Netlify)

- Build command: `npm run build`
- Publish directory: `.next` (ou use o adapter Netlify do Next.js conforme a documentação oficial).
- Defina a variável de ambiente `NEXT_PUBLIC_ABLY_API_KEY` no painel da Netlify.

## Estrutura relevante

- `src/app/page.tsx` — Página inicial (Criar sala / Entrar na sala).
- `src/app/criar-sala/` — Fluxo de criar sala e ver o código.
- `src/app/entrar-sala/` — Fluxo de entrar com apelido e código.
- `src/app/sala/[code]/` — Saguão e jogo (lobby + mesa).
- `src/contexts/AblyRoomContext.tsx` — Conexão com Ably, lista de jogadores, início do jogo e ações.
- `src/lib/trio/` — Regras e motor do TRIO (baralho, distribuição 3–8 jogadores, trios, vitória).
- `src/components/GameBoard.tsx` — UI da mesa, cartas, turnos e botões de ação.

## Licença

Projeto de estudo.
