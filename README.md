# VIGIA — Vigilância, Inteligência e Proteção

**Hackathon de Natal — Papo de Dev RJ · 2026**  
**Tema:** Segurança Pública  
**Participante:** Emanuel Vitor  
**Área de atuação:** Estágio de desenvolvedor  
**Formato da entrega:** aplicação web  
**Pitch:** https://drive.google.com/drive/folders/1rnGDKL6ikejeTunOJbFmq5oeJLOZ2joZ  
**Perfil para divulgação em caso de premiação:** https://www.instagram.com/emanuel.vsg/

> **Projeto conceitual.** Não tem vínculo com polícia, bancos ou órgãos públicos. Todos os registros são **fictícios**. As avaliações de risco são indicativas e não comprovam crime nem autoria.

## Sobre o projeto

O VIGIA é um aplicativo web contra **golpes e fraudes digitais** (estelionato). Na hora do golpe, a pessoa não tem como saber se um link ou uma mensagem é seguro. Depois de cair, não sabe o que guardar nem onde denunciar.

Ele atende dois públicos:
- o **cidadão**, que verifica links, mensagens e arquivos suspeitos e registra o caso com as provas;
- a **equipe de apoio** (investigador e administrador), que organiza os registros, encontra possíveis relações entre ocorrências e consulta a auditoria.

A análise roda **no navegador**, sem enviar o conteúdo a nenhum servidor.

**O que foi entregue:** uma aplicação web que funciona de ponta a ponta, com dados fictícios. Os números do problema, o funcionamento em detalhe e as fontes estão na [documentação complementar](docs/perguntas-projeto.md).

## Acesso à entrega

Aplicação publicada na HostGator: https://emanuelvitordossanto1797018778679.0730117.meusitehostgator.com.br

**Código-fonte:** https://github.com/Evsg-prog/vigi.ia

## Versão entregue

