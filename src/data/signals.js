// Catálogo dos sinais que as análises locais conseguem encontrar.
//
// Cada sinal tem:
// - pontos: quanto soma na pontuação de suspeita (0 a 100). O tamanho do link NÃO é sinal.
// - gravidade: baixa, media ou alta (o risco crítico exige mais de um sinal de gravidade alta).
// - grupo: endereco (estrutura da URL), conteudo (código da página colado pela pessoa),
//   mensagem ou arquivo.
// - ameacas: possíveis ameaças associadas ao sinal.
// O código do sinal é a única coisa guardada no histórico (lista fechada, sem texto livre).

export const AMEACAS = {
  phishing: 'Phishing: página ou mensagem que se passa por outra empresa',
  roubo_credenciais: 'Roubo de senhas e códigos de acesso',
  fraude_financeira: 'Fraude financeira ou golpe do Pix',
  roubo_identidade: 'Roubo de identidade e de dados pessoais',
  clonagem_conta: 'Invasão ou clonagem de conta',
  malware: 'Instalação de programa malicioso (malware)',
  engenharia_social: 'Engenharia social: falso parente, falso funcionário ou falso suporte',
  extorsao: 'Extorsão ou ameaça',
  coleta_indevida: 'Coleta indevida de dados ou rastreamento',
  destino_oculto: 'Destino real do link escondido',
}

const s = (titulo, explicacao, pontos, gravidade, grupo, ameacas = [], extra = {}) => ({
  titulo, explicacao, pontos, gravidade, grupo, ameacas, ...extra,
})

