set local lock_timeout='5s';
set local statement_timeout='30s';

create or replace function ktg_analytics_private.ktg_save_special_stats(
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
 set correct_answers=a.correct,wrong_answers=a.wrong,viewed_questions=greatest(p.viewed_questions,a.viewed),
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

create or replace function public.ktg_upsert_pub_group_answer(
 p_session text,p_room text,p_member uuid,p_step integer,p_updated_at timestamptz,p_answer jsonb
) returns boolean language plpgsql security invoker set search_path='' as $fn$
declare
 v_room public.ktg_group_rooms%rowtype;
 v_canonical timestamptz;
 v_phase jsonb;
 v_id uuid;
 v_user uuid:=p_member;
 v_finished boolean;
 v_fk text;
 v_end timestamptz;
 v_key text;
 v_visible timestamptz;
begin
 if p_member is null or p_room is null or p_room !~ '^[A-HJ-NP-Z2-9]{12}$' or p_step is null or p_step< -1
   or p_session is distinct from 'pub-group:'||encode(sha256(convert_to('ktg-pub-group:v1:'||p_room||':'||p_member,'UTF8')),'hex') then
   raise exception 'Neispravna grupna statistika' using errcode='22023';
 end if;
 select * into v_room from public.ktg_group_rooms where code=p_room;
 if not found or not exists(select 1 from public.ktg_group_members where code=p_room and user_id=p_member and not viewer) then return false; end if;
 v_end:=v_room.starts_at+(v_room.timeline->-1->>'to')::double precision*interval '1 second';
 if clock_timestamp()<v_room.starts_at or v_end is null then return false; end if;
 if p_step=-1 then
   if clock_timestamp()>=v_end then return false; end if;
 else
   v_phase:=v_room.timeline->p_step;
   if coalesce(v_phase->>'kind','')<>'question' then return false; end if;
   select updated_at into v_canonical from public.ktg_group_answers
     where code=p_room and user_id=p_member and step=p_step for share;
   if not found or v_canonical is distinct from p_updated_at then return false; end if;
   v_key:='pub:'||v_room.volume||':'||(v_phase->>'r')||':'||(v_phase->>'s')||':'||(v_phase->>'i');
   if p_answer->>'id' is distinct from v_key then return false; end if;
   v_visible:=v_room.starts_at+(v_phase->>'from')::double precision*interval '1 second';
 end if;
 begin
   insert into public.quiz_plays (user_id,session_id,quiz_mode,topic,started_at)
   values(v_user,p_session,'pub_quiz','Vol. '||v_room.volume,v_room.starts_at)
   on conflict(session_id) do nothing;
 exception when foreign_key_violation then
   get stacked diagnostics v_fk=constraint_name;
   if v_fk<>'quiz_plays_user_id_fkey' then raise; end if;
   insert into public.quiz_plays (user_id,session_id,visitor_id,quiz_mode,topic,started_at)
   values(null,p_session,'pub-group-'||p_member::text,'pub_quiz','Vol. '||v_room.volume,v_room.starts_at)
   on conflict(session_id) do nothing;
 end;
 select id,user_id,completed into v_id,v_user,v_finished from public.quiz_plays
   where session_id=p_session and quiz_mode='pub_quiz' for update;
 if not found then return false; end if;
 insert into private.ktg_group_analytics_sessions(play_id,room_code,member_id,ends_at)
   values(v_id,p_room,p_member,v_end) on conflict(play_id) do nothing;
 if p_step=-1 then return true; end if;
 -- A background answer arriving just after end still belongs to the finished game.
 if coalesce((p_answer->>'skipped')::boolean,false) then
   delete from public.quiz_answers where quiz_play_id=v_id and question_id=v_key and quiz_mode='pub_quiz';
 else
   insert into public.quiz_answers (quiz_play_id,session_id,user_id,question_id,question_text,question_topic,
     question_type,quiz_mode,selected_theme,user_answer,correct_answer,is_correct,is_exact,was_skipped,match_reason,
     language,answered_at,was_viewed,answer_seconds)
   values(v_id,p_session,v_user,v_key,left(coalesce(p_answer->>'question','Kviz pitanje'),1000),'Vol. '||v_room.volume,
     'pub_quiz','pub_quiz','Vol. '||v_room.volume,left(p_answer->>'given',300),left(p_answer->>'expected',300),
     coalesce((p_answer->>'correct')::boolean,false),false,false,left(p_answer->>'reason',48),'hr',v_canonical,true,
     case when extract(epoch from v_canonical-v_visible)>=0 and extract(epoch from v_canonical-v_visible)<300 then extract(epoch from v_canonical-v_visible) end)
   on conflict (session_id,question_id) where quiz_mode in ('procjena','izbaci_uljeza','pub_quiz') and question_id is not null
   do update set user_answer=excluded.user_answer,correct_answer=excluded.correct_answer,is_correct=excluded.is_correct,
      match_reason=excluded.match_reason,answered_at=excluded.answered_at,answer_seconds=excluded.answer_seconds
   where quiz_answers.answered_at<=excluded.answered_at;
 end if;
 update public.quiz_plays p
 set correct_answers=a.correct,wrong_answers=a.wrong,viewed_questions=greatest(p.viewed_questions,a.viewed),
   duration_seconds=a.seconds,completed=p.completed or clock_timestamp()>=v_end,
   finished_at=case when p.completed or clock_timestamp()>=v_end then v_end else null end
 from (select count(*) filter (where is_correct) correct,count(*) filter (where not is_correct) wrong,count(*) viewed,
   coalesce(floor(sum(case when gap>=0 and gap<300 then gap else 0 end)),0)::integer seconds
   from (select is_correct,coalesce(extract(epoch from answered_at-lag(answered_at) over (order by answered_at,id)),answer_seconds,0) gap
     from public.quiz_answers where session_id=p_session and quiz_mode='pub_quiz' and not was_skipped) n) a
 where p.id=v_id;
 return true;
end;
$fn$;

create function ktg_analytics_private.ktg_save_special_view_count(
 p_session text,p_mode text,p_topic text,p_started timestamptz,p_finished timestamptz,p_duration integer,
 p_completed boolean,p_visitor text,p_answers jsonb,p_guest_key text,p_viewed integer
) returns boolean language plpgsql security definer set search_path='' as $fn$
begin
 perform ktg_analytics_private.ktg_save_special_stats(p_session,p_mode,p_topic,p_started,p_finished,
     p_duration,p_completed,p_visitor,p_answers,p_guest_key);
 -- The guarded write above validates both ownership and anonymous continuation credentials.
 update public.quiz_plays set viewed_questions=greatest(viewed_questions,
     least(case when p_mode='pub_quiz' then 70 else 600 end,greatest(0,coalesce(p_viewed,0))))
   where session_id=p_session and quiz_mode=p_mode and user_id is not distinct from auth.uid();
 return true;
end;
$fn$;
revoke all on function ktg_analytics_private.ktg_save_special_view_count(text,text,text,timestamptz,timestamptz,integer,boolean,text,jsonb,text,integer) from public,anon,authenticated;
grant execute on function ktg_analytics_private.ktg_save_special_view_count(text,text,text,timestamptz,timestamptz,integer,boolean,text,jsonb,text,integer) to anon,authenticated;

create function public.ktg_save_special_stats(
 p_session text,p_mode text,p_topic text,p_started timestamptz,p_finished timestamptz,p_duration integer,
 p_completed boolean,p_visitor text,p_answers jsonb,p_guest_key text,p_viewed integer
) returns boolean language sql security invoker set search_path='' as $fn$
 select ktg_analytics_private.ktg_save_special_view_count(p_session,p_mode,p_topic,p_started,p_finished,
   p_duration,p_completed,p_visitor,p_answers,p_guest_key,p_viewed);
$fn$;
revoke all on function public.ktg_save_special_stats(text,text,text,timestamptz,timestamptz,integer,boolean,text,jsonb,text,integer) from public,anon,authenticated;
grant execute on function public.ktg_save_special_stats(text,text,text,timestamptz,timestamptz,integer,boolean,text,jsonb,text,integer) to anon,authenticated;

create table private.ktg_group_seen_questions (
 play_id uuid not null references public.quiz_plays(id) on delete cascade,
 step integer not null,
 primary key (play_id,step)
);
alter table private.ktg_group_seen_questions enable row level security;
revoke all on private.ktg_group_seen_questions from public,anon,authenticated;
grant select,insert on private.ktg_group_seen_questions to service_role;

create function public.ktg_mark_pub_group_view(
 p_session text,p_room text,p_member uuid,p_step integer,p_visitor text
) returns boolean language plpgsql security invoker set search_path='' as $fn$
declare
 v_play uuid;
 v_room public.ktg_group_rooms%rowtype;
 v_phase jsonb;
 v_now timestamptz:=clock_timestamp();
 v_from timestamptz;
 v_to timestamptz;
begin
 if p_step is null or p_step<0 then return false; end if;
 select * into v_room from public.ktg_group_rooms where code=p_room;
 if not found then return false; end if;
 v_phase:=v_room.timeline->p_step;
 if coalesce(v_phase->>'kind','')<>'question' then return false; end if;
 v_from:=v_room.starts_at+(v_phase->>'from')::double precision*interval '1 second';
 v_to:=v_room.starts_at+(v_phase->>'to')::double precision*interval '1 second';
 if v_now<v_from or v_now>v_to+interval '2 seconds' then return false; end if;
 if not public.ktg_upsert_pub_group_answer(p_session,p_room,p_member,-1,null,null) then return false; end if;
 select id into v_play from public.quiz_plays where session_id=p_session and quiz_mode='pub_quiz' for update;
 if not found then return false; end if;
 insert into private.ktg_group_seen_questions values(v_play,p_step) on conflict do nothing;
 update public.quiz_plays set viewed_questions=greatest(viewed_questions,
     (select count(*) from private.ktg_group_seen_questions where play_id=v_play)),
     visitor_id=case when user_id is null and visitor_id='pub-group-'||p_member::text and p_visitor ~ '^[a-zA-Z0-9_-]{8,100}$'
                  then p_visitor else visitor_id end
 where id=v_play;
 return true;
end;
$fn$;
revoke all on function public.ktg_mark_pub_group_view(text,text,uuid,integer,text) from public,anon,authenticated;
grant execute on function public.ktg_mark_pub_group_view(text,text,uuid,integer,text) to service_role;
