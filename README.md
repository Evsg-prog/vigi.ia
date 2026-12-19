# VIGIA — Vigilância, Inteligência e Proteção

Aplicativo web para verificar links e mensagens suspeitas, organizar registros e provas digitais, encontrar possíveis relações entre ocorrências e chegar aos canais oficiais de denúncia.

> **Projeto conceitual do Hackathon Natal Papo de Dev.** Não tem vínculo com polícia, bancos ou órgãos públicos. Todos os registros são **fictícios**. As avaliações de risco são indicativas e não comprovam crime nem autoria.

## Privacidade por desenho

| O que a pessoa faz | O que acontece |
|---|---|
| Cola uma mensagem | CPF, telefone, e-mail, chave Pix e cartão são mascarados, e a análise roda **só no navegador**. O texto não vai a servidor, banco ou IA e é apagado ao terminar. |
| Cola um link | O endereço é lido como texto, **sem ser aberto**. Ele não é enviado nem guardado. |
| Escolhe um arquivo | O SHA-256 é calculado no navegador (Web Crypto). **O arquivo não é enviado.** Só nome mascarado, tipo, tamanho e hash podem ir ao banco. |
| Registra um possível golpe | O registro fica **só na memória da aba** e some ao sair ou recarregar. |
| Termina uma análise | O banco recebe apenas o tipo, o risco e os códigos dos sinais (lista fechada, validada no servidor). |

Não existe cadastro público: o próprio banco recusa qualquer e-mail fora dos 3 perfis de demonstração.

## Tecnologias

- **Frontend:** React 19, Vite 6, JavaScript, Tailwind CSS 4, React Router 7, Lucide React, jsPDF (carregado só ao gerar PDF)
- **Banco e autenticação:** Supabase (PostgreSQL, Supabase Auth, Row Level Security e funções RPC)
- **Hospedagem:** arquivos estáticos na HostGator (Plano P), com `.htaccess` para rotas e cabeçalhos de segurança. Não precisa de Node.js nem de PHP no servidor.
- **Qualidade:** Vitest (19 testes) e ESLint

## Estrutura de pastas

```
vigia/
├── database/
│   ├── 01_schema.sql          # tabelas, RLS, funções e permissões
│   └── 02_seed.sql            # dados fictícios (pode rodar de novo para resetar)
├── scripts/
│   └── criar-perfis-demo.mjs  # cria os 3 perfis no Supabase Auth
├── public/
│   ├── .htaccess              # rotas do React, HTTPS e cabeçalhos de segurança
│   └── favicon.svg
└── src/
    ├── components/            # peças visuais (cartões, botões, risco, modal...)
    ├── contexts/              # sessão do usuário e dados temporários da aba
    ├── data/                  # textos fixos: sinais, categorias, canais oficiais
    ├── hooks/                 # useAuth, useAsync, useAnalysis...
    ├── layouts/               # cabeçalho + navegação inferior/lateral
    ├── lib/                   # cliente Supabase
    ├── pages/                 # uma tela por arquivo
    ├── services/              # conversa com o banco
    └── utils/                 # analisadores locais, máscara, SHA-256, PDF, grafo
```

## Telas (as 13 do protótipo)

| Nº | Rota | Tela |
|---|---|---|
| 01 | `/entrar` | Entrada (3 perfis de demonstração, sem cadastro) |
| 02 | `/` | Início com indicadores calculados do banco |
| 03 | `/analisar` | O que você quer verificar? |
| 04 | `/analisar/link` | Verificar um link (análise local) |
| 05 | `/analisar/mensagem` | Analisar uma mensagem (análise local com máscara) |
| 06 | `/analisar/resultado` | Resultado com risco, motivos e recomendações |
| 07 | `/casos` | Seus registros (busca e filtro por categoria) |
| 08 | `/casos/novo` | Registrar um possível golpe (só na memória) |
| 09 | `/provas` | Arquivos do registro (SHA-256 local e conferência de integridade) |
| 10 | `/relacoes` | Grafo de possíveis relações |
| 11 | `/relatorios` | Relatórios com filtros e PDF |
| 12 | `/protecao` | Proteção e Minha conta |
| 13 | `/denuncias` | Central de denúncias (canais oficiais) |
| — | `/casos/:codigo` | Detalhe do registro, histórico e PDF |
| — | `/auditoria` | Permissões e registro de ações |
| — | `/mais` | Menu "Mais" |

## Perfis de demonstração

| Perfil | E-mail | Pode |
|---|---|---|
| Cidadão | `cidadao@vigia.demo` | analisar e ver só os próprios registros (OC-0021 a OC-0025) |
| Investigador | `investigador@vigia.demo` | ver todos os registros, provas e relações, e alterar a situação |
| Administrador | `admin@vigia.demo` | tudo acima e consultar a auditoria |

