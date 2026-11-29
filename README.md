# EVA EquiGest

O Worker do tablet Pátio 57 está preparado em `tablet-worker/`. A configuração da raiz aponta exclusivamente para o Worker existente **eva-gemini-teste**.

A pasta `central-v1/` mantém a integração anterior da Alexa. Esta preparação não publica nem substitui esse serviço.

## Estado

Candidata do motor: **0.6.7**, preparada para o tablet **0.9.5**. A ligação GitHub foi confirmada no painel da Cloudflare, com **Disable builds ativado**. O código ainda necessita de validação com Gemini real antes da publicação autorizada.

## Verificar localmente

```sh
npm ci
npm test
npm run dry-run
```

`npm test` executa 60 testes isolados do motor e do núcleo herdado. Não faz chamadas aos serviços reais. A integração completa com o tablet foi validada separadamente no projeto Sites (22 testes), totalizando 82 testes nessa revisão.

## Publicação e pré-visualização

A configuração está descrita em [CLOUDFLARE.md](CLOUDFLARE.md). A revisão está em [tablet-worker/LEIA-ME.md](tablet-worker/LEIA-ME.md).

Os scripts de publicação exigem uma sessão/API token autorizado pela Cloudflare. Nenhum segredo ou token de publicação está guardado neste repositório.
