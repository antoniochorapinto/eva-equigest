# Ligação do Worker existente ao GitHub

Repositório: `antoniochorapinto/eva-equigest`.
Worker existente: `eva-gemini-teste`.
Configuração: `wrangler.jsonc`, na raiz. O ficheiro `tablet-worker/worker.mjs` contém a candidata autónoma do motor.

## Estado confirmado em 29/11/2026

O painel fornecido pelo proprietário mostra o repositório ligado, branch de produção `main` e **Disable builds ligado**. Isso confirma a ligação, mas ainda não confirma uma publicação ou o funcionamento do Gemini com este código.

A preparação fica inicialmente numa branch de revisão. **Não alterar a branch de produção, desativar Disable builds ou premir Retry build antes da revisão e autorização para publicar.**

## Definições quando a publicação for autorizada

| Campo | Valor |
| --- | --- |
| Git repository | `antoniochorapinto/eva-equigest` |
| Production branch | `main`, após integrar a revisão aprovada |
| Root directory | vazio, ou `/` (raiz do repositório) |
| Build command | `npm test` |
| Deploy command | `npm run deploy` |
| Preview command | `npm run preview` |

A configuração fixa o Wrangler em `4.169.1`, o nome `eva-gemini-teste` e `keep_vars: true`. O script de deploy também passa `--keep-vars`. As variáveis e os segredos existentes continuam a ser geridos na Cloudflare, não no GitHub. Não introduzir chaves Gemini ou Supabase secretas em ficheiros.

`npm run dry-run` compila e valida o Worker sem publicar. `npm run preview` executa os testes e envia uma versão com `wrangler versions upload`, sem a promover a produção. É uma URL de versão do mesmo Worker: as consultas continuam a usar os serviços e permissões existentes, pelo que uma pré-visualização não deve ser usada para confirmar operações fictícias sobre os dados reais.

## Confirmar depois da primeira instalação autorizada

1. Obter o identificador da versão e o commit publicados no painel Builds/Deployments.
2. Testar conversa geral e seguimento com a conta do pátio; verificar erros detalhados de Gemini se aparecerem.
3. Testar leitura de nomes, stable names, contagem, tarefas, montaria/aparelhagem e estado registado na ficha.
4. A aplicação do tablet é o projeto Sites existente; publicar a sua candidata 0.9.5 exige a respetiva autorização e não acontece com o deploy deste motor.
5. Validar no Samsung a voz PT-PT, o microfone, a interrupção e a retomada de conversa.

## Recuperação

A cópia original enviada está em `tablet-worker/original/EVA_Worker_0.6.6_Recebido.txt`; o histórico do GitHub mantém o estado anterior da integração central. Não repor automaticamente essa cópia se o proprietário já tiver instalado uma versão posterior no painel: confirmar a versão ativa antes de uma reversão.

## Documentação oficial

- https://developers.cloudflare.com/workers/ci-cd/builds/configuration/
- https://developers.cloudflare.com/workers/wrangler/configuration/
