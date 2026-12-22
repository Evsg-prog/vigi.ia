# Entendimento do projeto — VIGIA

[← Apresentação do projeto](../README.md)

## 1. O que motivou você a fazer esse projeto?

O problema que escolhi foi o **estelionato digital**: golpes e fraudes aplicados por meio eletrônico, como link falso e phishing, falso parente pedindo Pix, boleto adulterado, conta de mensagens invadida, uso indevido de identidade e extorsão por mensagem. Todos começam com um contato digital suspeito (um link, uma mensagem, um arquivo), e a vítima, na hora, não tem como saber se aquilo é seguro.

Esse problema merece atenção pelos números do Anuário Brasileiro de Segurança Pública 2026, do Fórum Brasileiro de Segurança Pública (FBSP) (conforme a referência B1), divulgado em 23/07/2026. Esses números descrevem o problema no país e não são resultados do VIGIA, cujos dados são fictícios:

- Foram registrados **2.261.055 casos de estelionato em 2025**, alta de 3,1% sobre 2024 (conforme a referência B3).
- Os registros cresceram **429,8% desde 2018**, o que faz do estelionato o principal crime contra o patrimônio no país (conforme as referências B2 e B4).
- O Anuário relaciona esse avanço à digitalização dos serviços financeiros, ao uso disseminado do Pix e à atuação de organizações criminosas cada vez mais estruturadas (conforme a referência B2).
- Uma pesquisa do FBSP indica que **15,8% da população com mais de 16 anos** sofreu golpes ou perdeu dinheiro em 2025, cerca de 26,3 milhões de pessoas (conforme a referência B4).
- Só o estelionato por meio eletrônico subiu 17% em 2024 (de 223 mil para 281 mil casos, segundo o Anuário 2025). O número pode estar subestimado, porque alguns estados não separam esse tipo de crime (conforme a referência B5).

Além do volume, há um problema de **prevenção e prova**: a vítima costuma perceber o golpe só depois de cair e não sabe o que guardar nem para onde ir. O VIGIA atua nos dois momentos: antes (verificar se algo é suspeito) e depois (organizar as provas e chegar ao canal oficial de denúncia).

Referências completas na seção **Bibliografia**.

## 2. Qual o impacto social do seu projeto?

**Quem é afetado:** qualquer pessoa que recebe mensagens, links ou ligações suspeitas. O projeto foi pensado também para quem tem menos familiaridade digital (como idosos) e para quem usa Pix no dia a dia. Essa é uma premissa do projeto, não um dado de pesquisa.

**Quem usa a solução, por papel:**

| Papel | Necessidade | O que acessa |
|---|---|---|
| Cidadão | Saber se um link ou mensagem é golpe antes de agir e, depois, registrar e saber onde denunciar | Os próprios registros |
| Investigador | Ver vários registros juntos e achar padrões | Todos os registros, provas e relações entre ocorrências; altera a situação |
| Administrador | Garantir a governança | Tudo isso e a auditoria, inclusive tentativas bloqueadas |

**O que muda na vida dessas pessoas (já entregue na demonstração):**

- O cidadão recebe uma resposta clara na hora, com nível de risco, motivos e recomendações. Em risco alto, recebe um passo a passo (não responder, não clicar, não passar códigos, guardar provas e procurar a delegacia; em perigo imediato, 190).
- A análise roda **no navegador**: a pessoa não precisa entregar a mensagem, o link ou o arquivo a ninguém para se proteger.
- O registro sai organizado e com prova íntegra (SHA-256), em PDF, o que economiza tempo na delegacia.
- A equipe enxerga casos parecidos (mesmo domínio, padrão de mensagem ou abordagem), e casos isolados podem aparecer como uma mesma campanha.

**Como o projeto pode crescer (ideias para o futuro):**

- Mais pessoas: é um site estático e leve, fácil de hospedar e de usar no celular.
- Outras instituições: delegacias, prefeituras, bancos ou ONGs de educação digital. A separação de perfis já prepara esse uso.
- Mais canais oficiais (hoje são os do Rio de Janeiro, entre outros nacionais, conforme a referência B6) e indicadores públicos agregados do ISP/RJ.
- Um classificador com IA rodando no próprio navegador, mantendo a privacidade.

**Como verificar se o impacto está acontecendo:**

