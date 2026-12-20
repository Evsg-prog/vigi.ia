// Textos e listas fixas do VIGIA. Links conferidos em 19/12/2026.

export const CATEGORIAS = {
  fraude_financeira: 'Fraude financeira',
  pix: 'Pix',
  link_falso: 'Link falso',
  phishing: 'Phishing',
  conta_invadida: 'Conta invadida',
  falsa_identidade: 'Falsa identidade',
  extorsao: 'Extorsão',
  outros: 'Outros',
}

export const SITUACOES = {
  registrada: { rotulo: 'Registrada', cor: 'blue' },
  em_analise: { rotulo: 'Em análise', cor: 'orange' },
  relatorio_gerado: { rotulo: 'Relatório gerado', cor: 'green' },
  encerrada: { rotulo: 'Encerrada', cor: 'gray' },
}

export const PAPEIS = {
  cidadao: 'Cidadão',
  investigador: 'Investigador',
  admin: 'Administrador',
}

export const PERFIS_DEMO = [
  {
    papel: 'cidadao',
    botao: 'Entrar como Cidadão',
    descricao: 'Analisa conteúdos e consulta os próprios registros.',
    itens: ['Acesso às funcionalidades para cidadãos.', 'Não acessa as relações entre registros.'],
  },
  {
    papel: 'investigador',
    botao: 'Entrar como Investigador',
    descricao: 'Consulta todos os registros, provas e relações.',
    itens: ['Acesso às funcionalidades de investigação.', 'Pode visualizar relações entre registros.'],
  },
  {
    papel: 'admin',
    botao: 'Entrar como Administrador',
    descricao: 'Acesso completo, incluindo a auditoria.',
    itens: ['Acesso administrativo e completo ao sistema.', 'Consulta a auditoria e as permissões.'],
  },
]

// O que cada perfil pode fazer (as mesmas regras aplicadas em data/permissions.js e services/demoStore.js).
export const PERMISSOES = [
  { acao: 'Analisar links, mensagens e arquivos', cidadao: true, investigador: true, admin: true },
  { acao: 'Ver os próprios registros', cidadao: true, investigador: true, admin: true },
  { acao: 'Ver registros de outras pessoas', cidadao: false, investigador: true, admin: true },
  { acao: 'Anexar metadados de arquivos', cidadao: 'próprios', investigador: true, admin: true },
  { acao: 'Ver relações entre registros', cidadao: false, investigador: true, admin: true },
  { acao: 'Alterar a situação de um registro', cidadao: false, investigador: true, admin: true },
  { acao: 'Consultar a auditoria', cidadao: false, investigador: false, admin: true },
]

export const ACOES_AUDITORIA = {
  entrar: 'Entrou no sistema',
  sair: 'Saiu do sistema',
  gerar_pdf: 'Gerou um PDF',
  abrir_canal_oficial: 'Abriu um canal oficial',
  alterar_situacao: 'Alterar situação de registro',
  consultar_auditoria: 'Consultar auditoria',
  acessar_relacoes: 'Abrir relações entre registros',
  anexar_evidencia: 'Anexar metadados de arquivo',
}

export const CANAIS = {
  delegaciaOnline: {
    nome: 'Delegacia Online — Polícia Civil do RJ',
    url: 'https://delegaciaonline.pcivil.rj.gov.br/',
  },
  policiaCivil: { nome: 'Polícia Civil do Estado do Rio de Janeiro', url: 'https://www.policiacivil.rj.gov.br/' },
  disqueDenuncia: { nome: 'Disque Denúncia (RJ)', url: 'https://www.disquedenuncia.org.br/' },
  safernet: { nome: 'SaferNet Brasil — Denuncie', url: 'https://new.safernet.org.br/denuncie' },
  googlePhishing: {
    nome: 'Google Safe Browsing — denunciar página de phishing',
    url: 'https://safebrowsing.google.com/safebrowsing/report_phish/?hl=pt-BR',
  },
  bcbPix: { nome: 'Banco Central — Pix', url: 'https://www.bcb.gov.br/estabilidadefinanceira/pix' },
  bcbReclamacao: { nome: 'Banco Central — Registrar reclamação', url: 'https://www.bcb.gov.br/meubc/registrar_reclamacao' },
  whatsapp: { nome: 'Central de Ajuda do WhatsApp', url: 'https://faq.whatsapp.com/' },
  instagram: { nome: 'Central de Ajuda do Instagram', url: 'https://help.instagram.com/' },
  consumidor: { nome: 'Consumidor.gov.br', url: 'https://www.consumidor.gov.br/' },
  anpd: { nome: 'ANPD — Autoridade Nacional de Proteção de Dados', url: 'https://www.gov.br/anpd/pt-br' },
  cartilha: { nome: 'Cartilha de Segurança para Internet (CERT.br)', url: 'https://cartilha.cert.br/' },
}

