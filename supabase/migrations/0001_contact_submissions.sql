-- Menzy website — contact / quote-request storage
-- Applied to Supabase project: bmfferghdcufpjdutbyh
--
-- This is the source-of-truth schema for the public contact form on
-- contact.html. The website inserts rows using the publishable (anon) key;
-- reading submissions is done with the service-role key (Supabase dashboard).

create table if not exists public.contact_submissions (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null,
  company     text,
  email       text not null,
  phone       text,
  service     text,
  sector      text,
  message     text not null,
  user_agent  text,
  source_page text
);

create index if not exists contact_submissions_created_at_idx
  on public.contact_submissions (created_at desc);

-- Row Level Security: the public key may only INSERT. There is no SELECT /
-- UPDATE / DELETE policy, so submissions are not readable with the anon key.
alter table public.contact_submissions enable row level security;

drop policy if exists "Public can submit contact form" on public.contact_submissions;

create policy "Public can submit contact form"
  on public.contact_submissions
  for insert
  to anon, authenticated
  with check (
    char_length(name) between 1 and 200
    and char_length(email) between 3 and 320
    and position('@' in email) > 1
    and char_length(message) between 1 and 5000
    and (company is null or char_length(company) <= 200)
    and (phone is null or char_length(phone) <= 60)
    and (service is null or char_length(service) <= 120)
    and (sector is null or char_length(sector) <= 120)
    and (user_agent is null or char_length(user_agent) <= 500)
    and (source_page is null or char_length(source_page) <= 200)
  );