- Número de análises e proporção de risco alto e crítico (o painel inicial já calcula).
- Quantos registros viram relatório em PDF e quantas pessoas abrem os canais oficiais (a auditoria já registra essa ação).
- Quantas relações entre registros foram identificadas.
- Em uma versão real (ideia futura): pesquisa com usuários (a pessoa evitou o golpe? soube onde denunciar?) e retorno de instituições parceiras. Como o app não guarda o conteúdo analisado, as métricas usariam só dados agregados e anônimos.

## 3. Como o seu projeto funciona?

**Percurso principal:** entrar com um perfil de demonstração → ver o painel inicial → analisar um link, mensagem ou arquivo → ler o resultado (nível de risco, pontuação, motivos, recomendações e **o que não foi verificado**) → registrar o caso e anexar provas → (equipe) ver relações entre registros → gerar relatório em PDF → seguir para a central de denúncias com os canais oficiais (conforme a referência B6).

**Tecnologias e por quê:**

- **React, Vite, Tailwind e React Router (referência B8):** interface rápida e responsiva, entregue como arquivos estáticos.
- **Análise por regras em JavaScript:** transparente e explicável (cada sinal tem peso e gravidade) e funciona sem enviar dado nenhum para fora.
- **Web Crypto (SHA-256):** integridade das provas sem upload.
- **jsPDF (referência B8):** relatórios sem servidor.
- **Controle de acesso** em `src/data/permissions.js` (menu e rotas) e `src/services/demoStore.js` (dados), não só nos botões.
- **Vitest e ESLint (referência B8):** qualidade do código.

**De onde vêm os dados:** são **fictícios**. São 10 ocorrências de exemplo (OC-0016 a OC-0025), com análises, provas e auditoria, escritas à mão em `src/services/demoStore.js`. Os domínios usam o sufixo reservado `.example` (RFC 2606), que não existe na internet (conforme a referência B7). Os dados ficam só na aba do navegador e somem ao fechá-la.

**Como a análise de links decide o risco:**

- O tamanho do link **não conta**. Cada indicador soma pontos conforme a gravidade, numa escala de 0 a 100.
- **Estrutura do endereço:** encurtadores, nome de marca em domínio de terceiros, letras trocadas ou números no lugar de letras (`nubamk`, `bradesc0`), letras de outros alfabetos, `@` antes do domínio, caracteres codificados ou invisíveis, subdomínios em excesso, IP no lugar do nome, porta incomum, finais de domínio muito usados em golpes, palavras de isca e redirecionamentos escritos no próprio endereço. Usar HTTP conta só como contexto, nunca sozinho.
- **Conteúdo da página (opcional):** se a pessoa colar o código-fonte, o VIGIA lê esse código como texto e procura campos de senha, CPF ou cartão, login falso, formulário que envia para outro site, captura de teclas, código ofuscado, iframes escondidos, redirecionamentos e programas para baixar. Nenhum script é executado.
- **Faixas:** abaixo de 20 é baixo, de 20 a 44 é médio e a partir de 45 é alto. Crítico exige 70 pontos **e** pelo menos dois indicadores graves.
- O resultado mostra o nível, a pontuação, cada indicador, as recomendações e **o que não foi verificado**.

**Mensagens graves:** em risco alto ou crítico, as recomendações viram etapas numeradas: não responder, não clicar, não passar senhas e códigos, guardar as provas e falar com o banco quando houver dinheiro envolvido. A última etapa orienta procurar uma delegacia ou os canais oficiais e, em perigo imediato, ligar 190. O texto fala em "indícios de crime" e nunca afirma que houve crime.

**Privacidade por desenho:**

| O que a pessoa faz | O que acontece |
|---|---|
| Cola uma mensagem | CPF, telefone, e-mail, chave Pix e cartão são mascarados, e a análise roda só no navegador. O texto não vai a servidor nem a IA. |
| Cola um link | O endereço é lido como texto, sem ser aberto. Ele não é enviado nem guardado. |
| Escolhe um arquivo | O SHA-256 é calculado no navegador (Web Crypto). O arquivo não é enviado. Ficam só o nome mascarado, o tipo, o tamanho e o código. |
| Registra um possível golpe | O registro fica só na memória da aba e some ao fechar ou recarregar. |
| Termina uma análise | O histórico guarda só o tipo, o risco, a pontuação e os códigos dos sinais. |