export const SINAIS = {
  // ---- Links: estrutura do endereço ----
  formato_invalido: s('Endereço em formato inválido', 'O texto não forma um endereço de site válido.', 0, 'baixa', 'endereco'),
  sem_https: s(
    'Sem conexão protegida (HTTP)',
    'O endereço usa http:// em vez de https://. É um indicador de contexto: sozinho, não prova fraude.',
    5, 'baixa', 'endereco', ['coleta_indevida'],
  ),
  ip_no_endereco: s('Número de IP no lugar do nome do site', 'Serviços oficiais usam nomes, não números de IP, no endereço.', 25, 'alta', 'endereco', ['phishing', 'malware']),
  encurtador: s('Link encurtado', 'Encurtadores escondem o destino real. O VIGIA não abre o link para descobrir para onde ele leva.', 15, 'media', 'endereco', ['destino_oculto']),
  imitacao_marca: s('Domínio usa o nome de uma marca conhecida', 'O endereço contém o nome de um banco, órgão ou empresa, mas não pertence ao domínio oficial dela.', 40, 'alta', 'endereco', ['phishing', 'roubo_credenciais']),
  grafia_semelhante: s('Nome de site com erro ou troca de letras', 'O domínio parece o de um serviço conhecido com uma letra trocada ou número no lugar de letra (ex.: "0" por "o").', 35, 'alta', 'endereco', ['phishing', 'roubo_credenciais']),
  caracteres_incomuns: s('Letras de outros alfabetos no domínio', 'Letras parecidas de outros alfabetos podem imitar um endereço conhecido (ataque homográfico).', 30, 'alta', 'endereco', ['phishing']),
  caracteres_codificados: s('Caracteres codificados ou invisíveis', 'Códigos como %2F ou caracteres invisíveis podem disfarçar o endereço real.', 15, 'media', 'endereco', ['destino_oculto']),
  credenciais_no_endereco: s('Endereço com "@" antes do domínio', 'Tudo antes do "@" é ignorado pelo navegador: o site aberto é o que vem depois. Truque comum para enganar.', 25, 'alta', 'endereco', ['phishing', 'destino_oculto']),
  subdominios_excessivos: s('Subdomínios demais', 'Muitas partes antes do domínio (ex.: banco.seguranca.login.site.com) costumam esconder o domínio real.', 10, 'media', 'endereco', ['phishing']),
  hifens_excessivos: s('Muitos hifens no domínio', 'Domínios como "acesso-conta-banco-seguro" são comuns em páginas falsas.', 5, 'baixa', 'endereco', ['phishing']),
  dominio_suspeito: s('Final de domínio muito usado em golpes', 'Terminações como .xyz, .top ou .click aparecem com frequência em páginas falsas.', 10, 'media', 'endereco', ['phishing']),
  palavras_isca: s('Palavras de isca no endereço', 'Termos como "validar", "desbloquear" ou "prêmio" são comuns em phishing.', 8, 'baixa', 'endereco', ['phishing']),
  porta_incomum: s('Porta incomum no endereço', 'Endereços com ":porta" fora do padrão são raros em serviços oficiais.', 8, 'baixa', 'endereco', ['malware']),
  redirecionamento_externo: s('Redirecionamento para outro domínio', 'O endereço carrega outro link dentro dele e pode levar a um site diferente do que aparece.', 20, 'media', 'endereco', ['destino_oculto', 'phishing']),
  redirecionamento_cadeia: s('Redirecionamentos em cadeia', 'Há mais de um redirecionamento encadeado, técnica usada para despistar filtros de segurança.', 15, 'media', 'endereco', ['destino_oculto']),
  dominio_conhecido: s(
    'Domínio oficial de um serviço conhecido',
    'O endereço pertence a um domínio oficial da nossa lista. Ainda assim, confira se foi você quem procurou esse site.',
    0, 'baixa', 'endereco', [], { positivo: true },
  ),

  // ---- Links: conteúdo da página (só quando a pessoa cola o código-fonte) ----
  formulario_senha: s('Página pede senha', 'O código da página tem um campo de senha.', 20, 'media', 'conteudo', ['roubo_credenciais']),
  coleta_dados_sensiveis: s('Página pede CPF, cartão ou dados bancários', 'Há campos para CPF, número do cartão, CVV, agência ou conta.', 25, 'alta', 'conteudo', ['roubo_identidade', 'fraude_financeira']),
  login_falso: s('Indício de página falsa de login', 'A página pede senha e cita uma marca conhecida, mas o endereço não é o oficial dessa marca.', 35, 'alta', 'conteudo', ['phishing', 'roubo_credenciais']),
  formulario_externo: s('Formulário envia dados para outro site', 'O que for digitado é enviado para um domínio diferente do endereço da página.', 20, 'media', 'conteudo', ['roubo_credenciais', 'coleta_indevida']),
  script_suspeito: s('Scripts associados a roubo de informações', 'O código lê teclas digitadas, cookies ou envia dados escondido, ou usa código ofuscado.', 30, 'alta', 'conteudo', ['roubo_credenciais', 'malware']),
  redirecionamento_pagina: s('Página redireciona para outro site', 'O código manda o navegador para outro domínio automaticamente.', 15, 'media', 'conteudo', ['destino_oculto']),
  iframe_oculto: s('Quadro escondido na página', 'Um iframe invisível pode carregar outro site sem a pessoa perceber.', 15, 'media', 'conteudo', ['malware', 'coleta_indevida']),
  download_automatico: s('Página oferece programa para baixar', 'Há link para arquivo executável (.apk, .exe, .bat...), que pode instalar vírus.', 30, 'alta', 'conteudo', ['malware']),
  anuncios_excessivos: s('Anúncios ou janelas em excesso', 'Muitos scripts de anúncio, pop-ups ou janelas automáticas.', 10, 'baixa', 'conteudo', ['coleta_indevida', 'malware']),
  links_suspeitos_pagina: s('Links suspeitos dentro da página', 'A página aponta para outros endereços que também têm sinais de alerta.', 15, 'media', 'conteudo', ['phishing']),

  // ---- Mensagens ----
  urgencia: s('Mensagem com urgência', 'Pressão para agir rapidamente é um sinal de alerta.', 10, 'baixa', 'mensagem', ['engenharia_social']),
  ameaca_bloqueio: s('Ameaça de bloqueio ou cancelamento', 'Avisos de conta bloqueada são usados para assustar e apressar a vítima.', 12, 'media', 'mensagem', ['phishing', 'engenharia_social']),
  pedido_pix: s('Pedido de Pix', 'Pedidos de Pix inesperados devem ser confirmados por outro canal.', 20, 'media', 'mensagem', ['fraude_financeira']),
  transferencia: s('Pedido de pagamento ou transferência', 'Cobranças e transferências inesperadas são o objetivo da maioria dos golpes.', 15, 'media', 'mensagem', ['fraude_financeira']),
  pedido_senha: s('Pedido de senha', 'Nunca compartilhe senhas por links ou mensagens recebidas.', 30, 'alta', 'mensagem', ['roubo_credenciais']),
  pedido_codigo: s('Pedido de código de verificação', 'Códigos recebidos por SMS ou aplicativo servem para entrar na sua conta. Ninguém deve pedi-los.', 30, 'alta', 'mensagem', ['clonagem_conta', 'roubo_credenciais']),
  dados_pessoais: s('Pedido de dados pessoais', 'Pedidos para "confirmar dados" costumam servir para roubar identidade.', 15, 'media', 'mensagem', ['roubo_identidade']),
  falsa_identidade: s('Possível falsa identidade', 'A mensagem diz ser de banco, órgão ou parente com número novo.', 20, 'media', 'mensagem', ['engenharia_social']),
  link_na_mensagem: s('Contém link', 'Evite abrir links recebidos. Acesse o serviço pelo aplicativo ou site oficial.', 5, 'baixa', 'mensagem', ['phishing']),
  link_suspeito: s('Link com sinais suspeitos', 'O endereço dentro da mensagem também apresentou sinais de alerta.', 20, 'alta', 'mensagem', ['phishing']),
  extorsao: s('Possível extorsão', 'Ameaças em troca de pagamento são indício de crime. Não pague nem negocie.', 45, 'alta', 'mensagem', ['extorsao']),
  premio: s('Promessa de prêmio', 'Prêmios inesperados que pedem taxa ou dados são golpe comum.', 12, 'baixa', 'mensagem', ['fraude_financeira', 'phishing']),

  // ---- Arquivos ----
  tipo_divergente: s('Tipo real diferente da extensão', 'O conteúdo do arquivo não corresponde à extensão do nome.', 30, 'media', 'arquivo', ['malware']),
  executavel: s('Arquivo executável', 'Programas (.exe, .apk, .bat...) podem instalar vírus. Não abra.', 50, 'alta', 'arquivo', ['malware']),
  arquivo_grande: s('Arquivo muito grande', 'Acima de 25 MB. Ainda é possível calcular o código SHA-256.', 0, 'baixa', 'arquivo'),
  arquivo_vazio: s('Arquivo vazio', 'O arquivo não tem conteúdo.', 5, 'baixa', 'arquivo'),
}

