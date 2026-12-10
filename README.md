# Operación Navidad Escobar

Secret gift-exchange draw for Familia Escobar. Everyone joins from one shared link
with their name, an optional gift idea and a 4-digit PIN, and gets a profile on that
device. After the draw, each person sees only who they give a gift to.
`admin.html` (organizer PIN in `schema.sql`) runs/resets the draw, shows all
results, removes people and resets forgotten PINs.

Static pages (`index.html`, `admin.html`, `config.js`, `api.js`, `styles.css`) + Supabase (free tier).

## Setup (≈10 min)

1. Create a project at https://supabase.com (free).
2. SQL Editor → paste `schema.sql` → Run. The organizer PIN is set in that file.
3. Project Settings → API: copy the Project URL and the `anon` public key into `config.js`.
4. Deploy the folder: https://app.netlify.com/drop → drag the `regalo-robado` folder.
5. Share the Netlify link with the family; keep `/admin.html` for yourself.

Change the organizer code later with:

```sql
update settings set admin_code = 'new-code' where id = 1;
```

## Privacy model

Tables are locked with RLS and no policies; the page can only call the
`security definer` functions. PINs are stored hashed. Results are visible only
through `my_result` (name + PIN) or `admin_results` (organizer code).
A 4-digit PIN is enough for a family game, not for real secrets.