**Como foi verificado:** 52 testes automáticos cobrem a máscara de dados, a análise de links e de mensagens, a pontuação, as permissões por perfil, os dados fictícios e os PDFs. No navegador, foram conferidos a entrada pelos três perfis, o bloqueio de `/relacoes` para o Cidadão, o grafo do Investigador, a auditoria do Administrador e as análises.

**O que já funciona (entregue):** os três perfis e o controle de acesso, a análise de link e de mensagem, o SHA-256 de arquivos, o grafo de relações, os PDFs, a auditoria e a central de denúncias.

**Limitações atuais:**

- As análises usam regras, não IA, então podem deixar passar golpes novos ou marcar mensagens legítimas. O resultado é sempre indicativo.
- Não há consulta de idade de domínio nem de listas de reputação, e os encurtadores não são seguidos.
- Não detecta montagem em imagem nem deepfake.
- Os registros criados não são salvos, por decisão de privacidade. Um sistema real exigiria base legal, criptografia e retenção definidas pela LGPD.
- As relações indicam semelhança, não provam autoria.
- O VIGIA não envia denúncias: ele orienta e leva aos canais oficiais.
- Não cobre outros crimes digitais, como os que envolvem conteúdo ofensivo ou ataques a sistemas.
- Os dados de demonstração ficam só na aba do navegador e voltam ao início quando ela é fechada.
- No modo de desenvolvimento (`npm run dev`), a auditoria pode mostrar eventos repetidos por causa do React. Isso não acontece no site publicado.

## 4. Faça o pitch do seu projeto

**Vídeo do pitch (até 1min30):** https://drive.google.com/drive/folders/1rnGDKL6ikejeTunOJbFmq5oeJLOZ2joZ

Texto do pitch:

Oi, eu sou o Emanuel Vitor e esse é o **VIGIA**.

Em 2025, o Brasil registrou mais de 2,2 milhões de casos de estelionato, cerca de 430% a mais do que em 2018, segundo o Anuário Brasileiro de Segurança Pública (referências B1, B2 e B3). O problema é que, na hora, ninguém sabe se aquele link ou aquela mensagem é golpe. E, depois de cair, a pessoa não sabe o que guardar nem onde denunciar.

O VIGIA atua nos dois momentos. **Antes do golpe:** você cola um link, uma mensagem ou um arquivo, e ele mostra o nível de risco, os motivos e o que fazer. Tudo roda no seu navegador: o link nem é aberto, e seus dados pessoais são mascarados. **Depois do golpe:** você registra o caso, guarda a prova com um código de integridade, gera um PDF e é levado aos canais oficiais de denúncia.

O projeto é para o cidadão que quer se proteger e para equipes de apoio que precisam organizar esses casos. O perfil de investigador enxerga ligações entre ocorrências parecidas, como o mesmo site falso aparecendo em vários registros.

Essa entrega é uma demonstração com dados fictícios, mas já funciona de ponta a ponta. Com apoio, pode virar uma ferramenta real, com IA no próprio navegador e parcerias com instituições. Porque proteger alguém começa antes do golpe.

## Bibliografia

### B1 — Anuário Brasileiro de Segurança Pública 2026 (20ª edição, dados de 2025)

- **Autor ou instituição:** Fórum Brasileiro de Segurança Pública (FBSP)
- **Publicação:** 23/07/2026
- **Link ou identificação da fonte:** https://forumseguranca.org.br/anuario-brasileiro-de-seguranca-publica-2025 e https://publicacoes.forumseguranca.org.br/items/bb542342-3cf8-47a5-a51d-a0eb911914b9
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** identificação da publicação como a fonte original dos dados de 2025 sobre estelionato, com base em informações das secretarias estaduais de segurança e das polícias. Consultei a página oficial da edição, mas não o relatório completo. Os números citados vêm das reportagens B2 a B5.
- **Onde foi utilizada:** Perguntas 1 e 4 (fonte primária dos dados sobre o problema).

### B2 — Golpes sobem 430% desde 2018 e lideram crimes contra o patrimônio

- **Autor ou instituição:** Metrópoles
- **Publicação:** 23/07/2026
- **Link ou identificação da fonte:** https://www.metropoles.com/brasil/golpes-sobem-430-desde-2018-anuario-seguranca-publica
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** crescimento de 429,8% dos registros de estelionato entre 2018 e 2025, estelionato como principal crime contra o patrimônio, e a relação feita pelo Anuário com a digitalização financeira, o Pix e o crime organizado.
- **Onde foi utilizada:** Perguntas 1 e 4.

