# VIGIA — Vigilância, Inteligência e Proteção

Aplicativo web para verificar links e mensagens suspeitas, organizar registros e provas digitais, encontrar possíveis relações entre ocorrências e chegar aos canais oficiais de denúncia.

> **Projeto conceitual do Hackathon Natal Papo de Dev.** Não tem vínculo com polícia, bancos ou órgãos públicos. Todos os registros são **fictícios**. As avaliações de risco são indicativas e não comprovam crime nem autoria.

## Modo demonstração (sem banco de dados)

O VIGIA roda **inteiro no navegador**, sem banco de dados, sem servidor e sem autenticação real. A tela inicial oferece três botões, e cada um entra direto com um perfil fictício, sem e-mail, senha ou cadastro:

| Botão | Pode |
|---|---|
| **Entrar como Cidadão** | analisar conteúdos e ver só os próprios registros (OC-0021 a OC-0025). **Não acessa** as relações entre registros. |
| **Entrar como Investigador** | ver todos os registros, provas e **relações entre registros**, e alterar a situação |
| **Entrar como Administrador** | tudo acima e consultar a auditoria |

O botão **Sair e trocar de perfil** volta para essa escolha. Os dados de demonstração (registros, análises, auditoria) são **fictícios** e ficam guardados só nesta aba (memória + `sessionStorage`): sobrevivem a recarregar a página ou trocar de perfil, e somem ao fechar a aba.

## Privacidade por desenho

| O que a pessoa faz | O que acontece |
|---|---|
| Cola uma mensagem | CPF, telefone, e-mail, chave Pix e cartão são mascarados, e a análise roda **só no navegador**. O texto não vai a servidor ou IA e é apagado ao terminar. |
| Cola um link | O endereço é lido como texto, **sem ser aberto nem seguido**. Ele não é enviado nem guardado. |
| Cola o código de uma página (opcional) | O código é lido como **texto**: nenhum script é executado, nada é carregado e o site não é acessado. Dados pessoais são mascarados antes, e o código é apagado ao terminar. |
| Escolhe um arquivo | O SHA-256 é calculado no navegador (Web Crypto). **O arquivo não é enviado nem guardado.** Ficam só nome mascarado, tipo, tamanho e hash. |
| Registra um possível golpe | O registro fica **só na memória da aba** e some ao sair ou recarregar. |
| Termina uma análise | O histórico recebe apenas o tipo, o risco, a pontuação e os códigos dos sinais (lista fechada). |

Não existe cadastro público.

## Tecnologias

- **Frontend:** React 19, Vite 6, JavaScript, Tailwind CSS 4, React Router 7, Lucide React, jsPDF (carregado só ao gerar PDF)
- **Dados:** demonstração local e fictícia (`src/services/demoStore.js`), sem banco de dados e sem serviços externos
- **Hospedagem:** arquivos estáticos na HostGator (Plano P), com `.htaccess` para rotas e cabeçalhos de segurança. Não precisa de Node.js nem de PHP no servidor.
- **Qualidade:** Vitest (52 testes) e ESLint

## Estrutura de pastas

```
vigi.ia/
├── index.html                 # página base do Vite
├── package.json               # dependências e comandos (dev, build, test, lint)
├── vite.config.js             # configuração do Vite e do Tailwind
├── eslint.config.js           # regras de qualidade do código
├── public/
│   ├── .htaccess              # rotas do React, HTTPS e cabeçalhos de segurança
│   └── favicon.svg
└── src/
    ├── components/            # peças visuais (cartões, botões, risco, modal...)
    ├── contexts/              # perfil de demonstração e dados temporários da aba
    ├── data/                  # sinais e pontuação, permissões, categorias, canais oficiais
    ├── hooks/                 # useAuth, useAsync, useAnalysis...
    ├── layouts/               # cabeçalho + navegação inferior/lateral
    ├── pages/                 # uma tela por arquivo
    ├── services/              # dados fictícios da demonstração e regras de acesso
    └── utils/                 # analisadores locais, máscara, SHA-256, PDF, grafo
```

## Telas (as 13 do protótipo)

