-- OmniLifeONE 2.31.0 — 📑 Contratos e apólices (ficha docs/specs/contratos.md)
-- A coleção nova "contratos" precisa ser aceita pela tabela omni_docs (a regra omni_docs_colecao_check lista as coleções).
-- Só acrescenta 'contratos' à lista de hoje (conferida no banco em 29/Nov/2026); nada mais muda: as regras de quem lê e
-- quem grava (RLS) já valem para qualquer coleção (adulto grava; a família lê o que é "publico"; "restrito" só cifrado).
-- Aplicar UMA vez, antes de publicar a 2.31.0. Rodar de novo não estraga nada.
begin;
alter table public.omni_docs drop constraint if exists omni_docs_colecao_check;
alter table public.omni_docs add constraint omni_docs_colecao_check check (colecao in (
  'people','health','items','shop','requests','purchases','prices','events','routine','tasks','contacts','places','spots',
  'school','things','maint','vault','guides','docs','files','settings','msgs','reminders','checkins','expects','coexp',
  'contratos'));
commit;
-- Conferir depois: select pg_get_constraintdef(oid) from pg_constraint where conname = 'omni_docs_colecao_check';
