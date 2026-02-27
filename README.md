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

---

## Como gerar APK/IPA localmente (EAS Build)

Para instalar o app diretamente no seu celular (APK Android ou IPA iOS), use o EAS Build:

### 1. Instale o EAS CLI
```bash
npm install -g eas-cli
```

### 2. Faça login na sua conta Expo
```bash
eas login
```

### 3. Configure o projeto para EAS (executar uma vez)
```bash
eas build:configure
```

### 4. Gere o build para Android (APK ou AAB)
```bash
eas build -p android --profile preview
```
> O link para baixar o APK será exibido ao final do processo.

### 5. Instale o APK no seu celular
- Baixe o arquivo gerado pelo link do EAS.
- Transfira para o celular e instale (habilite "fontes desconhecidas" se necessário).

### Para iOS (IPA)
Necessário conta Apple Developer. Use:
```bash
eas build -p ios --profile preview
```
O IPA pode ser distribuído via TestFlight.

---

## Notificações no Expo Go

`expo-notifications` não tem suporte completo no Expo Go. Para testar permissões,
agendamento diário e comportamento real de notificações locais, use um
**development build** ou o APK gerado pelo EAS.

Fluxo recomendado para dev client:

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
