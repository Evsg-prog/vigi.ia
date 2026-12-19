// Cria (ou atualiza a senha) dos 3 perfis de demonstração no Supabase Auth.
// Roda no SEU computador: npm run perfis-demo
// Lê VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY e VITE_DEMO_PASSWORD do .env.local.
// A chave service_role nunca vai para o site.

const PERFIS = ['cidadao@vigia.demo', 'investigador@vigia.demo', 'admin@vigia.demo']

const url = process.env.VITE_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const senha = process.env.VITE_DEMO_PASSWORD

if (!url || !serviceKey || !senha) {
  console.error('Faltam variáveis no .env.local: VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY e VITE_DEMO_PASSWORD.')
  process.exit(1)
}
if (senha.length < 10) {
  console.error('Use uma senha de demonstração com pelo menos 10 caracteres.')
  process.exit(1)
}

const cabecalhos = {
  apikey: serviceKey,
  Authorization: `Bearer ${serviceKey}`,
  'Content-Type': 'application/json',
}

async function chamar(metodo, caminho, corpo) {
  const resposta = await fetch(`${url}/auth/v1/admin${caminho}`, {
    method: metodo,
    headers: cabecalhos,
    body: corpo ? JSON.stringify(corpo) : undefined,
  })
  const dados = await resposta.json().catch(() => ({}))
  if (!resposta.ok) {
    throw new Error(dados.msg || dados.message || dados.error_description || `HTTP ${resposta.status}`)
  }
  return dados
}

const { users } = await chamar('GET', '/users?per_page=200')

for (const email of PERFIS) {
  const existente = users.find((u) => u.email === email)
  try {
    if (existente) {
      await chamar('PUT', `/users/${existente.id}`, { password: senha })
      console.log(`Senha atualizada: ${email}`)
    } else {
      await chamar('POST', '/users', { email, password: senha, email_confirm: true })
      console.log(`Criado: ${email}`)
    }
  } catch (erro) {
    console.error(`Erro em ${email}: ${erro.message}`)
    process.exitCode = 1
  }
}