| Nº | Rota | Tela |
|---|---|---|
| 01 | `/entrar` | Entrada: escolha entre 3 perfis de demonstração, sem senha |
| 02 | `/` | Início com indicadores calculados dos dados fictícios |
| 03 | `/analisar` | O que você quer verificar? |
| 04 | `/analisar/link` | Verificar um link (análise local) |
| 05 | `/analisar/mensagem` | Analisar uma mensagem (análise local com máscara) |
| 06 | `/analisar/resultado` | Resultado com risco, motivos e recomendações |
| 07 | `/casos` | Seus registros (busca e filtro por categoria) |
| 08 | `/casos/novo` | Registrar um possível golpe (só na memória) |
| 09 | `/provas` | Arquivos do registro (SHA-256 local e conferência de integridade) |
| 10 | `/relacoes` | Grafo de possíveis relações (só Investigador e Administrador) |
| 11 | `/relatorios` | Relatórios com filtros e PDF |
| 12 | `/protecao` | Proteção e Minha conta |
| 13 | `/denuncias` | Central de denúncias (canais oficiais) |
| — | `/casos/:codigo` | Detalhe do registro, histórico e PDF |
| — | `/auditoria` | Permissões e registro de ações |
| — | `/mais` | Menu "Mais" |

## Análise de links

A classificação **não usa o tamanho do link**. Cada indicador soma pontos conforme a relevância e a gravidade (0 a 100):

- **Estrutura do endereço:** encurtadores, domínios que usam o nome de uma marca, letras trocadas ou números no lugar de letras (`nubamk`, `bradesc0`), letras de outros alfabetos, `@` antes do domínio, caracteres codificados ou invisíveis, subdomínios em excesso, IP no lugar do nome, porta incomum, finais de domínio muito usados em golpes, palavras de isca e redirecionamentos escritos no próprio endereço (inclusive em cadeia). HTTP conta só como contexto, nunca sozinho.
- **Conteúdo da página (opcional):** se a pessoa colar o código-fonte da página, o VIGIA procura campos de senha, CPF ou cartão, login falso (pede senha e cita uma marca que não é a dona do domínio), formulário que envia para outro site, scripts de captura de teclas, cookies ou código ofuscado, iframes escondidos, redirecionamentos, programas para baixar, anúncios em excesso e links suspeitos.

Faixas: abaixo de 20 é **baixo**, de 20 a 44 é **médio**, a partir de 45 é **alto**, e **crítico** exige 70 pontos **e** pelo menos dois indicadores de gravidade alta. O resultado mostra o nível, a pontuação, cada indicador com sua gravidade, os motivos da classificação, as possíveis ameaças, as recomendações e **o que não foi verificado**.

**Limites honestos:** o VIGIA não abre o link. Sem o código da página, o resultado diz que a análise ficou limitada à estrutura do endereço. A idade do domínio e listas de reputação (ex.: Google Safe Browsing) não são consultadas, porque isso exigiria um servidor guardando uma chave de API, e a demonstração não tem servidor. A tela informa essa limitação em vez de inventar resultado.

## Mensagens graves e contato com a polícia

Mensagens também recebem pontuação. Em risco **alto** ou **crítico**, as recomendações viram etapas numeradas (não responder, não clicar nem baixar, não fornecer senhas e códigos, preservar evidências e, quando houver dinheiro ou dados envolvidos, falar com o banco). A **última etapa**, em destaque, orienta a procurar uma delegacia ou os canais oficiais e, em perigo imediato, ligar 190. Ela não aparece em mensagens de risco baixo ou médio, e o texto fala em "indícios de crime", nunca afirma que houve crime.

## Controle de acesso (para mostrar na apresentação)

1. Entre como **Cidadão**: a aba "Relações entre registros" não aparece. Digite `/relacoes` na barra de endereço: a página mostra "Acesso não autorizado". Abra o OC-0024 e tente "Atualizar situação": a ação é recusada. Abra a Auditoria: também é recusada.
2. Saia e entre como **Investigador**: as relações aparecem e a situação pode ser alterada.
3. Saia e entre como **Administrador**: a Auditoria mostra as tentativas bloqueadas do Cidadão.

As regras ficam em `src/data/permissions.js` (menu e rotas) e em `src/services/demoStore.js` (dados), não só nos botões.

## Como rodar no seu computador

Não precisa de banco de dados, `.env`, conta nem senha. Funciona no Windows, macOS e Linux.

### 1. Instale o Node.js

Baixe a versão **LTS** em https://nodejs.org (precisa ser a 20 ou mais nova). Para conferir, abra um terminal e rode:

```bash
node -v
```

Deve aparecer `v20...` ou um número maior. O `npm` vem junto com o Node.

### 2. Baixe o projeto

Com Git:

```bash
git clone https://github.com/Evsg-prog/vigi.ia.git
```

Sem Git: no GitHub, clique em **Code > Download ZIP** e descompacte.

### 3. Abra a pasta no terminal

```bash
cd vigi.ia
```

No VS Code: **File > Open Folder**, escolha a pasta e abra o terminal em **Terminal > New Terminal**.

### 4. Instale as dependências (só na primeira vez)

