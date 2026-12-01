-- Nem toda falta precisa de alguem cobrindo o turno (ex: dia com quadro
-- sobrando, funcao que naquele dia nao opera). Sem esse campo, toda falta
-- parecia uma pendencia de substituicao em aberto.
alter table falta add column precisa_substituicao boolean not null default true;
