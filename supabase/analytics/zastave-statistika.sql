-- Add isolated flags analytics; keep existing RPC, pub quiz functions and unique indexes intact.
SET LOCAL lock_timeout = '5s';
ALTER TABLE public.quiz_plays DROP CONSTRAINT quiz_plays_quiz_mode_check, ADD CONSTRAINT quiz_plays_quiz_mode_check CHECK (quiz_mode IN ('blitz60','story90','relax','themed','daily30','scroll','abc','multiplayer','procjena','izbaci_uljeza','pub_quiz','zastave')) NOT VALID;
ALTER TABLE public.quiz_answers DROP CONSTRAINT quiz_answers_quiz_mode_check, ADD CONSTRAINT quiz_answers_quiz_mode_check CHECK (quiz_mode IN ('blitz60','story90','relax','themed','daily30','scroll','abc','multiplayer','procjena','izbaci_uljeza','pub_quiz','zastave')) NOT VALID;
CREATE UNIQUE INDEX quiz_answers_flags_session_question_uidx ON public.quiz_answers(session_id,question_id) WHERE quiz_mode='zastave' AND question_id IS NOT NULL;
ALTER POLICY "Potpisani igrač čita svoje Special odgovore" ON public.quiz_answers USING (user_id=(SELECT auth.uid()) AND quiz_mode IN ('procjena','izbaci_uljeza','pub_quiz','zastave'));
ALTER POLICY "Special ne dopušta izravan unos odgovora" ON public.quiz_answers WITH CHECK (quiz_mode NOT IN ('procjena','izbaci_uljeza','pub_quiz','zastave'));
ALTER POLICY "Special ne dopušta izravan unos partije" ON public.quiz_plays WITH CHECK (quiz_mode NOT IN ('procjena','izbaci_uljeza','pub_quiz','zastave'));
ALTER POLICY "Special ne dopušta izravnu izmjenu partije" ON public.quiz_plays USING (quiz_mode NOT IN ('procjena','izbaci_uljeza','pub_quiz','zastave')) WITH CHECK (quiz_mode NOT IN ('procjena','izbaci_uljeza','pub_quiz','zastave'));
CREATE OR REPLACE FUNCTION ktg_analytics_private.ktg_save_flag_stats(p_session text, p_mode text, p_topic text, p_started timestamp with time zone, p_finished timestamp with time zone, p_duration integer, p_completed boolean, p_visitor text, p_answers jsonb, p_guest_key text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
 if p_mode is null or p_mode <> 'zastave' or p_session is null
    or p_session !~ '^[a-zA-Z0-9_-]{16,100}$'
    or p_started is null or not isfinite(p_started) or p_started>v_now+interval '5 minutes' or p_started<v_now-interval '365 days'
    or (p_finished is not null and (not isfinite(p_finished) or p_finished<p_started or p_finished>v_now+interval '5 minutes'))
    or coalesce(jsonb_typeof(p_answers),'')<>'array' then
    raise exception 'Neispravna statistika posebnog kviza' using errcode='22023';
 end if;
 if jsonb_array_length(p_answers)>195 or octet_length(p_answers::text)>1200000 then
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
 values (v_uid,p_session,p_mode,'Zastave države',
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
 select v_play,p_session,v_uid,left(a.id,180),left(a.question,1000),'Zastave države',
  p_mode,p_mode,'Zastave države',
  case when coalesce(a.skipped,false) then null else left(a.given,300) end,left(a.expected,300),
  not coalesce(a.skipped,false) and coalesce(a.correct,false),not coalesce(a.skipped,false) and coalesce(a.exact,false),
  coalesce(a.skipped,false),left(a.reason,48),case when a.language='en' then 'en' else 'hr' end,
  greatest(v_started,least(coalesce(a.answered_at,v_now),v_now)),true,
  case when a.answer_seconds>=0 and a.answer_seconds<300 then a.answer_seconds end
 from (select distinct on (id) * from jsonb_to_recordset(p_answers) as x(
   id text,question text,given text,expected text,correct boolean,exact boolean,skipped boolean,
   reason text,answered_at timestamptz,language text,answer_seconds double precision)
   where id = ANY(ARRAY['ad','ae','af','ag','al','am','ao','ar','at','au','az','ba','bb','bd','be','bf','bg','bh','bi','bj','bn','bo','br','bs','bt','bw','by','bz','ca','cd','cf','cg','ch','ci','cl','cm','cn','co','cr','cu','cv','cy','cz','de','dj','dk','dm','do','dz','ec','ee','eg','er','es','et','fi','fj','fm','fr','ga','gb','gd','ge','gh','gm','gn','gq','gr','gt','gw','gy','hn','hr','ht','hu','id','ie','il','in','iq','ir','is','it','jm','jo','jp','ke','kg','kh','ki','km','kn','kp','kr','kw','kz','la','lb','lc','li','lk','lr','ls','lt','lu','lv','ly','ma','mc','md','me','mg','mh','mk','ml','mm','mn','mr','mt','mu','mv','mw','mx','my','mz','na','ne','ng','ni','nl','no','np','nr','nz','om','pa','pe','pg','ph','pk','pl','ps','pt','pw','py','qa','ro','rs','ru','rw','sa','sb','sc','sd','se','sg','si','sk','sl','sm','sn','so','sr','ss','st','sv','sy','sz','td','tg','th','tj','tl','tm','tn','to','tr','tt','tv','tz','ua','ug','us','uy','uz','va','vc','ve','vn','vu','ws','ye','za','zm','zw']::text[]) and nullif(btrim(question),'') is not null
   order by id,answered_at desc nulls last) a
 order by a.answered_at nulls last,a.id
 on conflict (session_id,question_id) where quiz_mode = 'zastave' and question_id is not null
 do nothing;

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
$function$;
REVOKE ALL ON FUNCTION ktg_analytics_private.ktg_save_flag_stats(text,text,text,timestamptz,timestamptz,integer,boolean,text,jsonb,text) FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION ktg_analytics_private.ktg_save_special_view_count(p_session text, p_mode text, p_topic text, p_started timestamp with time zone, p_finished timestamp with time zone, p_duration integer, p_completed boolean, p_visitor text, p_answers jsonb, p_guest_key text, p_viewed integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if p_mode='zastave' then
   perform ktg_analytics_private.ktg_save_flag_stats(p_session,p_mode,p_topic,p_started,p_finished,
     p_duration,p_completed,p_visitor,p_answers,p_guest_key);
 else
   perform ktg_analytics_private.ktg_save_special_stats(p_session,p_mode,p_topic,p_started,p_finished,
     p_duration,p_completed,p_visitor,p_answers,p_guest_key);
 end if;
 -- The guarded write above validates both ownership and anonymous continuation credentials.
 update public.quiz_plays set viewed_questions=greatest(viewed_questions,
     least(case when p_mode='pub_quiz' then 70 when p_mode='zastave' then 195 else 600 end,greatest(0,coalesce(p_viewed,0))))
   where session_id=p_session and quiz_mode=p_mode and user_id is not distinct from auth.uid();
 return true;
end;
$function$;


CREATE OR REPLACE VIEW public.quiz_statistics_by_day AS  WITH base AS MATERIALIZED (
         SELECT quiz_play_segments.play_id,
            quiz_play_segments.part,
            ((quiz_play_segments.started_at AT TIME ZONE 'Europe/Sarajevo'::text))::date AS datum,
            quiz_play_segments.quiz_mode,
            quiz_play_segments.duration_seconds,
            quiz_play_segments.correct_answers,
            quiz_play_segments.wrong_answers,
            quiz_play_segments.completed,
            quiz_play_segments.viewed_questions,
            quiz_play_segments.scrolled_questions,
            quiz_play_segments.learn_more_clicks,
            quiz_play_segments.share_clicks,
            quiz_play_segments.shared_question_entry
           FROM private.quiz_play_segments
        ), tracked AS MATERIALIZED (
         SELECT DISTINCT quiz_play_day_allocations.play_id
           FROM private.quiz_play_day_allocations
        ), segments AS (
         SELECT b.play_id,
            b.part,
            b.datum,
            b.quiz_mode,
            b.duration_seconds,
            b.correct_answers,
            b.wrong_answers,
            b.completed,
            b.viewed_questions,
            b.scrolled_questions,
            b.learn_more_clicks,
            b.share_clicks,
            b.shared_question_entry,
            sum(b.duration_seconds) OVER (PARTITION BY b.play_id ORDER BY b.part ROWS UNBOUNDED PRECEDING) AS hi,
            sum(b.duration_seconds) OVER (PARTITION BY b.play_id) AS total
           FROM (base b
             JOIN tracked t USING (play_id))
        ), day_ranges AS (
         SELECT a.play_id,
            a.saved_day,
            a.seconds,
            COALESCE(sum(a.seconds) OVER (PARTITION BY a.play_id ORDER BY a.saved_day DESC ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), (0)::bigint) AS later_seconds
           FROM private.quiz_play_day_allocations a
        ), moved AS (
         SELECT s.datum AS old_day,
            d.saved_day,
            s.quiz_mode,
            (GREATEST((0)::bigint, (LEAST(s.hi, (s.total - d.later_seconds)) - GREATEST((s.hi - s.duration_seconds), ((s.total - d.later_seconds) - d.seconds)))))::integer AS seconds
           FROM (segments s
             JOIN day_ranges d USING (play_id))
          WHERE ((d.saved_day > s.datum) AND (s.duration_seconds > 0))
        ), report_rows AS (
         SELECT base.datum,
            base.quiz_mode,
            base.duration_seconds,
            base.correct_answers,
            base.wrong_answers,
            base.completed,
            base.viewed_questions,
            base.scrolled_questions,
            base.learn_more_clicks,
            base.share_clicks,
            base.shared_question_entry,
            false AS is_adjustment
           FROM base
        UNION ALL
         SELECT v.datum,
            m.quiz_mode,
            v.seconds,
            0,
            0,
            false,
            0,
            0,
            0,
            0,
            false,
            true
           FROM (moved m
             CROSS JOIN LATERAL ( VALUES (m.old_day,(- m.seconds)), (m.saved_day,m.seconds)) v(datum, seconds))
          WHERE (m.seconds > 0)
        )
 SELECT datum,
    count(
        CASE
            WHEN (NOT is_adjustment) THEN 1
            ELSE NULL::integer
        END) AS broj_pokretanja,
    count(
        CASE
            WHEN (NOT is_adjustment) THEN 1
            ELSE NULL::integer
        END) FILTER (WHERE (quiz_mode = 'blitz60'::text)) AS blitz_pokretanja,
    count(
        CASE
            WHEN (NOT is_adjustment) THEN 1
            ELSE NULL::integer
        END) FILTER (WHERE (quiz_mode = 'relax'::text)) AS bez_vremena_pokretanja,
    count(
        CASE
            WHEN (NOT is_adjustment) THEN 1
            ELSE NULL::integer
        END) FILTER (WHERE (quiz_mode = 'themed'::text)) AS tematska_pokretanja,
    count(
        CASE
            WHEN (NOT is_adjustment) THEN 1
            ELSE NULL::integer
        END) FILTER (WHERE (quiz_mode = 'daily30'::text)) AS daily30_pokretanja,
    count(
        CASE
            WHEN (NOT is_adjustment) THEN 1
            ELSE NULL::integer
        END) FILTER (WHERE (quiz_mode = 'scroll'::text)) AS scroll_pokretanja,
    count(
        CASE
            WHEN (NOT is_adjustment) THEN 1
            ELSE NULL::integer
        END) FILTER (WHERE (shared_question_entry = true)) AS ulazi_preko_podijeljenog_pitanja,
    count(
        CASE
            WHEN (NOT is_adjustment) THEN 1
            ELSE NULL::integer
        END) FILTER (WHERE (completed = true)) AS zavrseni_kvizovi,
    COALESCE(sum(duration_seconds), (0)::bigint) AS ukupno_sekundi,
    COALESCE(sum(correct_answers), (0)::bigint) AS tocni,
    COALESCE(sum(wrong_answers), (0)::bigint) AS netocni,
    COALESCE(sum(scrolled_questions), (0)::bigint) AS scrolled,
    round(((100.0 * (COALESCE(sum(correct_answers), (0)::bigint))::numeric) / NULLIF(((COALESCE(sum(correct_answers), (0)::bigint) + COALESCE(sum(wrong_answers), (0)::bigint)))::numeric, (0)::numeric)), 2) AS postotak_tocnih,
    COALESCE(sum(viewed_questions), (0)::bigint) AS prikazana_pitanja,
    COALESCE(sum(learn_more_clicks), (0)::bigint) AS saznaj_vise_klikovi,
    COALESCE(sum(share_clicks), (0)::bigint) AS posalji_prijatelju_klikovi,
    count(
        CASE
            WHEN (NOT is_adjustment) THEN 1
            ELSE NULL::integer
        END) FILTER (WHERE (quiz_mode = 'abc'::text)) AS abc_pokretanja,
    count(
        CASE
            WHEN (NOT is_adjustment) THEN 1
            ELSE NULL::integer
        END) FILTER (WHERE (quiz_mode = 'multiplayer'::text)) AS multiplayer_pokretanja,
    count(
        CASE
            WHEN (NOT is_adjustment) THEN 1
            ELSE NULL::integer
        END) FILTER (WHERE (quiz_mode = 'procjena'::text)) AS procjena_pokretanja,
    count(
        CASE
            WHEN (NOT is_adjustment) THEN 1
            ELSE NULL::integer
        END) FILTER (WHERE ((quiz_mode = 'procjena'::text) AND completed)) AS procjena_zavrseni,
    COALESCE(sum(duration_seconds) FILTER (WHERE (quiz_mode = 'procjena'::text)), (0)::bigint) AS procjena_sekunde,
    COALESCE(sum((correct_answers + wrong_answers)) FILTER (WHERE (quiz_mode = 'procjena'::text)), (0)::bigint) AS procjena_odgovori,
    count(
        CASE
            WHEN (NOT is_adjustment) THEN 1
            ELSE NULL::integer
        END) FILTER (WHERE (quiz_mode = 'izbaci_uljeza'::text)) AS izbaci_uljeza_pokretanja,
    count(
        CASE
            WHEN (NOT is_adjustment) THEN 1
            ELSE NULL::integer
        END) FILTER (WHERE ((quiz_mode = 'izbaci_uljeza'::text) AND completed)) AS izbaci_uljeza_zavrseni,
    COALESCE(sum(duration_seconds) FILTER (WHERE (quiz_mode = 'izbaci_uljeza'::text)), (0)::bigint) AS izbaci_uljeza_sekunde,
    COALESCE(sum((correct_answers + wrong_answers)) FILTER (WHERE (quiz_mode = 'izbaci_uljeza'::text)), (0)::bigint) AS izbaci_uljeza_odgovori,
    count(
        CASE
            WHEN (NOT is_adjustment) THEN 1
            ELSE NULL::integer
        END) FILTER (WHERE (quiz_mode = 'pub_quiz'::text)) AS pub_kviz_pokretanja,
    count(
        CASE
            WHEN (NOT is_adjustment) THEN 1
            ELSE NULL::integer
        END) FILTER (WHERE ((quiz_mode = 'pub_quiz'::text) AND completed)) AS pub_kviz_zavrseni,
    COALESCE(sum(duration_seconds) FILTER (WHERE (quiz_mode = 'pub_quiz'::text)), (0)::bigint) AS pub_kviz_sekunde,
    COALESCE(sum((correct_answers + wrong_answers)) FILTER (WHERE (quiz_mode = 'pub_quiz'::text)), (0)::bigint) AS pub_kviz_odgovori
,
    count(*) FILTER (WHERE NOT is_adjustment AND quiz_mode='zastave') AS zastave_pokretanja,
    count(*) FILTER (WHERE NOT is_adjustment AND quiz_mode='zastave' AND completed) AS zastave_zavrseni,
    COALESCE(sum(duration_seconds) FILTER (WHERE quiz_mode='zastave'),0) AS zastave_sekunde,
    COALESCE(sum(correct_answers+wrong_answers) FILTER (WHERE quiz_mode='zastave'),0) AS zastave_odgovori
   FROM report_rows
  GROUP BY datum
  ORDER BY datum DESC;
