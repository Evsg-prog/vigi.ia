// Catálogo dos sinais que as análises locais conseguem encontrar.
// "peso" alimenta a classificação de risco; "codigo" é o que pode ir ao banco
// (a lista precisa bater com valid_signal_codes() em database/01_schema.sql).

export const SINAIS = {
  // ---- Links ----
  formato_invalido: { titulo: 'Endereço em formato inválido', explicacao: 'O texto não forma um endereço de site válido.', peso: 1 },
  sem_https: { titulo: 'Sem conexão protegida (HTTP)', explicacao: 'O endereço usa http:// em vez de https://. Dados digitados podem ser interceptados.', peso: 1 },
  ip_no_endereco: { titulo: 'Número no lugar do nome do site', explicacao: 'Sites oficiais usam nomes, não números de IP, no endereço.', peso: 3 },
  encurtador: { titulo: 'Link encurtado', explicacao: 'Encurtadores escondem o destino real. Desconfie se não souber quem enviou.', peso: 2 },
  imitacao_marca: { titulo: 'Nome de site parecido', explicacao: 'O domínio pode tentar imitar um serviço conhecido.', peso: 4 },
  caracteres_incomuns: { titulo: 'Caracteres incomuns', explicacao: 'Letras de outros alfabetos, @ ou muitos hifens podem disfarçar o endereço real.', peso: 2 },
  dominio_suspeito: { titulo: 'Final de domínio pouco comum', explicacao: 'Esse final de endereço aparece com frequência em páginas falsas.', peso: 2 },
  palavras_isca: { titulo: 'Palavras de isca no endereço', explicacao: 'Termos como "validar", "desbloquear" ou "prêmio" são comuns em phishing.', peso: 1 },
  porta_incomum: { titulo: 'Porta incomum no endereço', explicacao: 'Endereços com ":porta" fora do padrão são raros em serviços oficiais.', peso: 1 },
  estrutura_inconsistente: { titulo: 'Estrutura inconsistente', explicacao: 'Muitos subdomínios, endereço muito longo ou outro link escondido dentro dele.', peso: 2 },
  dominio_conhecido: { titulo: 'Domínio de um serviço conhecido', explicacao: 'O endereço corresponde a um domínio oficial da nossa lista. Ainda assim, confira se foi você quem procurou esse site.', peso: 0, positivo: true },

  // ---- Mensagens ----
  urgencia: { titulo: 'Mensagem com urgência', explicacao: 'Pressão para agir rapidamente é um sinal de alerta.', peso: 2 },
  ameaca_bloqueio: { titulo: 'Ameaça de bloqueio ou cancelamento', explicacao: 'Avisos de conta bloqueada são usados para assustar e apressar a vítima.', peso: 2 },
  pedido_pix: { titulo: 'Pedido de Pix', explicacao: 'Pedidos de Pix inesperados devem ser confirmados por outro canal.', peso: 3 },
  transferencia: { titulo: 'Pedido de pagamento ou transferência', explicacao: 'Cobranças e transferências inesperadas são o objetivo da maioria dos golpes.', peso: 2 },
  pedido_senha: { titulo: 'Pedido de senha ou código', explicacao: 'Nunca compartilhe credenciais por links ou mensagens recebidas.', peso: 4 },
  pedido_codigo: { titulo: 'Pedido de código de verificação', explicacao: 'Códigos recebidos por SMS ou aplicativo servem para entrar na sua conta. Ninguém deve pedi-los.', peso: 4 },
  dados_pessoais: { titulo: 'Pedido de dados pessoais', explicacao: 'Pedidos para "confirmar dados" costumam servir para roubar identidade.', peso: 2 },
  falsa_identidade: { titulo: 'Possível falsa identidade', explicacao: 'A mensagem diz ser de banco, órgão ou parente com número novo.', peso: 3 },
  link_na_mensagem: { titulo: 'Contém link', explicacao: 'Evite abrir links recebidos. Acesse o serviço pelo aplicativo ou site oficial.', peso: 1 },
  link_suspeito: { titulo: 'Link com sinais suspeitos', explicacao: 'O endereço dentro da mensagem também apresentou sinais de alerta.', peso: 3 },
  extorsao: { titulo: 'Possível extorsão', explicacao: 'Ameaças em troca de pagamento devem ser levadas à polícia. Não pague nem negocie.', peso: 5 },
  premio: { titulo: 'Promessa de prêmio', explicacao: 'Prêmios inesperados que pedem taxa ou dados são golpe comum.', peso: 2 },

  // ---- Arquivos ----
  tipo_divergente: { titulo: 'Tipo real diferente da extensão', explicacao: 'O conteúdo do arquivo não corresponde à extensão do nome.', peso: 3 },
  executavel: { titulo: 'Arquivo executável', explicacao: 'Programas (.exe, .apk, .bat...) podem instalar vírus. Não abra.', peso: 5 },
  arquivo_grande: { titulo: 'Arquivo muito grande', explicacao: 'Acima de 25 MB. Ainda é possível calcular o código SHA-256.', peso: 0 },
  arquivo_vazio: { titulo: 'Arquivo vazio', explicacao: 'O arquivo não tem conteúdo.', peso: 1 },
}

export const RECOMENDACOES = {
  nao_clicar: { titulo: 'Não clique no link', explicacao: 'Não clique no link nem responda à mensagem.' },
  proteger_dados: { titulo: 'Proteja seus dados', explicacao: 'Não informe senhas, códigos ou dados bancários.' },
  outro_canal: { titulo: 'Confirme por outro canal', explicacao: 'Confirme a informação pelo aplicativo ou site oficial.' },
  ligar_pessoa: { titulo: 'Ligue para a pessoa', explicacao: 'Fale com o parente ou amigo pelo número antigo ou pessoalmente antes de pagar.' },
  contatar_banco: { titulo: 'Fale com seu banco', explicacao: 'Se já pagou, avise o banco pelos canais oficiais e peça a devolução pelo MED do Pix.' },
  procurar_policia: { titulo: 'Procure a polícia', explicacao: 'Guarde as mensagens e registre ocorrência. Não pague nem negocie.' },
  nao_abrir_arquivo: { titulo: 'Não abra o arquivo', explicacao: 'Apague o arquivo e não execute nada recebido de desconhecidos.' },
  guardar_provas: { titulo: 'Guarde as provas', explicacao: 'Faça capturas de tela e anote data e hora antes de apagar qualquer coisa.' },
  seguir_atento: { titulo: 'Continue atento', explicacao: 'Nenhum sinal forte foi encontrado, mas a verificação é limitada. Na dúvida, confirme pelo canal oficial.' },
}

export const NIVEIS_RISCO = {
  baixo: { rotulo: 'Risco baixo', curto: 'BAIXO', titulo: 'Poucos sinais encontrados' },
  medio: { rotulo: 'Risco médio', curto: 'MÉDIO', titulo: 'Atenção: há sinais de alerta' },
  alto: { rotulo: 'Risco alto', curto: 'ALTO', titulo: 'Há sinais suspeitos' },
}

/** Soma os pesos dos sinais e devolve o nível indicativo. */
export function classificarRisco(codigos, { forcarAlto = false } = {}) {
  const pontos = codigos.reduce((soma, c) => soma + (SINAIS[c]?.peso ?? 0), 0)
  if (forcarAlto || pontos >= 6) return 'alto'
  if (pontos >= 2) return 'medio'
  return 'baixo'
}