// Recomendações. "destaque" marca a etapa final de contato com as autoridades.
export const RECOMENDACOES = {
  // Mensagens graves (na ordem em que aparecem)
  nao_responder: { titulo: 'Não responda à mensagem suspeita', explicacao: 'Responder confirma que o número está ativo e abre espaço para nova abordagem.' },
  nao_clicar_baixar: { titulo: 'Não clique em links e não baixe arquivos enviados', explicacao: 'Links e anexos podem levar a páginas falsas ou instalar programas maliciosos.' },
  nao_fornecer: { titulo: 'Não forneça senhas, códigos de autenticação ou informações pessoais', explicacao: 'Banco, órgão público ou empresa séria não pede senha nem código por mensagem.' },
  preservar_evidencias: { titulo: 'Preserve as evidências', explicacao: 'Guarde prints, links, números e as mensagens recebidas, com data e hora, antes de apagar ou bloquear.' },
  contatar_banco_urgente: { titulo: 'Se forneceu informações financeiras, fale com seu banco imediatamente', explicacao: 'Use os canais oficiais do banco para bloquear acessos e, se houve Pix, peça a devolução pelo MED.' },
  confirmar_parente: { titulo: 'Confirme com a pessoa por outro meio', explicacao: 'Ligue para o número antigo ou fale pessoalmente antes de fazer qualquer pagamento.' },
  nao_pagar: { titulo: 'Não pague nem negocie', explicacao: 'Em ameaças e chantagens, pagar costuma gerar novas cobranças.' },
  procurar_policia: {
    titulo: 'Se houver indícios de crime, procure a polícia',
    explicacao: 'Procure uma delegacia ou utilize os canais oficiais de denúncia. Em situações de perigo imediato, ligue para 190.',
    destaque: true,
  },

  // Links
  nao_acessar: { titulo: 'Não acesse o endereço', explicacao: 'Não abra o link e não forneça informações pessoais nessa página.' },
  trocar_senha: { titulo: 'Se já digitou uma senha, troque-a', explicacao: 'Troque a senha pelo aplicativo ou site oficial e ative a verificação em duas etapas.' },
  denunciar_link: { titulo: 'Denuncie a página', explicacao: 'Você pode denunciar páginas de phishing pela Central de denúncias do VIGIA.' },
  confirmar_origem: { titulo: 'Confirme quem enviou', explicacao: 'Se não esperava esse link, pergunte à pessoa ou empresa por outro canal antes de abrir.' },
  verificar_conteudo: { titulo: 'A análise viu só o endereço', explicacao: 'Para avaliar formulários e scripts, cole o código da página no campo opcional da verificação de links.' },

  // Gerais
  nao_clicar: { titulo: 'Não clique no link', explicacao: 'Não clique no link nem responda à mensagem.' },
  proteger_dados: { titulo: 'Proteja seus dados', explicacao: 'Não informe senhas, códigos ou dados bancários.' },
  outro_canal: { titulo: 'Confirme por outro canal', explicacao: 'Confirme a informação pelo aplicativo ou site oficial.' },
  ligar_pessoa: { titulo: 'Ligue para a pessoa', explicacao: 'Fale com o parente ou amigo pelo número antigo ou pessoalmente antes de pagar.' },
  contatar_banco: { titulo: 'Fale com seu banco', explicacao: 'Se já pagou, avise o banco pelos canais oficiais e peça a devolução pelo MED do Pix.' },
  nao_abrir_arquivo: { titulo: 'Não abra o arquivo', explicacao: 'Apague o arquivo e não execute nada recebido de desconhecidos.' },
  guardar_provas: { titulo: 'Guarde as provas', explicacao: 'Faça capturas de tela e anote data e hora antes de apagar qualquer coisa.' },
  seguir_atento: { titulo: 'Continue atento', explicacao: 'Nenhum sinal forte foi encontrado, mas a verificação é limitada. Na dúvida, confirme pelo canal oficial.' },
}

