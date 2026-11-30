-- Pedido de compra (AF - Autorização de Fornecimento), recebido da matriz
-- antes da compra acontecer. Preço/fornecedor/nota fiscal nao vem nesse
-- documento (e "sem cotacao", pago no cartao e conciliado depois pela nota)
-- -- por isso ficam como campo solto, preenchido manualmente depois.

create table pedido_compra (
  id              uuid primary key default gen_random_uuid(),
  empresa_id      uuid not null references empresa(id) on delete cascade,
  unidade_id      uuid not null references unidade(id) on delete cascade,
  codigo_af       text not null,              -- "AF-F162"
  numero_pedido   text,                       -- "162"
  titulo          text,                       -- "ESTOCAVÉIS PERIODO 24 A 30" -- texto livre do PDF
  pedido_por      text,
  aprovado_por    text,
  gerado_em       timestamptz,
  fornecedor      text,
  nota_fiscal     text,
  status          text not null default 'Pendente'
                  check (status in ('Pendente','Recebido','Conferido','Cancelado')),
  obs             text,
  criado_em       timestamptz not null default now(),
  unique (empresa_id, codigo_af)
);
create index on pedido_compra (unidade_id, gerado_em);

create table pedido_compra_item (
  id               uuid primary key default gen_random_uuid(),
  pedido_id        uuid not null references pedido_compra(id) on delete cascade,
  produto_id       uuid references produto(id),
  produto_nome     text not null,              -- nome como veio no PDF, sempre guardado
  cardapio_pedia   text,                       -- numero ou "digitado"
  qtd_pedida       numeric(12,3) not null,
  unidade_medida   text
);

alter table pedido_compra enable row level security;
create policy pedido_compra_rw on pedido_compra
  using (unidade_id in (select minhas_unidades()))
  with check (unidade_id in (select minhas_unidades()));

alter table pedido_compra_item enable row level security;
create policy pedido_compra_item_rw on pedido_compra_item
  using (exists (select 1 from pedido_compra p where p.id = pedido_id
                 and p.unidade_id in (select minhas_unidades())))
  with check (exists (select 1 from pedido_compra p where p.id = pedido_id
                 and p.unidade_id in (select minhas_unidades())));
