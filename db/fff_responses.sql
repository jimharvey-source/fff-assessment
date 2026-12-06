-- =====================================================================
-- fff.responses  ·  every completed assessment, free and Pro, anonymous.
-- December 2026. No name, no email, no IP address. The research set that
-- keeps the comparison figures current and tests the questionnaire.
-- A row links to a Pro customer record only by run_token, set when that
-- person goes on to FFF Pro, and to a programme by cohort_code.
-- Run once in the Supabase SQL editor. Safe to run again.
-- =====================================================================

create table if not exists fff.responses (
  id               uuid primary key default gen_random_uuid(),
  answers          jsonb not null,            -- raw 1 to 5, keyed by item id
  scoring          jsonb not null,            -- computed on the server
  scoring_version  text not null,
  straight_line    boolean not null default false,  -- same answer to all sixty: keep out of norms
  experience       text,                      -- presentations given, five bands
  role             text,
  age_band         text,
  gender           text,
  english_first    text,                      -- 'Yes' or 'No'
  region           text,
  run_token        text references fff.runs(token) on delete set null,
  cohort_code      text references fff.cohort_codes(code),
  created_at       timestamptz not null default now()
);

create index if not exists fff_responses_created_idx on fff.responses (created_at);
create index if not exists fff_responses_run_idx     on fff.responses (run_token);
create index if not exists fff_responses_cohort_idx  on fff.responses (cohort_code);

alter table fff.responses enable row level security;
-- No policies by design: service role only, like the other fff tables.
grant all on fff.responses to service_role;

-- ---------------------------------------------------------------------
-- Useful queries:
-- How many since launch:  select scoring_version, count(*) from fff.responses where not straight_line group by 1;
-- By experience:          select experience, count(*), round(avg((scoring->>'fitP')::int)) fit,
--                           round(avg((scoring->>'focusP')::int)) focus, round(avg((scoring->>'flairP')::int)) flair
--                         from fff.responses where not straight_line group by 1 order by 1;
-- One programme:          select * from fff.responses where cohort_code = 'ACCESSPAY27' order by created_at;
-- Export for analysis:    select id, created_at, answers, experience, role, age_band, gender, english_first, region, cohort_code, run_token is not null as pro
--                         from fff.responses where not straight_line;
-- ---------------------------------------------------------------------