### B3 — Estelionatos sobem 3,1%, e Brasil registra 258 golpes por hora em 2025

- **Autor ou instituição:** Jovem Pan
- **Publicação:** 23/07/2026 (data da divulgação do Anuário, conforme o texto da matéria)
- **Link ou identificação da fonte:** https://jovempan.com.br/?p=263399
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** total de 2.261.055 casos de estelionato registrados em 2025, alta de 3,1% sobre 2024.
- **Onde foi utilizada:** Perguntas 1 e 4.

### B4 — Em 2025, roubos diminuíram no Brasil, mas golpes dispararam

- **Autor ou instituição:** Revista Oeste
- **Publicação:** 2026 (data exata não identificada na consulta)
- **Link ou identificação da fonte:** https://revistaoeste.com/brasil/em-2025-roubos-diminuiram-no-brasil-mas-golpes-dispararam/
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** crescimento de 429,8% desde 2018 e levantamento do FBSP segundo o qual 15,8% da população com mais de 16 anos sofreu golpes ou perdeu dinheiro em 2025 (cerca de 26,3 milhões de pessoas).
- **Onde foi utilizada:** Pergunta 1.

### B5 — Aumentam casos de estelionato digital

- **Autor ou instituição:** Rádio Senado
- **Publicação:** 12/08/2025
- **Link ou identificação da fonte:** https://www12.senado.leg.br/radio/1/noticia/2025/08/12/aumentam-casos-de-estelionato-digital
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** alta de 17% no estelionato por meio eletrônico em 2024 (de 223 mil para 281 mil casos, segundo o Anuário 2025) e a ressalva de que o número pode estar subestimado, porque alguns estados não separam esse tipo de crime.
- **Onde foi utilizada:** Pergunta 1.

### B6 — Canais oficiais de denúncia e orientação

- **Autor ou instituição:** Polícia Civil do Estado do Rio de Janeiro (Delegacia Online); Disque Denúncia (RJ); SaferNet Brasil; Banco Central do Brasil (Pix e registro de reclamação); Google (Safe Browsing); WhatsApp; Instagram; Consumidor.gov.br; ANPD; CERT.br (Cartilha de Segurança para Internet)
- **Publicação:** não se aplica (páginas institucionais)
- **Link ou identificação da fonte:** endereços listados em `src/data/catalog.js`, por exemplo https://delegaciaonline.pcivil.rj.gov.br/ e https://cartilha.cert.br/
- **Data de acesso:** 19/12/2026 (data da conferência dos links registrada no projeto)
- **Informação utilizada:** endereços dos canais para onde o VIGIA encaminha a pessoa. O conteúdo dessas páginas não é reproduzido no projeto.
- **Onde foi utilizada:** Pergunta 3 (central de denúncias e guias de proteção) e Pergunta 2 (canais oficiais).

### B7 — RFC 2606: Reserved Top Level DNS Names (BCP 32)

- **Autor ou instituição:** D. Eastlake 3rd e A. Panitz, Internet Engineering Task Force (IETF)
- **Publicação:** junho de 1999
- **Link ou identificação da fonte:** https://www.rfc-editor.org/rfc/rfc2606
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** o sufixo `.example` é reservado para exemplos e documentação, então não corresponde a sites reais.
- **Onde foi utilizada:** Pergunta 3 (domínios dos dados fictícios, como `central-valida-pix.example`).

### B8 — Bibliotecas de código aberto do projeto

- **Autor ou instituição:** comunidades e mantenedores de React, Vite, Tailwind CSS, React Router, Lucide, jsPDF, Vitest e ESLint
- **Publicação:** versões indicadas no `package.json` (por exemplo React ^19.3.1, Vite ^6.4.6, Tailwind ^4.3.5, React Router ^7.18.8, jsPDF ^3.0.4, Vitest ^3.2.7)
- **Link ou identificação da fonte:** arquivo `package.json` do projeto
- **Data de acesso:** não se aplica (versões extraídas do `package.json`)
- **Informação utilizada:** as bibliotecas usadas para construir a interface, gerar os PDFs e rodar os testes.
- **Onde foi utilizada:** Pergunta 3 (tecnologias).

**Observação:** os números das referências B1 a B5 descrevem o problema no Brasil. Eles não são resultados do VIGIA, cujos dados de demonstração são fictícios.
