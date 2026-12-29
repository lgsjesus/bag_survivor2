# Bag Survivor 2 — Especificação Funcional (MVP + Evoluções)

## 1) Visão Geral

Aplicativo mobile em **React Native** para gerenciamento de itens de uma mochila de sobrevivência.

Objetivo principal:
- Permitir ao usuário cadastrar e acompanhar itens essenciais.
- Organizar os itens por categorias.
- Sugerir itens com base em uma lista pré-definida (originada do PDF de referência).
- Notificar diariamente sobre itens próximos ao vencimento para incentivar substituição.

## 2) Objetivos do Produto

- Garantir que o usuário mantenha uma mochila de sobrevivência atualizada.
- Reduzir risco de expiração de produtos críticos.
- Facilitar cadastro com sugestões prontas.
- Entregar experiência simples, rápida e offline-first.

## 3) Escopo Funcional (MVP)

### 3.1 Categorias
O sistema deve trabalhar inicialmente com duas categorias fixas:
- **Alimentos**
- **Item de Sobrevivência**

### 3.2 Tela Inicial
Comportamentos esperados:
- Duas abas: **Início** (painel) e **Mochila** (lista).
- No Início, exibir o percentual de preparo, o resumo (total de itens, vencendo em breve, vencidos) e os itens que precisam de atenção.
- Percentual de preparo: cada uma das cinco categorias vale 20%, multiplicados pela parte dos itens dela que não venceu. Itens vencidos e categorias vazias não somam nada. Arredondar para baixo.
- Se não houver itens cadastrados, mostrar estado vazio com CTA:
	- "Você ainda não cadastrou itens. Cadastre agora para montar sua mochila."
- Botão primário: **Adicionar Item**.
- Na Mochila, exibir a lista dos itens com busca por nome e filtros por categoria e por atenção (vencidos ou vencendo).

### 3.3 Cadastro de Item
Campos obrigatórios:
- Nome do item
- Categoria (`Vestuário`, `Suprimentos`, `Primeiros socorros e higiene`, `Equipamentos`, `Outros`)
- Quantidade (inteiro positivo)
- Data de cadastro (preenchimento automático no momento do salvamento)
- Data de validade (obrigatório para itens consumíveis; opcional para itens sem validade)

Regras de cadastro:
- `quantidade > 0`
- `nome` não pode ser vazio
- `data_validade` não pode ser anterior à data atual quando informada
- Salvar `created_at` automaticamente


### 3.4 Sugestão de Itens
Na tela de cadastro existe a opção **Sugerir Itens**.

Comportamento atualizado:
- Ler itens de uma base local de sugestões (ex.: tabela `suggested_items`).
- Permitir busca e seleção rápida de sugestão.
- **Filtros disponíveis:** por categoria e busca por nome.
- Ao selecionar sugestão, preencher automaticamente nome e categoria.
- Usuário ajusta quantidade e validade antes de salvar.

Fonte das sugestões:
- Lista extraída e normalizada do PDF de referência.
- Sugestões podem vir versionadas com o app (seed inicial).

### 3.5 Alertas Locais Diários
O app deve criar rotina de alerta local diário para itens próximos ao vencimento.

Regras mínimas:
- Verificação diária (ex.: 09:00 local).
- Considerar **próximo ao vencimento** quando faltar até **7 dias** (contados em dias de calendário). O mesmo prazo vale para o resumo, o filtro da tela inicial e o badge do card.
- Notificar também itens **já vencidos**.
- Agendar no sistema um aviso às 09:00 do dia em que o item entra no prazo de 7 dias e outro no dia seguinte à validade, para que cheguem com o app fechado.
- Refazer a agenda ao abrir o app e ao salvar, editar ou excluir itens.
- Não repetir, na verificação em segundo plano, o aviso já agendado para o dia.
- Mensagem sugerida:
	- "Alguns itens da sua mochila estão próximos do vencimento. Verifique e substitua se necessário."

Boas práticas de notificação:
- Solicitar permissão de notificação ao salvar um item com validade.
- Se permissão negada, exibir orientação para ativar nas configurações do sistema.

## 4) Regras de Negócio

- Itens sem validade explícita devem ser marcados como `sem_validade = true`.
- Itens com validade devem ser monitorados nos alertas.
- Ações de editar e remover item devem estar disponíveis.
- Histórico mínimo por item:
	- data de cadastro
	- última atualização

## 5) Modelo de Dados (Proposta)

## 5.1 Tabela `items`
- `id` (uuid)
- `name` (string)
- `category` (enum: `food`, `survival`)
- `quantity` (integer)
- `has_expiration` (boolean)
- `expiration_date` (date, nullable)
- `created_at` (datetime)
- `updated_at` (datetime)

