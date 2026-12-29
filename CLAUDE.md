# CLAUDE.md

Bag Survivor 2 ("Mochila de Emergência"): app React Native (Expo) para gerenciar os itens de uma mochila de emergência e alertar sobre validades. Funciona offline, com dados só no dispositivo (SQLite), sem backend nem login.

## Comandos

```bash
npm install
npm start            # servidor Expo
npm run android      # build nativo + execução (expo run:android)
npm run ios
npm run typecheck    # tsc --noEmit
eas build -p android --profile preview   # APK para instalação direta
```

- Node >= 22.13 (`.nvmrc`).
- Não há testes nem linter. Rode `npm run typecheck` após cada mudança e diga o que precisa ser validado manualmente no dispositivo.
- Notificações e background task são desativadas no Expo Go (`isNotificationRuntimeSupported`). Para testá-las, use um development build ou o APK.
- `android/` e `ios/` são gerados pelo prebuild e ignorados no git. Configuração nativa vai em `app.json` e plugins.
- Instale pacotes Expo/nativos com `npx expo install`, para manter versões compatíveis com o SDK 58.
- O script `web` existe, mas `react-native-web` não está instalado; o alvo é Android e iOS.

## Arquitetura

Fluxo: `screens`/`components` → `services` → `db`.

- `App.tsx`: configura o handler de notificações, registra a background task e monta a `HomeScreen`.
- `src/screens/home-screen.tsx`: única tela. Concentra o estado (`useState`), alterna as abas Início e Mochila e abre os modais. Não há biblioteca de navegação nem de estado global.
- `src/components/`: abas (`dashboard-tab`, `bag-tab`), barra inferior, card do item, modais de formulário e de sugestões e peças reutilizáveis (`filter-chip`, `search-input`, `progress-ring`). Recebem dados e callbacks por props.
- `src/components/icon.tsx`: único ponto de uso de `@expo/vector-icons`, que o Expo pretende descontinuar. Use `Icon` em vez de importar a biblioteca.
- `src/hooks/use-theme.ts`: cores do tema ativo, claro ou escuro.
- `src/services/items-service.ts`: CRUD, validação e resumo. Todo SQL fora das migrations fica aqui.
- `src/services/notification-service.ts` e `notification-task.ts`: permissões, avisos agendados no sistema e verificação das 09:00.
- `src/db/`: conexão única via `getDatabase()`, que aplica as migrations; schema e seed das sugestões.
- `src/utils/item-status.ts`: regras de vencimento. Use estas funções em vez de recalcular na UI.
- `src/utils/readiness.ts`: percentual "pronta" do painel.

Padrões a seguir:

- Colunas do banco em `snake_case`, domínio em `camelCase`; converta com funções como `mapRowToItem`. Booleanos são `0/1` no SQLite.
- Use sempre parâmetros (`?`) nas queries.
- Após gravar ou excluir, recarregue a lista com `loadItems()`.
- Services lançam `Error` com mensagem em português, e a UI a exibe (caixa de erro no formulário, `Alert` na tela). Em fluxos não bloqueantes, como notificações, o erro é engolido com um comentário.

### Migrations

Nunca altere uma migration já publicada, nem o array `suggestedSeed`, que é usado pela V1: instalações existentes não a executam de novo. Para mudar schema ou sugestões, crie `migrationV2` etc. e registre a versão em `applyMigrations`.

## Regras de negócio

- Nome obrigatório; quantidade inteira maior que zero; validade obrigatória quando `hasExpiration`, e nunca anterior a hoje.
- Categorias: `suprimentos`, `primeiros_socorros_higiene`, `vestuario`, `equipamentos`, `outros`. Ao mudar, atualize `ITEM_CATEGORIES` (`src/types/models.ts`) e `categoryLabels` (`src/constants/categories.ts`).
- Item único por `nome + categoria`: cadastrar um existente atualiza quantidade e validade, sem duplicar.
- Um item vence somente após o fim do dia da validade.
- Um item está "vencendo" quando faltam até **7 dias** de calendário (`EXPIRING_SOON_DAYS`, em `src/utils/item-status.ts`). O prazo é único para resumo, filtro, notificações e badge; use `isExpiringSoon(item)` sem repetir o número.
- O percentual "pronta" é a cobertura por categoria: cada uma das cinco vale 20%, multiplicados pela parte dos itens dela que não venceu. Item vencido e categoria vazia não somam nada; o resultado é arredondado para baixo.
- `syncScheduledAlerts` agenda avisos no sistema para as 09:00 do dia em que o item entra no prazo de 7 dias e do dia seguinte à validade. A agenda (até 30 datas) é refeita sempre que `loadItems()` roda; por isso, chame-o após qualquer gravação.
- A verificação das 09:00 roda no máximo uma vez por dia (chave no AsyncStorage). A da abertura do app sempre roda e não grava essa chave. A background task é acordada pelo sistema a cada 15 min ou mais, então o horário não é exato. Ela não notifica nos dias com aviso agendado e, sem permissão, não grava a chave.
- Um item vencido só pode ser salvo com uma nova validade. O formulário não ajusta a data sozinho.

