-- Jalankan satu kali sesudah skema lokal v2 dan sebelum memuat data contoh.
begin;

create table loka.transitions (
  resource text not null check (resource in ('schedule','news','inbox')),
  previous text not null,
  next_state text not null,
  primary key (resource, previous, next_state),
  check (previous <> next_state)
);
insert into loka.transitions values
  ('schedule','Rencana','Ditunda'),
  ('schedule','Rencana','Batal'),
  ('schedule','Ditunda','Rencana'),
  ('schedule','Ditunda','Batal'),
  ('schedule','Batal','Rencana'),
  ('inbox','baru','diproses'),
  ('inbox','diproses','selesai'),
  ('news','draf','tayang'),
  ('news','tayang','arsip');
grant select on loka.transitions to loka_server;

create function loka.next_states(resource_name text, from_state text)
returns text[] language sql stable set search_path = pg_catalog as $$
  select array(
    select next_state from loka.transitions
    where resource = resource_name and previous = from_state
    order by next_state = 'Batal', next_state
  )
$$;
revoke all on function loka.next_states(text,text) from public;
grant execute on function loka.next_states(text,text) to loka_server;

-- Judul dan isi hanya boleh muncul sekali selama draf atau tayang.
-- Gunakan kunci berukuran tetap agar isi panjang multibita tidak memenuhi entri B-tree.
alter table loka.news add column body_key bytea not null;
create function loka.prepare_news() returns trigger
language plpgsql set search_path = pg_catalog as $$
declare
  -- Samakan karakter tepi dengan String.prototype.trim, termasuk spasi tak terputus.
  edge constant text := U&'\0009\000A\000B\000C\000D\0020\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\2028\2029\202F\205F\3000\FEFF';
begin
  new.title := btrim(replace(replace(new.title, E'\r\n', E'\n'), E'\r', E'\n'), edge);
  new.body := btrim(replace(replace(new.body, E'\r\n', E'\n'), E'\r', E'\n'), edge);
  new.body_key := sha256(convert_to(new.body, 'UTF8'));
  return new;
end $$;
revoke all on function loka.prepare_news() from public;
create trigger prepare_news before insert or update of title,body on loka.news
  for each row execute function loka.prepare_news();
create unique index news_active_content on loka.news (title,body_key)
  where state in ('draf','tayang');

alter table loka.history add column unit text references loka.units(name);

create or replace function loka.track() returns trigger
language plpgsql security definer set search_path = pg_catalog as $$
begin
  if tg_op = 'UPDATE' then
    if new.revision <> old.revision + 1 then
      raise check_violation using message = 'revision';
    end if;
    if not exists (
      select 1 from loka.transitions
      where resource = tg_table_name and previous = old.state and next_state = new.state
    ) then
      raise check_violation using message = 'state';
    end if;
  end if;
  insert into loka.history(actor,unit,resource,record_id,action)
  values (
    coalesce(nullif(current_setting('loka.actor',true),''),'seed'),
    nullif(current_setting('loka.unit',true),''),
    tg_table_name,new.id::text,new.state
  );
  return new;
end $$;
revoke all on function loka.track() from public;
commit;
