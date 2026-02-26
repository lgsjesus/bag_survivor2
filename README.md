# Bag Survivor 2

Aplicativo React Native (Expo) para gestão de itens de mochila de sobrevivência,
com armazenamento local SQLite, sugestões por seed de PDF e alertas locais.

## Funcionalidades MVP

- Tela inicial com resumo (`total`, `vencendo`, `vencidos`)
- Estado vazio com CTA de cadastro
- Cadastro e edição de itens com validações
- Exclusão de itens
- Cadastro por sugestão com busca (`suggested_items`)
- Regras para evitar duplicata (atualiza item existente por `nome + categoria`)
- Seed local de sugestões baseada no PDF
- Verificação diária de vencimento e notificação local

## Requisitos

- Node.js 20+
- Expo CLI (opcional, via `npx`)

## Como executar

```bash
npm install
npm start
```

Para abrir no Android/iOS use o menu do Expo (`a` / `i`) ou Expo Go.

## Notificações no Expo Go

`expo-notifications` não tem suporte completo no Expo Go. Para testar permissões,
agendamento diário e comportamento real de notificações locais, use um
**development build**.

Fluxo recomendado:

```bash
npm install
npx expo prebuild
npx expo run:android
```

Depois inicie o bundler para o dev client:

```bash
npx expo start --dev-client
```

## Estrutura principal

- `src/db/migrations.ts`: schema + seed inicial das sugestões
- `src/services/items-service.ts`: CRUD e regras de negócio
- `src/services/notification-service.ts`: permissões e alertas locais
- `src/screens/home-screen.tsx`: tela principal
- `src/components/item-form-modal.tsx`: cadastro/edição
- `src/components/suggestion-modal.tsx`: seleção de sugestões