```bash
npm install
```

Leva cerca de um minuto e cria a pasta `node_modules`.

### 5. Rode o site

```bash
npm run dev
```

Abra no navegador o endereço que aparecer no terminal, normalmente http://localhost:5173. Escolha um dos três perfis e use o site. Para parar, volte ao terminal e aperte `Ctrl + C`.

### Testes e qualidade do código

```bash
npm test
```

```bash
npm run lint
```

### Ver a versão publicada antes de enviar

```bash
npm run build
```

```bash
npm run preview
```

O `preview` abre o site já pronto (pasta `dist/`) em http://localhost:4173, do jeito que vai ficar na hospedagem.

### Se algo der errado

| Problema | Solução |
|---|---|
| `node` ou `npm` "não é reconhecido" | O Node.js não está instalado ou o terminal foi aberto antes da instalação. Instale e abra um terminal novo. |
| Erro de versão ao rodar `npm install` | O Node é antigo. Instale a versão LTS atual. |
| A porta 5173 está ocupada | O Vite usa a próxima livre (5174, 5175...). Use o endereço que o terminal mostrar. |
| Página em branco ao abrir `dist/index.html` com dois cliques | O site precisa de um servidor. Use `npm run preview` ou publique na hospedagem. |
| `npm install` falha com erro de rede ou permissão | Confira a internet e rode o comando dentro da pasta do projeto, sem `sudo`. |

## Publicar na HostGator (Plano P)

1. Gere os arquivos: `npm run build`. A pasta `dist/` é o site pronto.
2. No cPanel, abra o **Gerenciador de Arquivos** e entre em `public_html`.
3. Envie **todo o conteúdo** de `dist/` (não a pasta em si), incluindo o `.htaccess`. Ative "Mostrar arquivos ocultos" para conferir se ele está lá.
4. Abra o domínio. Ao recarregar uma rota interna (ex.: `/casos`), a página precisa abrir normalmente: isso mostra que o `.htaccess` funcionou.

O site foi feito para ficar na **raiz do domínio** (ex.: `https://seudominio.com.br/`). Para publicar numa subpasta (ex.: `/vigia/`), troque `base: '/'` por `base: '/vigia/'` em `vite.config.js` e ajuste o `RewriteBase` e o caminho final do `.htaccess` para `/vigia/` antes do build.

O `.htaccess` força HTTPS e só permite que o navegador converse com o próprio site. Isso reforça que mensagens, links e arquivos não são enviados a outros lugares.

## Como conferir a privacidade (aba Network)

Abra as ferramentas do navegador (F12) > **Network** e analise uma mensagem, um link ou um arquivo. Nenhuma requisição é feita: tudo acontece no aparelho.

## O que foi verificado

- 52 testes automáticos: máscara de dados, análise de links (legítimo, encurtado, domínio suspeito, imitação de instituição, phishing no conteúdo, redirecionamentos, análise sem conteúdo), pontuação, mensagens de risco baixo, médio, alto e crítico, recomendação de polícia, permissões por perfil, dados fictícios e geração dos 3 PDFs.
- No navegador: entrada sem senha pelos 3 perfis, bloqueio de `/relacoes` para o Cidadão (menu e URL direta), acesso do Investigador ao grafo, auditoria do Administrador, análise de link e de mensagem e botão Sair.

## Limitações

- As análises usam **regras**, não IA: pegam padrões comuns, mas podem deixar passar golpes novos ou marcar mensagens legítimas. O resultado é sempre indicativo.
- A análise de links não consulta idade do domínio nem listas de reputação, e não segue encurtadores (não há servidor na demonstração).
- A verificação de arquivo confere o tipo pelo conteúdo e calcula o hash. Ela não detecta montagem em imagem nem deepfake.
- Os registros criados na tela 08 não são salvos, por decisão de privacidade. Num sistema real, isso exigiria base legal, criptografia e retenção definidas pela LGPD.
- As relações são calculadas por indicadores iguais (domínio, padrão, abordagem). Elas não provam autoria.
- O VIGIA não envia denúncias: ele orienta e leva aos canais oficiais (links conferidos em 19/12/2026).
- Não há banco de dados: os dados de demonstração ficam só na aba do navegador e voltam ao início ao fechá-la.
- No modo de desenvolvimento, o React (StrictMode) executa alguns efeitos duas vezes, e a auditoria pode mostrar eventos repetidos. Isso não acontece no build publicado.

## Próximos passos

- Classificador com IA rodando no próprio navegador, sem enviar texto.
- Detecção de adulteração em imagens.
- Painel com indicadores públicos agregados do ISP/RJ sobre estelionato.