## 5.2 Tabela `suggested_items`
- `id` (uuid)
- `name` (string)
- `category` (enum: `food`, `survival`)
- `source` (string, ex.: `pdf_v1`)
- `is_active` (boolean)

## 5.3 Tabela opcional `notification_log` (futuro)
- `id` (uuid)
- `run_at` (datetime)
- `items_near_expiration_count` (integer)
- `items_expired_count` (integer)

## 6) Fluxos Principais

### Fluxo A — Primeiro uso sem itens
1. Usuário abre app.
2. Tela inicial detecta base vazia.
3. Exibe CTA para cadastrar primeiro item.
4. Usuário segue para cadastro.

### Fluxo B — Cadastro manual
1. Usuário preenche nome, categoria, quantidade e validade (quando aplicável).
2. App valida campos.
3. App salva item com data de cadastro automática.
4. Usuário retorna para lista atualizada.

### Fluxo C — Cadastro por sugestão
1. Usuário toca em "Sugerir Itens".
2. App exibe lista de sugestões.
3. Usuário seleciona item sugerido.
4. App pré-preenche dados básicos.
5. Usuário confirma quantidade/validade e salva.


### Fluxo D — Alertas de vencimento
1. Rotina diária executa verificação.
2. App identifica itens vencidos e próximos ao vencimento.
3. Dispara notificação local.
4. **Na tela inicial, itens vencidos e próximos ao vencimento são destacados com aviso visual e filtro rápido.**
5. Usuário abre app e revisa itens sinalizados.

## 7) Critérios de Aceitação (MVP)

- [ ] Quando a base estiver vazia, a tela inicial exibe mensagem de incentivo + botão de cadastro.
- [ ] Usuário consegue cadastrar item com categoria, quantidade e data de cadastro automática.
- [ ] Usuário consegue cadastrar a partir de item sugerido.
- [ ] Sugestões são carregadas de base local (`suggested_items`).
- [ ] App agenda e executa verificação diária de validade.
- [ ] App notifica quando houver itens vencidos ou próximos ao vencimento.
- [ ] Usuário consegue editar e excluir item existente.
- [ ] Se o item ja tiver cadastrado, o app deve permitir atualizar a quantidade e/ou data de validade (sem criar duplicata).


## 8) Requisitos Não Funcionais

- Plataforma: Android e iOS (React Native).
- Persistência local: SQLite/Realm (preferência por SQLite no MVP).
- Funcionamento offline obrigatório para CRUD de itens e sugestões.
- Performance: listagem inicial em até 1s com até 1.000 itens locais.
- Privacidade: dados armazenados localmente no dispositivo no MVP.
- **Build local via EAS Build documentado no README.**

## 9) Sugestões Técnicas de Implementação

- Estado global simples com Zustand ou Redux Toolkit.
- Banco local com Drizzle + SQLite ou `react-native-sqlite-storage`.
- Notificações locais:
	- `expo-notifications` (se projeto Expo)
	- `@react-native-community/push-notification-ios` + libs equivalentes (bare workflow)
- Manipulação de datas com `dayjs`.
- Seeds de sugestões carregadas no primeiro launch.

## 10) Sugestões de UX/UI (interessantes)

- Badge visual por status do item:
	- Em dia
	- Próximo do vencimento
	- Vencido
- Filtro rápido na lista inicial: "Todos", "Vencendo", "Vencidos".
- Atalho "Duplicar item" para reposição rápida.
- Confirmação clara após cadastro: "Item adicionado com sucesso".

## 11) Evoluções Futuras (Pós-MVP)

- Scanner de código de barras para preencher nome automaticamente.
- Importação/exportação de backup (JSON).
- Sincronização em nuvem e múltiplos dispositivos.
- Lista de kits prontos (72h, família com crianças, trilha, etc.).
- Checklist de revisão mensal da mochila.
- Recomendação inteligente de quantidade por número de pessoas.

## 12) Riscos e Mitigações

- Permissão de notificação negada → exibir orientação in-app para ativação manual.
- Datas inválidas por fuso/locale → armazenar `created_at`/`updated_at` em UTC e a validade como data de calendário (`YYYY-MM-DD`), sempre interpretada no fuso local.
- Qualidade das sugestões extraídas do PDF → revisar e curar seed antes de release.

## 13) Definição de Pronto (Definition of Done)

- Funcionalidades MVP implementadas e testadas manualmente em Android e iOS.
- Fluxo sem itens cadastrados validado.
- Cadastro manual e por sugestão funcionando.
- Alertas diários disparando conforme regra de vencimento.
- Documento de especificação atualizado e versionado.