**Identificação da versão:** commit informado no e-mail de submissão (branch `main` de https://github.com/Evsg-prog/vigi.ia)

## Funcionalidades e resultados

- **Três perfis de demonstração** (Cidadão, Investigador e Administrador), com entrada sem senha e permissões diferentes.
- **Verificação de link:** pontuação de 0 a 100 e nível de risco (baixo, médio, alto ou crítico), com os motivos. O link não é aberto.
- **Análise de mensagem:** dados pessoais mascarados e passo a passo de proteção quando o risco é alto.
- **Provas digitais:** código de integridade SHA-256 calculado no navegador, sem enviar o arquivo.
- **Registros e relações:** registro de possível golpe, lista de registros e grafo de relações entre ocorrências (só para a equipe).
- **Relatórios em PDF**, **guias de proteção** e **central de denúncias** com links para os canais oficiais.
- **Controle de acesso e auditoria:** as tentativas bloqueadas ficam registradas.

| Nº | Rota | Tela |
|---|---|---|
| 01 | `/entrar` | Entrada: escolha entre 3 perfis de demonstração |
| 02 | `/` | Início com indicadores |
| 03 | `/analisar` | O que você quer verificar? |
| 04 | `/analisar/link` | Verificar um link |
| 05 | `/analisar/mensagem` | Analisar uma mensagem |
| 06 | `/analisar/resultado` | Resultado com risco, motivos e recomendações |
| 07 | `/casos` | Seus registros |
| 08 | `/casos/novo` | Registrar um possível golpe |
| 09 | `/provas` | Arquivos do registro (SHA-256) |
| 10 | `/relacoes` | Relações entre registros (só Investigador e Administrador) |
| 11 | `/relatorios` | Relatórios com filtros e PDF |
| 12 | `/protecao` | Proteção e Minha conta |
| 13 | `/denuncias` | Central de denúncias |
| — | `/casos/:codigo` | Detalhe do registro |
| — | `/auditoria` | Permissões e registro de ações |
| — | `/mais` | Menu "Mais" |

## Tecnologias utilizadas

- React 19, Vite 6, JavaScript, Tailwind CSS 4, React Router 7 e Lucide React
- jsPDF (relatórios em PDF) e Web Crypto (SHA-256), ambos no navegador
- Vitest (52 testes) e ESLint
- Hospedagem estática na HostGator (Plano P), com `.htaccess`

Não usa banco de dados, servidor próprio, PHP nem serviços externos.

## Como executar e testar

Não precisa de banco de dados, `.env`, conta nem senha. Funciona no Windows, macOS e Linux.

### 1. Instale o Node.js

Baixe a versão **LTS** em https://nodejs.org. Precisa ser a versão 20 ou mais nova. Para conferir, abra um terminal e rode:

```bash
node -v
```

Deve aparecer `v20...` ou um número maior. O `npm` já vem com o Node.

### 2. Baixe o projeto

Com Git:

```bash
git clone https://github.com/Evsg-prog/vigi.ia.git
```

Sem Git: no GitHub, clique em **Code > Download ZIP** e descompacte o arquivo.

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

Abra no navegador o endereço que aparecer no terminal, normalmente http://localhost:5173. Para parar, volte ao terminal e aperte `Ctrl + C`.

### 6. Rode os testes e o lint

```bash
npm test
```

```bash
npm run lint
```

O resultado esperado é `52 passed` nos testes e nenhum erro no lint.

### 7. Veja a versão final antes de publicar

```bash
npm run build
```

```bash
npm run preview
```

O `build` gera o site pronto na pasta `dist/`. O `preview` abre esse site em http://localhost:4173, do jeito que vai ficar na hospedagem.

### 8. Publique na HostGator (Plano P)

1. Rode `npm run build`.
2. No cPanel, abra o **Gerenciador de Arquivos** e entre em `public_html`.
3. Envie **todo o conteúdo** de `dist/` (não a pasta em si), incluindo o arquivo `.htaccess`. Ative "Mostrar arquivos ocultos" para conferir se ele foi enviado.
4. Abra o domínio e recarregue uma rota interna, como `/casos`. Se a página abrir normalmente, o `.htaccess` está funcionando.

O site foi feito para ficar na **raiz do domínio** (ex.: `https://seudominio.com.br/`). Para publicar numa subpasta (ex.: `/vigia/`), faça antes do build:
- em `vite.config.js`, troque `base: '/'` por `base: '/vigia/'`;
- em `public/.htaccess`, troque `RewriteBase /` por `RewriteBase /vigia/` e `/index.html` por `/vigia/index.html`.

### Se algo der errado

| Problema | Solução |
|---|---|
| `node` ou `npm` "não é reconhecido" | O Node.js não está instalado, ou o terminal foi aberto antes da instalação. Instale e abra um terminal novo. |
| Erro de versão ao rodar `npm install` | O Node é antigo. Instale a versão LTS atual. |
| A porta 5173 está ocupada | O Vite usa a próxima porta livre (5174, 5175...). Abra o endereço que o terminal mostrar. |
| Página em branco ao abrir `dist/index.html` com dois cliques | O site precisa de um servidor. Use `npm run preview` ou publique na hospedagem. |
| `npm install` falha por rede ou permissão | Confira a internet e rode o comando dentro da pasta do projeto, sem `sudo`. |
| Rotas internas dão "404" na hospedagem | O `.htaccess` não foi enviado. Ative "Mostrar arquivos ocultos" e envie de novo. |

## Percurso para avaliação

Tudo o que o app mostra é **fictício**: os registros (OC-0016 a OC-0025), as análises e a auditoria. Os domínios usam o sufixo `.example`, reservado para exemplos. Nenhum resultado vem de dados públicos.

1. Abra a aplicação e clique em **Entrar como Cidadão**.
2. Vá em **Analisar > Verificar um link** e cole o endereço abaixo. Resultado esperado: risco **alto**, pontuação 73.

   ```text
   http://nubank-atualizar-cadastro.example/entrar?next=https://goo.gl/abc
   ```

3. Cole agora `https://www.nubank.com.br/`. Resultado esperado: risco **baixo**, pontuação 0.
4. Vá em **Analisar > Analisar uma mensagem** e cole o texto abaixo. Resultado esperado: risco **crítico**, pontuação 100, com o passo a passo de proteção. A última etapa orienta procurar a delegacia.

   ```text
   Olá, aqui é do banco. Detectamos acesso suspeito na sua conta. Para evitar bloqueio, clique agora em http://bradesc0-seguranca.example/login e informe sua senha e o código SMS. Prazo: 2 horas.
   ```

5. **Controle de acesso:**
   - Ainda como Cidadão, digite `/relacoes` na barra de endereço. Deve aparecer "Acesso não autorizado". Depois abra o OC-0024 e tente **Atualizar situação**: a ação é recusada.
   - Clique em **Sair e trocar de perfil** e entre como **Investigador**: o grafo de relações aparece.
   - Saia de novo e entre como **Administrador**: a **Auditoria** mostra as tentativas que foram bloqueadas para o Cidadão.
6. **Privacidade:** abra as ferramentas do navegador (F12), vá na aba **Network** e analise uma mensagem. Nenhuma requisição é feita.

## Configuração e variáveis de ambiente

O projeto **não usa variáveis de ambiente**. Não precisa de arquivo `.env`, chaves de API nem banco de dados.

## Organização do projeto

```text
vigi.ia/
├── README.md                  # apresentação e como executar
├── docs/
│   └── perguntas-projeto.md   # quatro perguntas e bibliografia
├── index.html                 # página base do Vite
├── package.json               # dependências e comandos (dev, build, preview, test, lint)
├── vite.config.js             # configuração do Vite e do Tailwind
├── eslint.config.js           # regras de qualidade do código
├── public/
│   ├── .htaccess              # rotas do React, HTTPS e cabeçalhos de segurança
│   └── favicon.svg
└── src/
    ├── components/            # peças visuais (cartões, botões, risco, modal)
    ├── contexts/              # perfil escolhido e dados temporários da aba
    ├── data/                  # sinais e pontuação, permissões, categorias, canais oficiais
    ├── hooks/                 # useAuth, useAsync, useAnalysis
    ├── layouts/               # cabeçalho e navegação
    ├── pages/                 # uma tela por arquivo
    ├── services/              # dados fictícios e regras de acesso (demoStore.js)
    └── utils/                 # analisadores, máscara, SHA-256, PDF e grafo
```

## Documentação complementar

Consulte o documento de [entendimento do projeto](docs/perguntas-projeto.md), com as respostas às quatro perguntas obrigatórias (motivação, impacto social, funcionamento e pitch), além da bibliografia com as fontes que fundamentam as informações apresentadas.

## Limitações e próximos passos

**Limitações:**
- A análise usa **regras, não IA**. O resultado é indicativo e pode errar.
- O link não é aberto, então não há consulta de idade do domínio nem de listas de reputação.
- Os dados ficam só na aba do navegador: não há banco de dados.
- As relações entre registros indicam semelhança, não provam autoria.
- O VIGIA não envia denúncias: ele orienta e leva até os canais oficiais.

O detalhamento das limitações está na pergunta 3 da [documentação complementar](docs/perguntas-projeto.md).

**Próximos passos:**
- Classificador com IA rodando no próprio navegador.
- Detecção de adulteração em imagens.
- Indicadores públicos agregados do ISP/RJ.
