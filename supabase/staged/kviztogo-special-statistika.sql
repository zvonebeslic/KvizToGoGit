-- FAZA 2: pregledati i testirati u stagingu; ne izvršavati pri objavi GitHub Pages.
begin;

alter table public.quiz_plays
  drop constraint quiz_plays_quiz_mode_check,
  add constraint quiz_plays_quiz_mode_check check (quiz_mode in
    ('blitz60','story90','relax','themed','daily30','scroll','abc','multiplayer','procjena','izbaci_uljeza','pub_quiz'));

alter table public.quiz_answers
  drop constraint quiz_answers_quiz_mode_check,
  add constraint quiz_answers_quiz_mode_check check (quiz_mode in
    ('blitz60','story90','relax','themed','daily30','scroll','abc','multiplayer','procjena','izbaci_uljeza','pub_quiz'));

create unique index quiz_answers_special_session_question_uidx
  on public.quiz_answers (session_id, question_id)
  where quiz_mode in ('procjena','izbaci_uljeza','pub_quiz') and question_id is not null;

create policy "Korisnik čita samo svoje odgovore novih rubrika"
  on public.quiz_answers for select to authenticated
  using (user_id = (select auth.uid()) and quiz_mode in ('procjena','izbaci_uljeza','pub_quiz'));

create function public.ktg_record_finished_pub_group(
  p_session text, p_member uuid, p_volume integer, p_started timestamptz,
  p_finished timestamptz, p_duration integer, p_answers jsonb
) returns void language plpgsql security invoker set search_path = '' as $fn$
declare
  v_user uuid;
  v_play uuid;
  v_constraint text;
  v_correct integer;
  v_wrong integer;
begin
  if p_session is null or p_session !~ '^pub-group:[0-9a-f]{64}$'
     or p_member is null or p_volume is null or p_volume not in (1,2)
     or p_started is null or p_finished is null or p_finished < p_started
     or coalesce(jsonb_typeof(p_answers), '') <> 'array' then
    raise exception 'Neispravna statistika grupnog kviza';
  end if;
  if jsonb_array_length(p_answers) = 0 then return; end if;
  if jsonb_array_length(p_answers) > 150 then raise exception 'Previše odgovora'; end if;

  select count(*) filter (where a.correct), count(*) filter (where not a.correct)
    into v_correct, v_wrong
    from jsonb_to_recordset(p_answers) a(correct boolean);
  v_user := p_member;
  begin
    insert into public.quiz_plays
      (user_id, session_id, quiz_mode, topic, started_at, finished_at, duration_seconds,
       correct_answers, wrong_answers, completed)
    values (v_user, p_session, 'pub_quiz', 'Vol. ' || p_volume, p_started,p_finished,
       greatest(0,coalesce(p_duration,0)),v_correct,v_wrong,true)
    on conflict (session_id) do nothing returning id into v_play;
  exception when foreign_key_violation then
    get stacked diagnostics v_constraint = constraint_name;
    if v_constraint <> 'quiz_plays_user_id_fkey' then raise; end if;
    -- A guest UUID is not an auth.users row; do not expose or persist the room code.
    v_user := null;
    insert into public.quiz_plays
      (user_id, session_id, visitor_id, quiz_mode, topic, started_at,finished_at,duration_seconds,
       correct_answers,wrong_answers,completed)
    values (null,p_session,'pub-group-' || p_member::text,'pub_quiz','Vol. ' || p_volume,
       p_started,p_finished,greatest(0,coalesce(p_duration,0)),v_correct,v_wrong,true)
    on conflict (session_id) do nothing returning id into v_play;
  end;
  if v_play is null then return; end if;

  insert into public.quiz_answers
    (quiz_play_id, session_id, user_id, question_id, question_text, question_topic,
     question_type, quiz_mode, selected_theme, user_answer, correct_answer, is_correct,
     is_exact, was_skipped, match_reason, language, answered_at)
  select v_play, p_session, v_user, a.id, a.question, 'Vol. ' || p_volume,
    'pub_quiz', 'pub_quiz', 'Vol. ' || p_volume, a.given, a.expected, a.correct,
    false, false, a.reason, 'hr', a.answered_at
  from jsonb_to_recordset(p_answers) a(
    id text, question text, given text, expected text, correct boolean, reason text, answered_at timestamptz
  );
end;
$fn$;
revoke all on function public.ktg_record_finished_pub_group(text,uuid,integer,timestamptz,timestamptz,integer,jsonb)
  from public, anon, authenticated;
grant execute on function public.ktg_record_finished_pub_group(text,uuid,integer,timestamptz,timestamptz,integer,jsonb)
  to service_role;
commit;
