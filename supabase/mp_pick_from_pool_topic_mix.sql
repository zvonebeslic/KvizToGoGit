CREATE OR REPLACE FUNCTION kviz_mp.mp_pick_from_pool(p_pool jsonb, p_recent text[], p_limit integer, p_topic text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
DECLARE
  chosen jsonb;
  v_payloads jsonb[];
  v_topics text[];
  v_used boolean[];
  -- Most recent topic is first; keep up to five topics.
  v_recent_topics text[] := '{}'::text[];
  v_available integer;
  v_target integer;
  v_candidate integer;
  v_best_age integer;
  v_age integer;
  v_pos integer;
  v_turn integer;
BEGIN
  IF p_topic IS NULL THEN
    IF p_limit < 0 THEN
      RAISE EXCEPTION 'LIMIT must not be negative' USING ERRCODE = '2201W';
    END IF;
    IF p_limit = 0 THEN RETURN '[]'::jsonb; END IF;

    -- One uniform shuffle of the deduplicated, history-filtered question pool.
    -- The random key is materialized once so payloads and topics stay aligned.
    WITH dedup AS (
      SELECT DISTINCT ON (item->>'id')
        item AS payload,item->>'topic' AS topic,item->>'id' AS id
      FROM jsonb_array_elements(p_pool) x(item)
      ORDER BY item->>'id'
    ), eligible AS MATERIALIZED (
      SELECT payload,coalesce(nullif(btrim(topic),''),'Ostalo') AS topic,id,
        random() AS shuffle_key
      FROM dedup
      WHERE NOT(id=any(coalesce(p_recent,'{}'::text[])))
    )
    SELECT array_agg(payload ORDER BY shuffle_key,id),
           array_agg(topic ORDER BY shuffle_key,id)
      INTO v_payloads,v_topics
    FROM eligible;

    v_available := coalesce(cardinality(v_payloads),0);
    IF v_available = 0 THEN RETURN '[]'::jsonb; END IF;
    v_target := least(coalesce(p_limit,v_available),v_available);
    v_used := array_fill(false,ARRAY[v_available]);
    chosen := '[]'::jsonb;

    FOR v_turn IN 1..v_target LOOP
      v_candidate := NULL;
      v_best_age := 0;
      FOR v_pos IN 1..v_available LOOP
        IF v_used[v_pos] THEN CONTINUE; END IF;
        v_age := array_position(v_recent_topics,v_topics[v_pos]);

        -- Earliest remaining question outside the recent five topics wins.
        IF v_age IS NULL THEN
          v_candidate := v_pos;
          EXIT;
        END IF;

        -- If no such question exists, relax oldest topics first. As
        -- array_position finds the most recent occurrence, this also
        -- disallows an adjacent repeat whenever another topic remains.
        IF v_age > v_best_age THEN
          v_candidate := v_pos;
          v_best_age := v_age;
        END IF;
      END LOOP;

      EXIT WHEN v_candidate IS NULL;
      v_used[v_candidate] := true;
      chosen := chosen || jsonb_build_array(v_payloads[v_candidate]);
      v_recent_topics := ARRAY[v_topics[v_candidate]] || v_recent_topics;
      v_recent_topics := v_recent_topics[1:5];
    END LOOP;
  ELSE
    SELECT jsonb_agg(payload ORDER BY random()) INTO chosen
    FROM (
      SELECT payload FROM (
        SELECT DISTINCT ON (item->>'id')
          item AS payload,item->>'topic' AS topic,item->>'id' AS id
        FROM jsonb_array_elements(p_pool) x(item)
        ORDER BY item->>'id'
      ) dedup
      WHERE topic=p_topic
        AND NOT(id=any(coalesce(p_recent,'{}'::text[])))
      ORDER BY random()
      LIMIT p_limit
    ) draw;
  END IF;
  RETURN coalesce(chosen,'[]'::jsonb);
END;
$function$;
