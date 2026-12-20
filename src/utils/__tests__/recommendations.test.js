import { describe, expect, it } from 'vitest'
import { analisarMensagem } from '../messageAnalyzer.js'
import { recomendacoesPara } from '../recommendations.js'

function recomendacoesDa(texto) {
  const r = analisarMensagem(texto)
  return { risco: r.risco, itens: recomendacoesPara(r.sinais, 'mensagem', { risco: r.risco }) }
}

describe('recomendação de procurar a polícia', () => {
  it('não aparece em mensagem de baixo risco', () => {
    const { risco, itens } = recomendacoesDa('Bom dia! A reunião de amanhã continua às 10h.')
    expect(risco).toBe('baixo')
    expect(itens.some((i) => i.chave === 'procurar_policia')).toBe(false)
  })
  it('não aparece em mensagem de médio risco', () => {
    const { risco, itens } = recomendacoesDa('Parabéns! Você ganhou um prêmio. Resgate em https://bit.ly/premio')
    expect(risco).toBe('medio')
    expect(itens.some((i) => i.chave === 'procurar_policia')).toBe(false)
  })
  it('é a última etapa, em destaque, em mensagem de alto risco', () => {
    const { risco, itens } = recomendacoesDa('Oi mãe, troquei de número. Pode me fazer um pix agora? É urgente')
    expect(risco).toBe('alto')
    expect(itens.at(-1).chave).toBe('procurar_policia')
    expect(itens.at(-1).destaque).toBe(true)
    expect(itens.at(-1).explicacao).toContain('190')
    expect(itens.map((i) => i.chave)).toEqual(
      expect.arrayContaining(['nao_responder', 'nao_clicar_baixar', 'nao_fornecer', 'preservar_evidencias', 'contatar_banco_urgente', 'confirmar_parente']),
    )
  })
  it('é a última etapa em possível crime (extorsão), depois de "não pague"', () => {
    const { risco, itens } = recomendacoesDa('Tenho suas fotos íntimas e vou divulgar se não pagar em bitcoin')
    expect(risco).toBe('critico')
    const chaves = itens.map((i) => i.chave)
    expect(chaves.at(-1)).toBe('procurar_policia')
    expect(chaves.at(-2)).toBe('nao_pagar')
  })
  it('usa linguagem de indício, sem afirmar que houve crime', () => {
    const { itens } = recomendacoesDa('Tenho suas fotos íntimas e vou divulgar se não pagar em bitcoin')
    expect(itens.at(-1).titulo).toMatch(/indícios de crime/)
  })
})

describe('recomendações de link', () => {
  it('avisa quando só a estrutura do endereço foi analisada', () => {
    const itens = recomendacoesPara(['encurtador'], 'link', { risco: 'baixo', conteudoAnalisado: false })
    expect(itens.some((i) => i.chave === 'verificar_conteudo')).toBe(true)
  })
  it('alto risco: não acessar primeiro', () => {
    const itens = recomendacoesPara(['imitacao_marca', 'dominio_suspeito'], 'link', { risco: 'alto' })
    expect(itens[0].chave).toBe('nao_acessar')
  })
})
