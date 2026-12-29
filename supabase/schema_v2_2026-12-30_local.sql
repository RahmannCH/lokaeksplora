-- Skema awal untuk PostgreSQL lokal yang kosong. Tidak dijalankan pada Supabase.
begin;
create role loka_server nologin nobypassrls;
create schema loka;
revoke all on schema loka from public;
grant usage on schema loka to loka_server;

create table loka.units (name text primary key, department boolean not null);
create table loka.programs (
 id int primary key, unit text not null references loka.units(name),
 name text not null, unique(id,unit)
);
create table loka.schedule (
 id int primary key, pid int not null, unit text not null,
 begins date not null, ends date not null,
 state text not null check(state in ('Rencana','Ditunda','Terkonfirmasi','Batal','Berlangsung','Selesai')),
 revision integer not null default 1 check(revision>0),
 foreign key(pid,unit) references loka.programs(id,unit),
 check(begins<=ends and begins>=date '2027-01-01' and ends<=date '2027-12-31')
);
create table loka.inbox (
 id uuid primary key, kind text not null check(kind in ('aspirasi','oprec')),
 unit text not null references loka.units(name),
 nickname text not null check(length(nickname)<=40 and (kind<>'oprec' or length(trim(nickname))>0)),
 message text not null check(length(trim(message)) between 10 and 500),
 state text not null default 'baru' check(state in ('baru','diproses','selesai')),
 revision integer not null default 1 check(revision>0),
 created timestamptz not null default now()
);
create table loka.news (
 id integer generated always as identity primary key,
 title text not null check(length(trim(title)) between 5 and 100),
 body text not null check(length(trim(body)) between 20 and 2000),
 state text not null default 'draf' check(state in ('draf','tayang','arsip')),
 revision integer not null default 1 check(revision>0),
 created timestamptz not null default now()
);
create table loka.history (
 id integer generated always as identity primary key, occurred timestamptz not null default now(),
 actor text not null, resource text not null, record_id text not null, action text not null
);

-- Semua akses runtime melalui transaksi dengan peran yang dibatasi.
grant select on all tables in schema loka to loka_server;
grant insert (id,kind,unit,nickname,message) on loka.inbox to loka_server;
grant insert (title,body) on loka.news to loka_server;
grant update (state,revision) on loka.inbox,loka.news,loka.schedule to loka_server;
grant usage on sequence loka.news_id_seq to loka_server;
alter table loka.inbox enable row level security;
alter table loka.news enable row level security;
alter table loka.schedule enable row level security;
alter table loka.history enable row level security;
create policy read_schedule on loka.schedule for select to loka_server
 using (state <> 'Batal' or current_setting('loka.actor',true) in ('pusat','kalender'));
create policy edit_schedule on loka.schedule for update to loka_server
 using (current_setting('loka.actor',true) in ('pusat','kalender'));
create policy submit on loka.inbox for insert to loka_server with check (
 current_setting('loka.actor',true)='tamu' and state='baru' and
 (kind='aspirasi' or exists(select 1 from loka.units u where u.name=unit and u.department))
);
create policy read_inbox on loka.inbox for select to loka_server using (
 current_setting('loka.actor',true)='pusat'
 or (kind='oprec' and current_setting('loka.actor',true)='rekrutmen')
 or (kind='aspirasi' and current_setting('loka.actor',true)='unit' and unit=current_setting('loka.unit',true))
);
create policy handle on loka.inbox for update to loka_server using (
 current_setting('loka.actor',true)='pusat'
 or (kind='oprec' and current_setting('loka.actor',true)='rekrutmen')
 or (kind='aspirasi' and current_setting('loka.actor',true)='unit' and unit=current_setting('loka.unit',true))
);
create policy read_news on loka.news for select to loka_server
 using (state='tayang' or current_setting('loka.actor',true) in ('pusat','redaksi'));
create policy submit_news on loka.news for insert to loka_server
 with check (state='draf' and current_setting('loka.actor',true) in ('pusat','redaksi'));
create policy moderate on loka.news for update to loka_server
 using (current_setting('loka.actor',true)='pusat');
create policy review_log on loka.history for select to loka_server using (current_setting('loka.actor',true)='pusat');

-- Catat metadata transisi saja. Isi formulir dan kunci tidak masuk log.
create function loka.track() returns trigger language plpgsql security definer set search_path = pg_catalog as $$
begin
 if tg_op='UPDATE' then
  if new.revision <> old.revision+1 then raise exception 'revision'; end if;
  if tg_table_name='inbox' and not ((old.state='baru' and new.state='diproses') or (old.state='diproses' and new.state='selesai')) then raise exception 'state'; end if;
  if tg_table_name='news' and not ((old.state='draf' and new.state='tayang') or (old.state='tayang' and new.state='arsip')) then raise exception 'state'; end if;
 end if;
 insert into loka.history(actor,resource,record_id,action) values(
   coalesce(nullif(current_setting('loka.actor',true),''),'seed'),tg_table_name,new.id::text,new.state);
 return new;
end $$;
revoke all on function loka.track() from public;
create trigger inbox_log after insert or update on loka.inbox for each row execute function loka.track();
create trigger news_log after insert or update on loka.news for each row execute function loka.track();
create trigger schedule_log after update on loka.schedule for each row execute function loka.track();
commit;
