set local lock_timeout = '5s';
set local statement_timeout = '35s';

alter table public.quiz_plays drop constraint quiz_plays_quiz_mode_check,
 add constraint quiz_plays_quiz_mode_check check (quiz_mode in ('blitz60','story90','relax','themed','daily30','scroll','abc','multiplayer','procjena','izbaci_uljeza','pub_quiz')) not valid;
alter table public.quiz_answers drop constraint quiz_answers_quiz_mode_check,
 add constraint quiz_answers_quiz_mode_check check (quiz_mode in ('blitz60','story90','relax','themed','daily30','scroll','abc','multiplayer','procjena','izbaci_uljeza','pub_quiz')) not valid;

create unique index quiz_answers_special_session_question_uidx on public.quiz_answers (session_id,question_id)
 where quiz_mode in ('procjena','izbaci_uljeza','pub_quiz') and question_id is not null;
create policy "Potpisani igrač čita svoje Special odgovore" on public.quiz_answers for select to authenticated
 using (user_id=(select auth.uid()) and quiz_mode in ('procjena','izbaci_uljeza','pub_quiz'));
-- Existing modes retain precisely their existing privileges; new modes use the guarded writer.
create policy "Special ne dopušta izravan unos partije" on public.quiz_plays as restrictive for insert to anon,authenticated
 with check (quiz_mode not in ('procjena','izbaci_uljeza','pub_quiz'));
create policy "Special ne dopušta izravnu izmjenu partije" on public.quiz_plays as restrictive for update to anon,authenticated
 using (quiz_mode not in ('procjena','izbaci_uljeza','pub_quiz'))
 with check (quiz_mode not in ('procjena','izbaci_uljeza','pub_quiz'));
create policy "Special ne dopušta izravan unos odgovora" on public.quiz_answers as restrictive for insert to anon,authenticated
 with check (quiz_mode not in ('procjena','izbaci_uljeza','pub_quiz'));

create schema ktg_analytics_private;
revoke all on schema ktg_analytics_private from public;
create table ktg_analytics_private.ktg_special_writer_sessions (
 play_id uuid primary key references public.quiz_plays(id) on delete cascade,
 guest_hash bytea
);
alter table ktg_analytics_private.ktg_special_writer_sessions enable row level security;
revoke all on ktg_analytics_private.ktg_special_writer_sessions from public,anon,authenticated;

create function ktg_analytics_private.ktg_save_special_stats(
 p_session text,p_mode text,p_topic text,p_started timestamptz,p_finished timestamptz,
 p_duration integer,p_completed boolean,p_visitor text,p_answers jsonb,p_guest_key text
) returns boolean language plpgsql security definer set search_path='' as $fn$
declare
 v_uid uuid:=auth.uid();
 v_hash bytea;
 v_saved_hash bytea;
 v_play uuid;
 v_owner uuid;
 v_mode text;
 v_completed boolean;
 v_inserted boolean;
 v_started timestamptz;
 v_now timestamptz:=clock_timestamp();
