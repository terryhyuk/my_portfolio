-- Portfolio database only. Pause project writes between applying this
-- migration and replacing the old backend. Enable the new editor after that.
BEGIN;

SET LOCAL lock_timeout = '5s';

ALTER TABLE portfolio
    ADD COLUMN IF NOT EXISTS project_links jsonb NOT NULL DEFAULT '[]'::jsonb
    CONSTRAINT portfolio_project_links_array CHECK (jsonb_typeof(project_links) = 'array');

-- Retain legacy URL text verbatim. Keep the original columns and skip rows
-- whose new links have already been populated.
UPDATE portfolio
SET project_links =
    CASE WHEN NULLIF(btrim(ios_link), '') IS NOT NULL
         THEN jsonb_build_array(jsonb_build_object('type', 'ios', 'url', ios_link))
         ELSE '[]'::jsonb END
    ||
    CASE WHEN NULLIF(btrim(android_link), '') IS NOT NULL
         THEN jsonb_build_array(jsonb_build_object('type', 'android', 'url', android_link))
         ELSE '[]'::jsonb END
WHERE project_links = '[]'::jsonb
  AND (NULLIF(btrim(ios_link), '') IS NOT NULL
       OR NULLIF(btrim(android_link), '') IS NOT NULL);

COMMIT;