A senha dos três é a que vocês definirem em `VITE_DEMO_PASSWORD`. Na tela de entrada, o botão "Usar um perfil de demonstração" preenche e-mail e senha. Como essa senha vai junto com o site, **use uma senha exclusiva da demonstração**, nunca uma senha pessoal. As contas não têm dados reais e o banco limita o que elas podem fazer.

**Controle de acesso (para mostrar na apresentação):** entre como Cidadão, abra o OC-0024 e tente "Atualizar situação". Depois abra a Auditoria. O servidor recusa as duas ações. Em seguida, entre como Administrador: a Auditoria mostra as duas tentativas bloqueadas.

## Como rodar no seu computador

Pré-requisito: Node.js 20 ou mais novo.

```bash
npm install
```

```bash
cp .env.example .env.local
```

Preencha o `.env.local` (próxima seção) e rode:

```bash
npm run dev
```

Para os testes e o lint:

```bash
npm test
```

```bash
npm run lint
```

## Configurar o Supabase

1. Crie um projeto em supabase.com.
2. Em **Authentication > Sign In / Providers**, desative **Allow new users to sign up**. O banco já recusa cadastros, mas assim fica bloqueado em dois lugares.
3. No **SQL Editor**, cole e rode `database/01_schema.sql`.
4. Em **Project Settings > API**, copie a URL, a chave `anon` e a chave `service_role` para o `.env.local`. Defina também `VITE_DEMO_PASSWORD`.
5. Crie os perfis: `npm run perfis-demo`.
6. No **SQL Editor**, rode `database/02_seed.sql`. Rode de novo sempre que quiser zerar a demonstração antes de apresentar.

A chave `service_role` só é usada pelo script, no seu computador. Ela nunca tem prefixo `VITE_` e não vai para o site.

## Publicar na HostGator (Plano P)

1. Gere os arquivos: `npm run build`. A pasta `dist/` é o site pronto.
2. No cPanel, abra o **Gerenciador de Arquivos** e entre em `public_html`.
3. Envie **todo o conteúdo** de `dist/`, incluindo o `.htaccess`. Ative "Mostrar arquivos ocultos" para conferir se ele está lá.
4. Abra o domínio. Ao recarregar uma rota interna (ex.: `/casos`), a página precisa abrir normalmente: isso mostra que o `.htaccess` funcionou.

O `.htaccess` força HTTPS e só permite que o navegador converse com o próprio site e com `*.supabase.co`. Isso reforça que mensagens e arquivos não são enviados a outros lugares.

## Como conferir a privacidade (aba Network)

Abra as ferramentas do navegador (F12) > **Network** e analise uma mensagem. A única chamada é `rpc/record_analysis`, com o tipo, o risco e os códigos dos sinais. O texto não aparece em nenhuma requisição. O mesmo vale para os arquivos: na tela Provas não há upload, só `rpc/add_evidence` com nome, tamanho e hash.

## O que foi verificado

- 19 testes automáticos: máscara de dados, análise de links e mensagens, catálogo de sinais × banco e geração dos 3 PDFs.
- RLS testada pela API com os 3 perfis: o cidadão vê 5 registros e a equipe vê 10; inserção direta nas tabelas é recusada (403); visitante sem login recebe 401; o cadastro público é recusado pelo banco; texto livre no lugar de sinais é recusado.
- No navegador: análise de mensagem e de link, conferindo que o texto e o domínio não saem do aparelho; SHA-256 comparado com o valor de referência; bloqueio e auditoria; grafo; telas em 430 px e 1280 px.

## Limitações

- As análises usam **regras**, não IA: pegam padrões comuns, mas podem deixar passar golpes novos ou marcar mensagens legítimas. O resultado é sempre indicativo.
- A verificação de arquivo confere o tipo pelo conteúdo e calcula o hash. Ela não detecta montagem em imagem nem deepfake.
- Os registros criados na tela 08 não são salvos, por decisão de privacidade. Num sistema real, isso exigiria base legal, criptografia e retenção definidas pela LGPD.
- As relações são calculadas por indicadores iguais (domínio, padrão, abordagem). Elas não provam autoria.
- O VIGIA não envia denúncias: ele orienta e leva aos canais oficiais (links conferidos em 19/12/2026).
- No modo de desenvolvimento, o React (StrictMode) executa alguns efeitos duas vezes, e a auditoria pode mostrar eventos repetidos. Isso não acontece no build publicado.

## Próximos passos

- Classificador com IA rodando no próprio navegador, sem enviar texto.
- Detecção de adulteração em imagens.
- Painel com indicadores públicos agregados do ISP/RJ sobre estelionato.