begin
 if p_mode is null or p_mode not in ('procjena','izbaci_uljeza','pub_quiz') or p_session is null
    or p_session !~ '^[a-zA-Z0-9_-]{16,100}$'
    or p_started is null or not isfinite(p_started) or p_started>v_now+interval '5 minutes' or p_started<v_now-interval '365 days'
    or (p_finished is not null and (not isfinite(p_finished) or p_finished<p_started or p_finished>v_now+interval '5 minutes'))
    or coalesce(jsonb_typeof(p_answers),'')<>'array' then
    raise exception 'Neispravna statistika posebnog kviza' using errcode='22023';
 end if;
 if jsonb_array_length(p_answers)>650 or octet_length(p_answers::text)>1200000 then
    raise exception 'Previše odgovora u zahtjevu' using errcode='22023';
 end if;
 if v_uid is null then
   if p_guest_key is null or p_guest_key !~ '^[0-9a-f]{64}$'
      or p_visitor is null or p_visitor !~ '^[a-zA-Z0-9_-]{8,100}$' then
     raise exception 'Nedostaje valjana gostujuća sesija' using errcode='42501';
   end if;
   v_hash:=sha256(convert_to(p_guest_key,'UTF8'));
 elsif p_guest_key is not null then
    raise exception 'Račun i gostujuća sesija ne smiju se miješati' using errcode='42501';
 end if;

 insert into public.quiz_plays (user_id,session_id,quiz_mode,topic,started_at,visitor_id)
 values (v_uid,p_session,p_mode,case when p_mode='pub_quiz' and p_topic in ('Vol. 1','Vol. 2') then p_topic end,
         least(p_started,v_now),case when v_uid is null then p_visitor end)
 on conflict (session_id) do nothing
 returning id into v_play;
 v_inserted:=found;
 if v_inserted then
   insert into ktg_analytics_private.ktg_special_writer_sessions(play_id,guest_hash) values(v_play,v_hash);
 end if;
 select id,user_id,quiz_mode,completed,started_at into v_play,v_owner,v_mode,v_completed,v_started
   from public.quiz_plays where session_id=p_session for update;
 if not found then raise exception 'Partija nije dostupna' using errcode='42501'; end if;
 select guest_hash into v_saved_hash from ktg_analytics_private.ktg_special_writer_sessions where play_id=v_play;
 if not found or v_owner is distinct from v_uid or v_mode is distinct from p_mode or v_saved_hash is distinct from v_hash then
   raise exception 'Partija nije dostupna' using errcode='42501';
 end if;
 if v_completed then return true; end if;

 insert into public.quiz_answers (quiz_play_id,session_id,user_id,question_id,question_text,question_topic,
  question_type,quiz_mode,selected_theme,user_answer,correct_answer,is_correct,is_exact,was_skipped,
  match_reason,language,answered_at,was_viewed,answer_seconds)
 select v_play,p_session,v_uid,left(a.id,180),left(a.question,1000),case when p_mode='pub_quiz' and p_topic in ('Vol. 1','Vol. 2') then p_topic end,
  p_mode,p_mode,case when p_mode='pub_quiz' and p_topic in ('Vol. 1','Vol. 2') then p_topic end,
  case when coalesce(a.skipped,false) then null else left(a.given,300) end,left(a.expected,300),
  not coalesce(a.skipped,false) and coalesce(a.correct,false),not coalesce(a.skipped,false) and coalesce(a.exact,false),
  coalesce(a.skipped,false),left(a.reason,48),case when a.language='en' then 'en' else 'hr' end,
  greatest(v_started,least(coalesce(a.answered_at,v_now),v_now)),true,
  case when a.answer_seconds>=0 and a.answer_seconds<300 then a.answer_seconds end
 from (select distinct on (id) * from jsonb_to_recordset(p_answers) as x(
   id text,question text,given text,expected text,correct boolean,exact boolean,skipped boolean,
   reason text,answered_at timestamptz,language text,answer_seconds double precision)
   where id ~ '^[a-zA-Z0-9:_-]{1,180}$' and nullif(btrim(question),'') is not null
   order by id,answered_at desc nulls last) a
 order by a.answered_at nulls last,a.id
 on conflict (session_id,question_id) where quiz_mode in ('procjena','izbaci_uljeza','pub_quiz') and question_id is not null
 do update set user_answer=excluded.user_answer,correct_answer=excluded.correct_answer,
   is_correct=excluded.is_correct,is_exact=excluded.is_exact,was_skipped=excluded.was_skipped,
   match_reason=excluded.match_reason,answered_at=excluded.answered_at,answer_seconds=excluded.answer_seconds,language=excluded.language
 where excluded.quiz_mode='pub_quiz' and quiz_answers.answered_at<excluded.answered_at;

 update public.quiz_plays p
 set correct_answers=a.correct,wrong_answers=a.wrong,viewed_questions=a.viewed,
   duration_seconds=greatest(p.duration_seconds,least(86400,greatest(0,coalesce(p_duration,0)),greatest(0,floor(extract(epoch from v_now-v_started))::integer))),
   finished_at=case when p_finished is not null or coalesce(p_completed,false) then greatest(coalesce(p.finished_at,v_started),v_started,least(coalesce(p_finished,v_now),v_now)) else p.finished_at end,
   completed=coalesce(p_completed,false)
 from (select count(*) filter (where not was_skipped and is_correct) correct,
   count(*) filter (where not was_skipped and not is_correct) wrong,count(*) viewed
   from public.quiz_answers where session_id=p_session and quiz_mode=p_mode) a
 where p.id=v_play;
 return true;
end;
$fn$;
revoke all on function ktg_analytics_private.ktg_save_special_stats(text,text,text,timestamptz,timestamptz,integer,boolean,text,jsonb,text) from public,anon,authenticated;
grant usage on schema ktg_analytics_private to anon,authenticated;
grant execute on function ktg_analytics_private.ktg_save_special_stats(text,text,text,timestamptz,timestamptz,integer,boolean,text,jsonb,text) to anon,authenticated;

create function public.ktg_save_special_stats(
 p_session text,p_mode text,p_topic text,p_started timestamptz,p_finished timestamptz,
 p_duration integer,p_completed boolean,p_visitor text,p_answers jsonb,p_guest_key text
) returns boolean language sql security invoker set search_path='' as $fn$
 select ktg_analytics_private.ktg_save_special_stats(p_session,p_mode,p_topic,p_started,p_finished,
   p_duration,p_completed,p_visitor,p_answers,p_guest_key);
$fn$;
revoke all on function public.ktg_save_special_stats(text,text,text,timestamptz,timestamptz,integer,boolean,text,jsonb,text) from public,anon,authenticated;
grant execute on function public.ktg_save_special_stats(text,text,text,timestamptz,timestamptz,integer,boolean,text,jsonb,text) to anon,authenticated;