export const GRAVIDADES = {
  baixa: { rotulo: 'Gravidade baixa', cor: 'cinza' },
  media: { rotulo: 'Gravidade média', cor: 'laranja' },
  alta: { rotulo: 'Gravidade alta', cor: 'vermelho' },
}

export const NIVEIS_RISCO = {
  baixo: { rotulo: 'Risco baixo', curto: 'BAIXO', titulo: 'Poucos sinais encontrados' },
  medio: { rotulo: 'Risco médio', curto: 'MÉDIO', titulo: 'Atenção: há sinais de alerta' },
  alto: { rotulo: 'Risco alto', curto: 'ALTO', titulo: 'Há sinais suspeitos' },
  critico: { rotulo: 'Risco crítico', curto: 'CRÍTICO', titulo: 'Possível golpe ou crime digital' },
}

export const ORDEM_RISCO = ['baixo', 'medio', 'alto', 'critico']

// Faixas da pontuação (0 a 100).
export const FAIXAS = { medio: 20, alto: 45, critico: 70 }

/** Soma os pontos dos sinais (máximo 100). */
export function calcularPontuacao(codigos) {
  const total = [...new Set(codigos)].reduce((soma, c) => soma + (SINAIS[c]?.pontos ?? 0), 0)
  return Math.min(100, total)
}

