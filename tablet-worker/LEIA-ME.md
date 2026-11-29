# EVA — revisão do motor remoto, 29/11/2026

Estado: candidata 0.6.7 do Worker `eva-gemini-teste`, preparada para o tablet 0.9.5. **Não instalada nem publicada.** Não altera o Worker `eva-ia-equigest`, a skill Alexa, Voice Monkey, a Gestão Pátio 57 ou a base de dados.

## Diagnóstico comprovado

- O original enviado identifica-se como 0.6.6. O teste do original reproduz «Eu disse: Bom dia, Eva» a ser interpretado como correção de nome de cavalo após uma clarificação.
- Na consulta de localização por voz o original verifica duas vezes a mesma sessão e consulta três vezes os cavalos; a candidata faz uma verificação e uma consulta dentro do pedido. Uma pergunta seguinte volta a verificar e consultar: não há cache partilhada entre contas ou pedidos.
- A personalidade dizia que as escritas eram tratadas fora da conversa, favorecendo respostas erradas sobre as capacidades. Foi clarificado que a EVA dispõe do fluxo de tarefas, marcações e pellets, com as confirmações existentes.
- O código original devolvia erros genéricos de IA para falhas distintas. Agora distingue formato, chave, permissões, modelo inexistente, quota, timeout, JSON inválido e resposta incompleta. Isto permite diagnosticar a falha real após teste com o Gemini; não prova qual erro ocorreu na instalação anterior.
- O limite de saída da conversa aumentou de 1200 para 2400 tokens, mantendo o modelo atual por omissão. Não foi trocado o modelo nem ligada pesquisa geral na Internet. A documentação da Google prevê respostas vazias/truncadas e informa o motivo em `finishReason`.

## Correções e preservação

- Cumprimentos, incluindo os corrigidos na fala, e mudanças explícitas de assunto libertam a clarificação. A resposta natural continua a ser produzida pelo Gemini, com histórico assinado e memória da conta.
- Mais contexto recente no token, com limite por bytes para não gerar tokens que o próprio servidor rejeite; os papéis de utilizador/assistente são mantidos nos excertos de memória.
- Localização envia metadados do cavalo efetivamente consultado. Nomes e stable names vêm dos dados atuais, sem lista fixa.
- A frase «Dar baixa de um saco de pellets na boxe 2 do Dr. Pedro» reconhece o pátio a partir dos nomes atuais, mesmo sem dizer a palavra Pátio.
- Saúde lê apenas o campo de estado registado na ficha e não inventa diagnósticos, tratamentos, vacinas ou medicação. Ausência de estado é apresentada como ausência, sem inferir que o cavalo está bem.
- Montaria/aparelhagem pode usar a leitura atual; só são anunciados os campos efetivamente devolvidos, sem inventar nomes de cavaleiros.
- Mantêm-se confirmação de tarefas e marcações, funcionário obrigatório na conclusão, confirmação de pellets, cancelamento com zero e proteção após uma tentativa de gravação incerta.
- O modo explícito de testes `EVA_READ_ONLY=true` já não é sobrescrito pela entrada HTTP. Não o ativar no serviço de produção sem planear a restrição temporária de operações.
- O HTML, o avatar e o JavaScript de captura originais do motor enviado estão preservados. As cinco plantas pertencem ao projeto do tablet e não foram alteradas.

## Verificação

**Resultado: 82 testes passaram** (22 do tablet e integração, 39 do núcleo herdado e 21 do motor). Compilação e artefacto ESM validados.

Os testes usam serviços e credenciais fictícios, com todas as chamadas externas interceptadas. Não foram gravadas tarefas, marcações, pellets ou memórias na conta real. O teste de integração usa o tablet compilado, Miniflare, o motor candidato e a interface em JSDOM.

Comandos no projeto Sites:

```sh
npm test
node remote-engine/tests/legacy.mjs
node --test remote-engine/tests/engine.test.mjs
npm run build
node scripts/validate-artifact.mjs
```

A suíte herdada do núcleo foi adaptada apenas nos pontos onde o comportamento mudou intencionalmente: saúde agora consulta o estado registado e a simulação do Gemini devolve o formato JSON já exigido pelo motor recebido. Os testes temporizados do painel esperam agora pela conclusão dos pedidos simulados.

## Validação antes de publicação

1. Guardar o código atual e confirmar que o Worker selecionado é **eva-gemini-teste**.
2. Colocar o conteúdo completo do ficheiro candidato no editor, mantendo todos os nomes e valores das variáveis/segredos atuais. O código é autónomo, não requer módulos externos.
3. Usar a pré-visualização do editor para verificar sintaxe e a ligação ao modelo com as variáveis existentes, antes de carregar em Deploy. Não substituir `eva-ia-equigest` nem criar outra aplicação.
4. Ensaiar por texto Bom dia EVA; Como estás hoje; uma pergunta geral e um seguimento; Pegasus, Gwen, Remy, Quirona; contagem; tarefas; aparelhagem e estado de saúde. Confirmar que a localização falada corresponde à ficha atual.
5. Validar gravações exclusivamente num percurso controlado. Na produção, não confirmar baixas ou conclusões feitas apenas como exemplo de teste.
6. Depois de autorização para instalar o motor e publicar a candidata do tablet, testar no Samsung: voz feminina PT-PT selecionada, microfone escolhido, conversa contínua, interrupção e retomada. Medir voz e texto reais: as durações dos mocks não medem o Gemini, a rede ou o altifalante.

A versão 0.9.5 do tablet já está guardada no Sites, sem publicação. O motor só tem efeito depois de instalado no Worker existente. A mudança deste código não atualiza automaticamente a Cloudflare.

## Documentação consultada

- [Google — GenerateContent, respostas e finishReason](https://aistudio.google.com/api-reference/generate-content)
- [Google — saída estruturada](https://aistudio.google.com/docs/structured-output)

## Cópia original

`original/EVA_Worker_0.6.6_Recebido.txt` mantém os bytes do ficheiro fornecido pelo utilizador. A recuperação consiste em repor o código original no mesmo Worker, mantendo as variáveis existentes. A referência a 0.6.7 é da candidata do motor; 0.9.5 é a versão do tablet, são componentes distintos.
