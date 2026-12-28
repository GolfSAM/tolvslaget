-- Tolvslaget: koppling mellan gästernas mobiler.
-- Klistra in ALLT i Supabase > SQL Editor och tryck på Run. Längst ner visas två koder.
-- Lägg aldrig in koderna i appens filer eller på GitHub.
-- Allt ligger i ett eget schema, tolvslaget, utom funktionen public.tolvslaget_synk.
-- Inget annat i projektet används eller ändras. Filen kan köras flera gånger.

create schema if not exists tolvslaget;

create table if not exists tolvslaget.fest (
  id bigint generated always as identity primary key,
  gastkod text not null unique,
  ledarkod text not null unique
);
create table if not exists tolvslaget.handelse (
  nr bigint generated always as identity primary key,
  fest bigint not null references tolvslaget.fest (id),
  eid text not null check (length(eid) between 6 and 40),
  data jsonb not null,
  unique (fest, eid)
);
create index if not exists handelse_ordning on tolvslaget.handelse (fest, nr);

-- Ingen kommer åt tabellerna direkt. Allt går genom funktionen, som kräver en kod.
alter table tolvslaget.fest enable row level security;
alter table tolvslaget.handelse enable row level security;
revoke all on schema tolvslaget from public, anon, authenticated;
revoke all on all tables in schema tolvslaget from public, anon, authenticated;
revoke all on all sequences in schema tolvslaget from public, anon, authenticated;

create or replace function public.tolvslaget_synk(p_kod text, p_sedan bigint, p_nya jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_fest bigint;
  v_led boolean;
  d jsonb;
  v_nr bigint;
  v_nu bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
  v_svar jsonb;
begin
  select f.id, f.ledarkod = p_kod into v_fest, v_led
    from tolvslaget.fest f where f.gastkod = p_kod or f.ledarkod = p_kod;
  if v_fest is null then raise exception 'FEL_KOD'; end if;
  if jsonb_typeof(p_nya) is distinct from 'array' or jsonb_array_length(p_nya) > 40
     or octet_length(p_nya::text) > 200000 then raise exception 'FOR_STORT'; end if;

  if jsonb_array_length(p_nya) > 0 then
    -- En mobil i taget, så att alla får händelserna i samma ordning.
    perform pg_advisory_xact_lock(7461002, v_fest::integer);
    if (select count(*) from tolvslaget.handelse h where h.fest = v_fest) > 20000 then raise exception 'FULLT'; end if;
    for d in select * from jsonb_array_elements(p_nya) loop
      v_nr := null;
      -- Tid och ledarskap sätts här, aldrig av mobilen.
      insert into tolvslaget.handelse (fest, eid, data)
        values (v_fest, d->>'eid', d || jsonb_build_object('led', v_led, 'at', v_nu))
        on conflict (fest, eid) do nothing returning nr into v_nr;
      -- Börja om: allt tidigare raderas på riktigt, även bilderna.
      if v_nr is not null and v_led and d->>'k' = 'reset' then
        delete from tolvslaget.handelse h where h.fest = v_fest and h.nr < v_nr;
      end if;
    end loop;
  end if;

  select coalesce(jsonb_agg(h.data || jsonb_build_object('nr', h.nr) order by h.nr), '[]'::jsonb) into v_svar
    from tolvslaget.handelse h where h.fest = v_fest and h.nr > p_sedan;
  return jsonb_build_object('nya', v_svar, 'led', v_led, 'nu', (extract(epoch from clock_timestamp()) * 1000)::bigint,
    'gast', case when v_led then (select f.gastkod from tolvslaget.fest f where f.id = v_fest) end);
end
$$;
revoke all on function public.tolvslaget_synk(text, bigint, jsonb) from public;
grant execute on function public.tolvslaget_synk(text, bigint, jsonb) to anon, authenticated;

insert into tolvslaget.fest (gastkod, ledarkod)
select left(replace(gen_random_uuid()::text, '-', ''), 12), replace(gen_random_uuid()::text, '-', '')
where not exists (select 1 from tolvslaget.fest);

notify pgrst, 'reload schema';
select ledarkod, gastkod from tolvslaget.fest order by id limit 1;