/**
 * Pontua os sinais e devolve o nível de risco.
 * - Cada sinal soma de forma proporcional à sua relevância (pontos).
 * - "Crítico" exige 70 pontos E pelo menos 2 sinais de gravidade alta (evidências suficientes).
 * - "minimo" permite subir o nível quando uma combinação é grave por si só (ex.: extorsão com pedido de pagamento).
 * @returns {{ risco: 'baixo'|'medio'|'alto'|'critico', pontuacao: number, graves: number }}
 */
export function avaliarRisco(codigos, { minimo = 'baixo' } = {}) {
  const unicos = [...new Set(codigos)]
  const pontuacao = calcularPontuacao(unicos)
  const graves = unicos.filter((c) => SINAIS[c]?.gravidade === 'alta').length

  let risco = 'baixo'
  if (pontuacao >= FAIXAS.critico && graves >= 2) risco = 'critico'
  else if (pontuacao >= FAIXAS.alto) risco = 'alto'
  else if (pontuacao >= FAIXAS.medio) risco = 'medio'

  if (ORDEM_RISCO.indexOf(minimo) > ORDEM_RISCO.indexOf(risco)) risco = minimo
  return { risco, pontuacao, graves }
}

/** Compatibilidade: devolve só o nível. forcarAlto garante pelo menos "alto". */
export function classificarRisco(codigos, { forcarAlto = false } = {}) {
  return avaliarRisco(codigos, { minimo: forcarAlto ? 'alto' : 'baixo' }).risco
}

/** Possíveis ameaças associadas aos sinais, sem repetição. */
export function ameacasPara(codigos) {
  const chaves = new Set(codigos.flatMap((c) => SINAIS[c]?.ameacas ?? []))
  return [...chaves].map((chave) => ({ chave, titulo: AMEACAS[chave] }))
}

/** Frases que explicam por que o resultado recebeu esse nível. */
export function motivosDaClassificacao({ risco, sinais, pontuacao }) {
  const alertas = sinais.filter((c) => SINAIS[c] && !SINAIS[c].positivo)
  const graves = alertas.filter((c) => SINAIS[c].gravidade === 'alta')
  const pts = pontuacao ?? calcularPontuacao(sinais)
  const motivos = []

  if (alertas.length === 0) {
    motivos.push('Nenhum indicador de alerta foi encontrado pelas regras do VIGIA.')
  } else {
    motivos.push(
      `${alertas.length} ${alertas.length === 1 ? 'indicador encontrado somou' : 'indicadores encontrados somaram'} ${pts} de 100 pontos de suspeita.`,
    )
  }
  if (graves.length > 0) {
    motivos.push(`${graves.length === 1 ? 'Um indicador é' : `${graves.length} indicadores são`} de gravidade alta: ${graves.map((c) => SINAIS[c].titulo.toLowerCase()).join('; ')}.`)
  }

  const porCombinacaoAlto = risco === 'alto' && pts < FAIXAS.alto
  const porCombinacaoCritico = risco === 'critico' && (pts < FAIXAS.critico || graves.length < 2)
  if (porCombinacaoCritico) {
    motivos.push('Há ameaça combinada com exigência de pagamento: a situação é tratada como possível crime e classificada como risco crítico.')
  } else if (porCombinacaoAlto) {
    motivos.push('A combinação de sinais encontrada é típica de golpe e eleva o risco para alto mesmo com menos pontos.')
  } else {
    motivos.push(
      {
        baixo: `Abaixo de ${FAIXAS.medio} pontos o risco é considerado baixo.`,
        medio: `Entre ${FAIXAS.medio} e ${FAIXAS.alto - 1} pontos o risco é médio.`,
        alto: `A partir de ${FAIXAS.alto} pontos o risco é alto. O nível crítico exige ${FAIXAS.critico} pontos e pelo menos dois indicadores de gravidade alta.`,
        critico: `Risco crítico: ${FAIXAS.critico} pontos ou mais, com pelo menos dois indicadores de gravidade alta.`,
      }[risco],
    )
  }
  if (sinais.length === 1 && sinais[0] === 'sem_https') {
    motivos.push('O uso de HTTP é só um indicador de contexto e, sozinho, não indica fraude.')
  }
  return motivos
}