// Página 12 — Proteção. Cada guia abre com dicas e canais.
export const GUIAS_PROTECAO = [
  {
    id: 'pix',
    icone: 'ArrowLeftRight',
    titulo: 'Golpes de Pix',
    resumo: 'Confira o nome de quem vai receber e confirme pedidos por outro canal.',
    dicas: [
      'Antes de confirmar, leia o nome e o banco de quem vai receber.',
      'Pedido de dinheiro de parente ou amigo "com número novo"? Ligue para o número antigo.',
      'Se caiu no golpe, avise seu banco imediatamente e peça a devolução pelo Mecanismo Especial de Devolução (MED).',
      'Registre a ocorrência e guarde o comprovante.',
    ],
    canais: ['bcbPix', 'delegaciaOnline'],
  },
  {
    id: 'links',
    icone: 'Link2',
    titulo: 'Links falsos',
    resumo: 'Desconfie de links inesperados. Acesse serviços pelo aplicativo oficial.',
    dicas: [
      'Não clique em links de SMS, e-mail ou mensagem que pedem dados ou pagamento.',
      'Digite você mesmo o endereço do serviço ou use o aplicativo oficial.',
      'Use a verificação de links do VIGIA sem abrir o endereço.',
    ],
    canais: ['googlePhishing', 'cartilha'],
  },
  {
    id: 'contas',
    icone: 'Lock',
    titulo: 'Proteja suas contas',
    resumo: 'Use senhas diferentes e ative a confirmação em duas etapas.',
    dicas: [
      'Use uma senha diferente para cada serviço importante.',
      'Ative a verificação em duas etapas no e-mail, banco e redes sociais.',
      'Desconfie de alertas de login que você não fez e troque a senha pelo app oficial.',
    ],
    canais: ['cartilha'],
  },
  {
    id: 'whatsapp',
    icone: 'MessageSquare',
    titulo: 'WhatsApp',
    resumo: 'Nunca compartilhe códigos recebidos por SMS ou pelo aplicativo.',
    dicas: [
      'O código de 6 dígitos serve para ativar sua conta em outro aparelho. Ninguém deve pedi-lo.',
      'Ative a confirmação em duas etapas nas configurações do aplicativo.',
      'Se a conta for clonada, avise seus contatos por outro meio e siga a Central de Ajuda.',
    ],
    canais: ['whatsapp'],
  },
  {
    id: 'extorsao',
    icone: 'TriangleAlert',
    titulo: 'Ameaças e extorsão',
    resumo: 'Guarde as mensagens e procure ajuda por canais oficiais.',
    dicas: [
      'Não pague nem negocie: o pagamento costuma gerar novas cobranças.',
      'Guarde capturas de tela com data, hora e o perfil de quem ameaçou.',
      'Registre ocorrência na Polícia Civil. Em perigo imediato, ligue 190.',
    ],
    canais: ['delegaciaOnline', 'safernet'],
  },
  {
    id: 'dados',
    icone: 'ShieldCheck',
    titulo: 'Seus dados',
    resumo: 'Compartilhe apenas as informações realmente necessárias.',
    dicas: [
      'Evite publicar documentos, comprovantes e dados de família nas redes.',
      'Desconfie de pedidos de selfie com documento fora do aplicativo oficial.',
      'Se seus dados foram usados indevidamente por uma empresa, procure a ANPD.',
    ],
    canais: ['anpd', 'consumidor'],
  },
]

// Página 13 — Central de denúncias.
export const CAMINHOS_DENUNCIA = [
  {
    id: 'policial',
    icone: 'ShieldCheck',
    titulo: 'Registrar ocorrência policial',
    resumo: 'Organize os dados e acesse o canal oficial adequado.',
    oficial: true,
    passos: [
      'Reúna data, hora, valores e capturas de tela (veja "Organizar minhas provas").',
      'Acesse a Delegacia Online da Polícia Civil do RJ e escolha o tipo de ocorrência.',
      'Guarde o número do registro gerado pela Polícia Civil.',
    ],
    canais: ['delegaciaOnline', 'policiaCivil', 'disqueDenuncia'],
  },
  {
    id: 'site',
    icone: 'Globe',
    titulo: 'Denunciar site ou link',
    resumo: 'Reúna o endereço e as informações para notificar o responsável.',
    passos: [
      'Não abra o link. Copie o endereço completo.',
      'Denuncie páginas de phishing ao Google Safe Browsing, que alerta outros usuários.',
      'Se o site imita um banco ou loja, avise também a empresa pelos canais oficiais dela.',
    ],
    canais: ['googlePhishing', 'safernet'],
  },
  {
    id: 'perfil',
    icone: 'User',
    titulo: 'Denunciar perfil ou número',
    resumo: 'Veja como denunciar diretamente na plataforma onde ocorreu o contato.',
    passos: [
      'Use a opção "Denunciar" dentro da própria conversa ou perfil.',
      'Bloqueie o contato depois de guardar as provas.',
      'Consulte a Central de Ajuda da plataforma para casos de conta clonada.',
    ],
    canais: ['whatsapp', 'instagram'],
  },
  {
    id: 'provas',
    icone: 'Folder',
    titulo: 'Organizar minhas provas',
    resumo: 'Consulte mensagens, comprovantes e arquivos do seu registro.',
    rota: '/provas',
  },
]
