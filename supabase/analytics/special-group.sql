set local lock_timeout='5s';
set local statement_timeout='35s';
create table private.ktg_group_analytics_sessions (
 play_id uuid primary key references public.quiz_plays(id) on delete cascade,
 room_code text not null,
 member_id uuid not null,
 ends_at timestamptz not null
);
create index ktg_group_analytics_end_idx on private.ktg_group_analytics_sessions(ends_at);
alter table private.ktg_group_analytics_sessions enable row level security;
revoke all on private.ktg_group_analytics_sessions from public,anon,authenticated;
grant select,insert on private.ktg_group_analytics_sessions to service_role;
grant usage on schema private to service_role;

create function public.ktg_upsert_pub_group_answer(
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
 set correct_answers=a.correct,wrong_answers=a.wrong,viewed_questions=a.viewed,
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
revoke all on function public.ktg_upsert_pub_group_answer(text,text,uuid,integer,timestamptz,jsonb) from public,anon,authenticated;
grant execute on function public.ktg_upsert_pub_group_answer(text,text,uuid,integer,timestamptz,jsonb) to service_role;

create function private.ktg_finish_due_pub_groups()
 returns integer language plpgsql security invoker set search_path='' as $fn$
declare n integer;
begin
 update public.quiz_plays p set completed=true,finished_at=s.ends_at from private.ktg_group_analytics_sessions s
 where p.id=s.play_id and p.quiz_mode='pub_quiz' and not p.completed and s.ends_at<=clock_timestamp();
 get diagnostics n=row_count;
 return n;
end;
$fn$;
revoke all on function private.ktg_finish_due_pub_groups() from public,anon,authenticated;
