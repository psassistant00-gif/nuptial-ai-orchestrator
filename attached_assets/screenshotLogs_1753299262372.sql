
create table screenshot_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  screen_name text,
  timestamp timestamp default now(),
  trigger_type text, -- 'blur', 'printscr', 'devtools', etc.
  possible_content_hash text,
  image_url text,
  ai_flag text, -- clean, moderate, red_flag
  reviewed boolean default false
);