### Cuidado com datas

`expirationDate` é uma string `YYYY-MM-DD`; `createdAt` e `updatedAt` são ISO em UTC.

Use `parseISODate` e `toISODate` (`src/utils/date.ts`) para converter a validade. Não use `new Date('YYYY-MM-DD')` nem `toISOString()` nela: ambos usam UTC e podem mudar o dia no fuso do Brasil.

## Estilo de código

- Tabs, aspas simples (inclusive em JSX), sem ponto e vírgula, vírgula final em multilinha, `===`, linhas de até ~80 colunas.
- Espaço antes dos parênteses na declaração: `export function ItemCard ({ item }: ItemCardProps) {`.
- Arquivos e pastas em `kebab-case`; componentes e tipos em `PascalCase`; constantes globais em `UPPER_CASE`.
- Componentes funcionais com `function` e export nomeado; props em `interface XxxProps`.
- Handlers com `handle`, booleanos com verbo (`isSaving`, `hasExpiration`), erros como `err`.
- TypeScript `strict`; prefira `interface` a `type` para objetos.
- Imports relativos. O alias `@/*` está configurado, mas não é usado.
- Código em inglês; textos da interface em português do Brasil.
- Commits com prefixo convencional (`feat:`, `fix:`, `doc:`), em inglês.

## UI

- Temas claro e escuro, conforme o aparelho. Obtenha as cores com `useTheme()` e use os demais tokens de `src/constants/theme.ts` (`spacing`, `typography`, `radius`, `shadows`). Toda cor nova entra em `lightColors` e `darkColors`; não escreva cores literais nos componentes.
- Verde (`brand`) indica marca e seleção; terracota (`action`), a ação principal.
- Estilos em `createStyles(colors)`, com `StyleSheet.create`, no fim do arquivo e memorizados com `useMemo`; inline só para valores dinâmicos.
- Use `Pressable` com feedback de `pressed` e área de toque de pelo menos 40px (ou `hitSlop`).
- `FlatList` com `keyExtractor` estável para listas; `ScrollView` só para conteúdo curto.
- Safe area sempre por `react-native-safe-area-context`, inclusive dentro de modais.
- Um modal aberto a partir de outro deve ser renderizado dentro dele, nunca como irmão: no iOS, o segundo só abriria após o primeiro fechar.
- Use `Platform` apenas onde o comportamento diverge, como no date picker.
- Inclua `accessibilityRole` e `accessibilityLabel` em elementos interativos novos, sobretudo botões só com ícone.

## Documentação de referência

Leia conforme a tarefa:

- `.agents/docs/spec.md`: especificação funcional. Atualize-a quando uma regra mudar.
- `.agents/rules/react-rules.md`: guia geral de React.
- `.agents/skills/react-native-developer/SKILL.md`: práticas de React Native.
- `.agents/skills/refactoring-ui/SKILL.md`: hierarquia visual, espaçamento e cor.

Onde esses documentos divergem do projeto, vale o seguinte:

- `react-rules.md` foi escrito para web. Ignore Next.js, Tailwind, Shadcn/Radix, HTML/ARIA e DOMPurify. Redux, Zod, React Hook Form, Jest e i18n não estão instalados; não os adicione sem pedido.
- O modelo de dados da spec cita as categorias `food`/`survival`; valem as cinco listadas acima.
- As sugestões da spec de usar Zustand/Redux, Drizzle e `dayjs` não foram adotadas.

## Forma de trabalho

- Em pedidos vagos, adote a suposição mais segura, execute e informe a premissa. Pergunte apenas diante de dúvida técnica real.
- Faça mudanças pequenas e incrementais, preferindo APIs oficiais do React Native/Expo a novas bibliotecas.
- Se o pedido contrariar boas práticas, explique o motivo e sugira a alternativa, mas execute-o de forma segura.
