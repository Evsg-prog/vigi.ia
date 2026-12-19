import { describe, expect, it } from 'vitest'
import { mascararDadosPessoais, mascararNomeArquivo } from '../mask.js'
import { analisarUrl, extrairUrls } from '../urlAnalyzer.js'
import { analisarMensagem } from '../messageAnalyzer.js'
import { SINAIS } from '../../data/signals.js'

describe('mascaramento', () => {
  it('oculta CPF, telefone, e-mail e chave Pix', () => {
    const { texto, total } = mascararDadosPessoais(
      'CPF 123.456.789-09, tel (21) 99876-5432, mail ana@exemplo.com, chave 123e4567-e89b-12d3-a456-426614174000',
    )
    expect(texto).not.toMatch(/123\.456|99876|ana@|123e4567/)
    expect(total).toBe(4)
  })
  it('não estraga texto comum', () => {
    expect(mascararDadosPessoais('sua conta será bloqueada em 30 minutos').total).toBe(0)
  })
  it('limpa nome de arquivo', () => {
    expect(mascararNomeArquivo('rg 123.456.789-00.png')).toBe('rg •••.png')
  })
})

describe('análise de links', () => {
  it('formato inválido', () => {
    expect(analisarUrl('isso não é link').sinais).toContain('formato_invalido')
  })
  it('domínio oficial fica baixo', () => {
    const r = analisarUrl('https://www.itau.com.br')
    expect(r.risco).toBe('baixo')
    expect(r.sinais).toContain('dominio_conhecido')
  })
  it('imitação de marca com isca é alto', () => {
    const r = analisarUrl('http://itau-seguranca-validar.xyz/login')
    expect(r.risco).toBe('alto')
    expect(r.sinais).toEqual(expect.arrayContaining(['imitacao_marca', 'sem_https', 'dominio_suspeito', 'palavras_isca']))
  })
  it('erro de digitação na marca', () => {
    expect(analisarUrl('https://nubamk.com.br').sinais).toContain('imitacao_marca')
    expect(analisarUrl('https://bradesc0.com').sinais).toContain('imitacao_marca')
  })
  it('IP, encurtador e punycode', () => {
    expect(analisarUrl('http://192.168.0.10/conta').sinais).toContain('ip_no_endereco')
    expect(analisarUrl('bit.ly/abc').sinais).toContain('encurtador')
    expect(analisarUrl('https://itaú.com.br').sinais).toContain('caracteres_incomuns')
  })
  it('extrai links de texto', () => {
    expect(extrairUrls('clique em www.site.xyz/a, ou bit.ly/x.')).toEqual(['www.site.xyz/a', 'bit.ly/x'])
  })
})

describe('análise de mensagens', () => {
  it('exemplo do protótipo é alto', () => {
    const r = analisarMensagem('ATENÇÃO: sua conta será bloqueada em 30 minutos. Confirme seus dados e faça uma transferência para liberar o acesso.')
    expect(r.risco).toBe('alto')
    expect(r.sinais).toEqual(expect.arrayContaining(['urgencia', 'ameaca_bloqueio', 'dados_pessoais', 'transferencia']))
  })
  it('falso parente', () => {
    const r = analisarMensagem('Oi mãe, troquei de número. Pode me fazer um pix agora? É urgente')
    expect(r.risco).toBe('alto')
    expect(r.sinais).toEqual(expect.arrayContaining(['falsa_identidade', 'pedido_pix']))
  })
  it('pedido de código', () => {
    expect(analisarMensagem('Me passa o código que chegou no seu SMS').sinais).toContain('pedido_codigo')
  })
  it('extorsão é sempre alto', () => {
    expect(analisarMensagem('Tenho suas fotos íntimas e vou divulgar se não pagar em bitcoin').risco).toBe('alto')
  })
  it('mensagem comum é baixo', () => {
    expect(analisarMensagem('Bom dia! A reunião de amanhã continua às 10h.').risco).toBe('baixo')
  })
  it('mascara antes de analisar', () => {
    expect(analisarMensagem('meu cpf é 123.456.789-09').totalOcultados).toBe(1)
  })
})

describe('catálogo', () => {
  it('todos os códigos existem no banco', async () => {
    const fs = await import('node:fs')
    const sql = fs.readFileSync(new URL('../../../database/01_schema.sql', import.meta.url), 'utf8')
    for (const codigo of Object.keys(SINAIS)) expect(sql).toContain(`'${codigo}'`)
  })
})
