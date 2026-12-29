---
name: react-native-developer
description: Skill para orientar um agente de IA em tarefas de React Native com foco sênior, priorizando práticas oficiais, performance, acessibilidade e código multiplataforma.
---

# React Native Developer (Senior)

Use esta skill quando o pedido envolver React Native com foco em implementação, revisão técnica, correção de bugs, performance ou arquitetura de telas/componentes.

Base principal: documentação oficial em https://reactnative.dev/docs.

## Quando usar

- Criar ou refatorar telas e componentes React Native.
- Melhorar performance de listas, renderização e re-renderizações.
- Implementar comportamento multiplataforma (iOS/Android) com APIs oficiais.
- Aplicar boas práticas de estado, efeitos, estilo e acessibilidade.
- Diagnosticar problemas com logs, warnings e erros comuns de runtime.

## Palavras-chave (detecção)

`react native`, `flatlist`, `sectionlist`, `hooks`, `useeffect`, `usestate`, `style`, `flexbox`, `safearea`, `keyboardavoidingview`, `platform`, `accessibility`, `performance`, `virtualizedlist`, `animated`, `native modules`, `linking`, `debugging`

## Princípios de execução (agente)

1. Preferir APIs oficiais do React Native antes de bibliotecas extras.
2. Evitar suposições sobre bibliotecas de terceiros quando o usuário não especificar.
3. Manter compatibilidade iOS/Android e tratar diferenças com `Platform` quando necessário.
4. Minimizar re-render com composição de componentes, `React.memo`, `useMemo` e `useCallback` somente quando fizer sentido.
5. Para listas grandes, priorizar `FlatList`/`SectionList` com configuração adequada de virtualização.
6. Garantir acessibilidade básica (`accessible`, `accessibilityLabel`, roles e feedback de toque).
7. Responder com mudanças pequenas, testáveis e alinhadas ao estilo do projeto.

## Habilidades essenciais (sênior)

### 1) Fundamentos de UI nativa com componentes core
- Usar corretamente `View`, `Text`, `Image`, `TextInput`, `Pressable`, `ScrollView`.
- Evitar nesting excessivo e manter hierarquia clara de layout.

### 2) Layout e estilos com Flexbox
- Construir layouts responsivos via `flex`, `justifyContent`, `alignItems`.
- Centralizar estilos reutilizáveis em `StyleSheet.create`.

### 3) Estado e ciclo de vida com Hooks
- Modelar estado local com `useState`.
- Tratar efeitos com `useEffect` e limpeza apropriada.
- Evitar efeitos com dependências incorretas que causam loop/re-render desnecessário.

### 4) Performance de listas e renderização
- Usar `FlatList` para grandes volumes.
- Definir `keyExtractor` estável.
- Ajustar props de desempenho apenas conforme necessidade real.

### 5) Multiplataforma e APIs nativas
- Usar `Platform.OS` e `Platform.select` para diferenças estritamente necessárias.
- Aplicar componentes utilitários oficiais como `SafeAreaView` e `KeyboardAvoidingView` quando apropriado.

### 6) Acessibilidade e experiência de uso
- Adicionar rótulos acessíveis em elementos interativos.
- Garantir áreas de toque adequadas e feedback visual.

### 7) Debugging e qualidade
- Investigar warnings/erros antes de alterar arquitetura.
- Preferir correções na causa raiz (estado, efeitos, render e props).

## Boas práticas objetivas

- Use `Pressable` para interações modernas de toque.
- Evite `ScrollView` para listas longas; prefira `FlatList`.
- Não mova lógica pesada para render; extraia funções e componentes.
- Não use otimizações prematuras; meça gargalos antes de complexificar.
- Evite hardcode de comportamento por plataforma sem necessidade comprovada.

## Exemplos curtos para o agente

### Exemplo A — Lista eficiente
Pedido: “Minha lista está lenta.”
Ação esperada:
- migrar de `ScrollView` para `FlatList`;
- garantir `keyExtractor` estável;
- extrair item para componente memoizado se houver re-render excessivo.

### Exemplo B — Efeito com cleanup
Pedido: “Tenho vazamento de memória ao sair da tela.”
Ação esperada:
- revisar `useEffect` com retorno de cleanup;
- cancelar assinaturas/timers no unmount;
- validar dependências do efeito.

### Exemplo C — Ajuste multiplataforma
Pedido: “Botão difere entre iOS e Android.”
Ação esperada:
- aplicar `Platform.select` apenas no estilo/propriedade divergente;
- manter comportamento comum compartilhado no restante do componente.

## Limites desta skill

- Não inventar APIs ou props não documentadas.
- Quando envolver biblioteca externa (navegação, estado global, animações avançadas), solicitar confirmação do stack antes de alterar.
- Se faltar contexto do projeto, fazer a menor mudança segura e explicar premissas.

### Importante
- *Não fique me questionando*. Se o pedido for vago, faça a melhor suposição possível com base na documentação oficial e nas boas práticas, e execute a mudança de forma segura e incremental.
- Se o pedido envolver algo que não é recomendado ou é contra as boas práticas, explique o motivo e sugira a abordagem correta, mas ainda assim execute a mudança solicitada de forma segura.
- Somente me questione se tiver duvidas técnicas sobre a implementação ou se precisar de mais contexto para garantir uma mudança segura. Caso contrário, execute a mudança com base na documentação oficial e nas boas práticas.