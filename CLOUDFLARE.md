# Ligação do Worker existente ao GitHub

Repositório: `antoniochorapinto/eva-equigest`.
Worker existente: `eva-gemini-teste`.
Configuração: `wrangler.jsonc`, na raiz. O ficheiro `tablet-worker/worker.mjs` contém a candidata autónoma do motor.

## Estado confirmado em 29/11/2026

Às 14:27 de 29/11, o painel fornecido pelo proprietário mostra o repositório ligado à branch `main`, compilações ativadas, `npm test` como Build command, `npm run preview` como Deploy command e `/` como Root directory. A revisão aprovada foi integrada na `main` no commit `3bed06375283bbb6adc85122df2ba95e14449833`. Esta configuração envia versões para validação e não promove automaticamente uma versão a produção.

**Manter `npm run preview` como Deploy command durante a validação.** A promoção da candidata a produção continua dependente da validação do Gemini real, dos testes no tablet e da autorização do proprietário.

## Definições atuais para validação

| Campo | Valor |
| --- | --- |
| Git repository | `antoniochorapinto/eva-equigest` |
| Production branch | `main` |
| Root directory | vazio, ou `/` (raiz do repositório) |
| Build command | `npm test` |
| Deploy command | `npm run preview` — envio de versão sem promoção |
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
