CREATE OR REPLACE FUNCTION kviz_mp.mp_pick_from_pool(p_pool jsonb, p_recent text[], p_limit integer, p_topic text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
DECLARE chosen jsonb;
BEGIN
  IF p_topic IS NULL THEN
    SELECT jsonb_agg(payload ORDER BY random()) INTO chosen
    FROM (
      SELECT payload FROM (
        SELECT payload, row_number() OVER (PARTITION BY topic ORDER BY random()) AS n
        FROM (
          SELECT DISTINCT ON (item->>'id')
            item AS payload,item->>'topic' AS topic,item->>'id' AS id
          FROM jsonb_array_elements(p_pool) x(item)
          ORDER BY item->>'id'
        ) dedup
        WHERE NOT(id=any(coalesce(p_recent,'{}'::text[])))
      ) ranked
      ORDER BY n,random()
      LIMIT p_limit
    ) draw;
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
