-- =====================================================================
-- VIGIA — dados FICTÍCIOS de demonstração
-- Rode depois do 01_schema.sql E depois de criar os 3 perfis
-- (npm run perfis-demo). Pode ser rodado de novo: ele limpa e recria.
--
-- Nada aqui representa pessoas, casos ou estatísticas reais.
-- Os domínios usam o sufixo reservado .example (RFC 2606), que não existe
-- na internet, para não apontar nenhum site real como suspeito.
-- =====================================================================

do $$
declare
  cidadao uuid := (select id from public.profiles where email = 'cidadao@vigia.demo');
  oc record;
begin
  if cidadao is null then
    raise exception 'Crie os perfis de demonstração antes (npm run perfis-demo).';
  end if;

  -- Limpa a demonstração anterior.
  delete from public.reports;
  delete from public.evidence_metadata;
  delete from public.incident_indicators;
  delete from public.incident_events;
  delete from public.incidents;
  delete from public.analyses;
  delete from public.audit_logs;

  -- -------------------------------------------------------------------
  -- Ocorrências. OC-0021 a OC-0025 pertencem ao perfil Cidadão.
  -- As demais (owner_id nulo) só a equipe vê.
  -- -------------------------------------------------------------------
  insert into public.incidents (code, title, category, status, risk, occurred_on, summary, owner_id, created_at) values
  ('OC-0024', 'Possível fraude financeira', 'fraude_financeira', 'em_analise', 'alto', '2026-12-17',
   'EXEMPLO FICTÍCIO. Mensagem dizendo ser do banco pedia confirmação de dados e um Pix para "liberar" a conta. O link apontava para central-valida-pix.example.',
   cidadao, '2026-12-17 10:20-03'),
  ('OC-0023', 'Mensagem suspeita / phishing', 'phishing', 'registrada', 'medio', '2026-12-16',
   'EXEMPLO FICTÍCIO. E-mail com aviso de bloqueio de conta e link para atualizar cadastro em central-valida-pix.example.',
   cidadao, '2026-12-16 15:05-03'),
  ('OC-0022', 'Uso indevido de identidade', 'falsa_identidade', 'relatorio_gerado', 'baixo', '2026-12-12',
   'EXEMPLO FICTÍCIO. Perfil em rede social usando foto de outra pessoa para pedir dinheiro emprestado a conhecidos.',
   cidadao, '2026-12-12 09:40-03'),
  ('OC-0021', 'Ameaça recebida pela internet', 'extorsao', 'encerrada', 'medio', '2026-12-05',
   'EXEMPLO FICTÍCIO. Mensagem anônima exigindo pagamento para não divulgar supostas informações. A pessoa foi orientada a procurar a delegacia.',
   cidadao, '2026-12-05 21:10-03'),
  ('OC-0025', 'Falso parente pedindo Pix', 'pix', 'registrada', 'alto', '2026-12-18',
   'EXEMPLO FICTÍCIO. Contato dizendo ter trocado de número pedia um Pix urgente para pagar uma conta.',
   cidadao, '2026-12-18 08:15-03'),
  ('OC-0018', 'Página falsa de entrega', 'link_falso', 'em_analise', 'medio', '2026-12-02',
   'EXEMPLO FICTÍCIO. SMS de taxa de entrega pendente com link para premio-entrega.example.',
   null, '2026-12-02 11:00-03'),
  ('OC-0019', 'Conta de mensagens invadida', 'conta_invadida', 'registrada', 'alto', '2026-12-03',
   'EXEMPLO FICTÍCIO. Após informar um código recebido por SMS, a pessoa perdeu acesso ao aplicativo de mensagens.',
   null, '2026-12-03 18:30-03'),
  ('OC-0020', 'Falso suporte técnico', 'outros', 'encerrada', 'baixo', '2026-12-04',
   'EXEMPLO FICTÍCIO. Ligação oferecendo suporte e pedindo instalação de aplicativo de acesso remoto.',
   null, '2026-12-04 14:20-03'),
  ('OC-0017', 'Boleto adulterado', 'fraude_financeira', 'relatorio_gerado', 'alto', '2026-11-28',
   'EXEMPLO FICTÍCIO. Boleto recebido por e-mail com beneficiário diferente do esperado.',
   null, '2026-11-28 10:00-03'),
  ('OC-0016', 'Prêmio falso por mensagem', 'phishing', 'encerrada', 'medio', '2026-11-25',
   'EXEMPLO FICTÍCIO. Mensagem de "você ganhou" com link para premio-entrega.example pedindo taxa de resgate.',
   null, '2026-11-25 16:45-03');

  -- Histórico inicial de cada ocorrência.
  for oc in select id, status, created_at from public.incidents loop
    insert into public.incident_events (incident_id, status, note, actor_role, created_at)
    values (oc.id, 'registrada', 'Registro criado (demonstração).', 'cidadao', oc.created_at);
    if oc.status <> 'registrada' then
      insert into public.incident_events (incident_id, status, note, actor_role, created_at)
      values (oc.id, oc.status, 'Situação atualizada pela equipe (demonstração).', 'investigador', oc.created_at + interval '1 day');
    end if;
  end loop;

  -- -------------------------------------------------------------------
  -- Indicadores fictícios: é deles que saem as "possíveis relações".
  -- -------------------------------------------------------------------
  insert into public.incident_indicators (incident_id, kind, value, label)
  select i.id, v.kind, v.value, v.label
  from (values
    ('OC-0024', 'dominio',         'central-valida-pix.example', 'Endereço central-valida-pix.example'),
    ('OC-0023', 'dominio',         'central-valida-pix.example', 'Endereço central-valida-pix.example'),
    ('OC-0024', 'padrao_mensagem', 'bloqueio_conta_pix',         'Aviso de bloqueio + pedido de Pix'),
    ('OC-0023', 'padrao_mensagem', 'bloqueio_conta_pix',         'Aviso de bloqueio + pedido de Pix'),
    ('OC-0021', 'padrao_mensagem', 'ameaca_pagamento',           'Ameaça com exigência de pagamento'),
    ('OC-0023', 'abordagem',       'falso_banco',                'Diz ser do banco'),
    ('OC-0024', 'abordagem',       'falso_banco',                'Diz ser do banco'),
    ('OC-0025', 'abordagem',       'falso_parente',              'Diz ser parente com número novo'),
    ('OC-0022', 'abordagem',       'falso_parente',              'Diz ser parente com número novo'),
    ('OC-0018', 'dominio',         'premio-entrega.example',     'Endereço premio-entrega.example'),
    ('OC-0016', 'dominio',         'premio-entrega.example',     'Endereço premio-entrega.example'),
    ('OC-0018', 'padrao_mensagem', 'taxa_pendente',              'Cobrança de taxa para liberar algo'),
    ('OC-0016', 'padrao_mensagem', 'taxa_pendente',              'Cobrança de taxa para liberar algo'),
    ('OC-0024', 'padrao_mensagem', 'taxa_pendente',              'Cobrança de taxa para liberar algo'),
    ('OC-0019', 'abordagem',       'pede_codigo_sms',            'Pede código recebido por SMS'),
    ('OC-0021', 'abordagem',       'pede_codigo_sms',            'Pede código recebido por SMS'),
    ('OC-0017', 'abordagem',       'falso_banco',                'Diz ser do banco')
  ) as v(code, kind, value, label)
  join public.incidents i on i.code = v.code;

  -- -------------------------------------------------------------------
  -- Evidências (metadados fictícios; hashes calculados de textos de exemplo)
  -- -------------------------------------------------------------------
  insert into public.evidence_metadata (incident_id, file_name, file_type, size_bytes, sha256, note, is_demo, processed_at)
  select i.id, v.file_name, v.file_type, v.size_bytes,
         case when v.with_hash then encode(digest('VIGIA demo ' || v.file_name, 'sha256'), 'hex') end,
         v.note, true, v.processed_at::timestamptz
  from (values
    ('OC-0024', 'captura_tela.png', 'imagem',    1887437, true,  null,                         '2026-12-17 10:30-03'),
    ('OC-0024', 'comprovante.pdf',  'documento',  245760, true,  null,                         '2026-12-17 10:32-03'),
    ('OC-0024', 'mensagem.txt',     'texto',         512, false, 'registrado manualmente',     '2026-12-17 10:35-03'),
    ('OC-0023', 'email_recebido.png', 'imagem',   932000, true,  null,                         '2026-12-16 15:10-03'),
    ('OC-0018', 'sms_entrega.png',  'imagem',     640000, true,  null,                         '2026-12-02 11:05-03')
  ) as v(code, file_name, file_type, size_bytes, with_hash, note, processed_at)
  join public.incidents i on i.code = v.code;

  -- -------------------------------------------------------------------
  -- 128 análises de demonstração (só tipo, risco e sinais).
  -- A cada 4, uma é do perfil Cidadão. ANL-0128 é dele.
  -- -------------------------------------------------------------------
  insert into public.analyses (code, kind, risk, signals, owner_id, is_demo, created_at)
  select
    'ANL-' || lpad(n::text, 4, '0'),
    (array['link', 'mensagem', 'mensagem', 'arquivo'])[1 + n % 4],
    (array['baixo', 'medio', 'alto', 'medio', 'baixo', 'alto', 'baixo'])[1 + n % 7]::public.risk_level,
    case n % 4
      when 0 then array['imitacao_marca', 'palavras_isca']
      when 1 then array['urgencia', 'pedido_pix']
      when 2 then array['ameaca_bloqueio', 'link_na_mensagem']
      else array['tipo_divergente']
    end,
    case when n % 4 = 0 then cidadao end,
    true,
    timestamptz '2026-12-18 12:00-03' - ((128 - n) * interval '7 hours')
  from generate_series(1, 128) as n;

  -- ANL-0128: o exemplo do protótipo (link com risco alto).
  update public.analyses
     set kind = 'link', risk = 'alto',
         signals = array['imitacao_marca', 'pedido_senha', 'urgencia']
   where code = 'ANL-0128';

  perform setval('public.analysis_code_seq', 128);

  -- -------------------------------------------------------------------
  -- Relatórios do protótipo
  -- -------------------------------------------------------------------
  insert into public.reports (code, title, kind, incident_id, analysis_id, owner_id, created_at) values
  ('REL-0042', 'Resumo do registro OC-0024', 'registro',
     (select id from public.incidents where code = 'OC-0024'), null, cidadao, '2026-12-18 09:00-03'),
  ('REL-0041', 'Resultado da análise ANL-0128', 'analise',
     null, (select id from public.analyses where code = 'ANL-0128'), cidadao, '2026-12-18 08:30-03'),
  ('REL-0040', 'Resumo de atividades', 'atividades', null, null, cidadao, '2026-12-15 18:00-03'),
  ('REL-0039', 'Resumo do registro OC-0022', 'registro',
     (select id from public.incidents where code = 'OC-0022'), null, cidadao, '2026-11-30 10:00-03'),
  ('REL-0038', 'Resumo do registro OC-0017', 'registro',
     (select id from public.incidents where code = 'OC-0017'), null, null, '2026-11-29 10:00-03');
end $$;
