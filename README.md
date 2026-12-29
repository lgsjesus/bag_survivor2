# Bag Survivor 2

Aplicativo React Native (Expo) para gestão de itens de mochila de sobrevivência e emergência, com armazenamento local SQLite, sugestões por seed de catálogo oficial da Defesa Civil e alertas locais de validade.

---

## Funcionalidades Principais

- **Início:** Anel com o percentual de preparo da mochila, métricas (`Total`, `Vencendo`, `Vencidos`) e lista dos itens que precisam de atenção.
- **Mochila:** Lista completa com busca, filtro por categoria e filtro de atenção.
- **Design System Moderno (Refactoring UI):**
  - Temas claro e escuro, conforme a configuração do aparelho, em verde-floresta e terracota.
  - Ícones e cores por categoria.
  - Selos de validade com cor, ícone e texto.
  - Áreas de toque confortáveis (mínimo de 40–48px) e feedback visual nos botões.
- **Cadastro e Edição Inteligente:**
  - Stepper interativo (`−` / `+`) para controle de quantidade.
  - Seleção por chips de categorias.
  - Seletor nativo de data com suporte a itens perecíveis e não perecíveis.
- **Catálogo de Sugestões:**
  - Busca rápida e filtro por categoria com base em recomendações oficiais de emergência.
- **Detecção de Duplicatas:**
  - Ao cadastrar um item existente (`nome + categoria`), o app oferece atualização mantendo integridade.
- **Notificações e Rotinas em Segundo Plano:**
  - Avisos agendados no sistema para as 09:00 do dia em que o item entra no prazo de 7 dias e do dia seguinte ao vencimento.
  - Verificação diária em segundo plano, a partir das 09:00, enquanto houver pendências.
  - Alerta na inicialização do app quando houver itens críticos ou vencidos.

---

## Requisitos

- **Node.js:** `>= 22.13.0` (consulte [.nvmrc](file:///.nvmrc))
- **Expo SDK:** `~58.0.25`
- **TypeScript:** `~6.0.3`

---

## Como Executar

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar o servidor Expo
npm start

# 3. Executar checagem de tipos TypeScript
npm run typecheck
```

Para abrir no Android ou iOS, use o Expo Go ou pressione as teclas `a` (Android) / `i` (iOS) no terminal.

---

## Como Gerar Build Local / APK (EAS Build)

Para testar notificações locais completas e background tasks sem limitações do Expo Go:

### 1. Instalar o EAS CLI e logar
```bash
npm install -g eas-cli
eas login
```

### 2. Configurar o projeto
```bash
eas build:configure
```

### 3. Gerar APK Android para instalação direta
```bash
eas build -p android --profile preview
```

### 4. Build de Desenvolvimento Local (Dev Client)
```bash
npx expo prebuild
npx expo run:android
npx expo start --dev-client
```

---

## Estrutura do Projeto

```
bag_survivor2/
├── .agents/                               # Documentação de agentes, regras e skills
│   ├── docs/                              # Especificações técnicas e manuais
│   │   ├── spec.md                        # Especificação completa do MVP
│   │   └── Itens_para_mochila_...pdf      # Guia de referência de suprimentos
│   ├── rules/                             # Diretrizes de desenvolvimento
│   │   └── react-rules.md                 # Padrões de código React e TypeScript
│   └── skills/                            # Habilidades especializadas para agentes
│       ├── react-native-developer/        # Diretrizes e boas práticas React Native
│       └── refactoring-ui/                # Sistema de design e auditoria de UI
├── src/
│   ├── components/                        # Componentes de interface do usuário
│   │   ├── item-card.tsx                  # Card de exibição do suprimento
│   │   ├── item-form-modal.tsx            # Modal de cadastro/edição com stepper
│   │   └── suggestion-modal.tsx           # Modal do catálogo de sugestões
│   ├── constants/
│   │   ├── categories.ts                  # Categorias de suprimentos
│   │   └── theme.ts                       # Design tokens (cores, espaçamentos, tipografia)
│   ├── db/
│   │   ├── client.ts                      # Instância e conexão com SQLite
│   │   └── migrations.ts                  # Tabelas e seed inicial de itens
│   ├── screens/
│   │   └── home-screen.tsx                # Tela principal do aplicativo
│   ├── services/
│   │   ├── items-service.ts               # Regras de negócio e operações de dados
│   │   ├── notification-service.ts        # Lógica de permissões e envio de alertas
│   │   └── notification-task.ts           # Tarefa periódica em background (09:00)
│   ├── types/
│   │   └── models.ts                      # Interfaces e tipos de domínio
│   └── utils/
│       ├── date.ts                        # Formatação e conversão de datas (BR/ISO)
│       ├── id.ts                          # Geração de identificadores únicos
│       └── item-status.ts                 # Avaliação de prazos de validade
├── App.tsx                                # Ponto de entrada com Providers
└── app.json                               # Configuração do Expo
```

---

## Documentação e Recursos em `.agents/`

Toda a documentação técnica, manuais de referência e regras de desenvolvimento foram organizados na pasta [.agents/](file:///.agents):

- **[spec.md](file:///.agents/docs/spec.md):** Requisitos detalhados de negócio, fluxos de persistência e critérios de aceite.
- **[react-rules.md](file:///.agents/rules/react-rules.md):** Convenções de código, nomenclatura, tipagem e boas práticas.
- **[refactoring-ui/SKILL.md](file:///.agents/skills/refactoring-ui/SKILL.md):** Manual de design aplicado à interface do projeto.
- **[react-native-developer/SKILL.md](file:///.agents/skills/react-native-developer/SKILL.md):** Melhores práticas para ecossistema React Native e Expo.
