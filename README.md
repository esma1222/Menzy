# Menzy sh.p.k — Website

Marketing website for **Menzy sh.p.k**, an industrial automation company
(SCADA, PLC programming, industrial networks and protection-relay integration).

It is a plain static site — HTML, CSS and a single vanilla-JS file — with the
public **contact / quote-request form wired to Supabase** for persistence.

## Structure

```
index.html        Home
services.html     Services
projects.html     Projects / case studies
about.html        About
careers.html      Careers (Apply links point to the contact form)
contact.html      Contact & "Request a Quote" form  ← stored in Supabase
assets/
  styles.css      Base styles / design system
  pages.css       Page-specific styles
  site.js         Shared behaviour + contact-form submission
supabase/
  migrations/     Database schema (source of truth)
```

## Running locally

No build step. Serve the folder with any static server, e.g.:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Contact form → Supabase

The form on `contact.html` POSTs directly to the Supabase REST API from the
browser using the project's **publishable key** (safe to expose client-side).
Submissions are stored in `public.contact_submissions`.

Config lives at the top of `assets/site.js`:

```js
var SUPABASE_URL = 'https://bmfferghdcufpjdutbyh.supabase.co';
var SUPABASE_KEY = 'sb_publishable_...';
```

### Security model (Row Level Security)

- RLS is **enabled** on the table.
- The publishable (`anon`) key may only **INSERT**, and the insert policy
  validates field lengths and basic email shape to limit abuse.
- There is **no** `SELECT`/`UPDATE`/`DELETE` policy for the public key, so
  submissions **cannot be read** with the publishable key.

### Reading submissions

Use the Supabase dashboard (Table Editor / SQL Editor) or the service-role key,
both of which bypass RLS:

```sql
select created_at, name, company, email, phone, service, sector, message
from public.contact_submissions
order by created_at desc;
```

### Re-applying the schema

The schema is captured in `supabase/migrations/0001_contact_submissions.sql`
and has already been applied to the project above. To apply it elsewhere, run
that file against the target database (e.g. via the Supabase SQL editor or
`supabase db push`).
