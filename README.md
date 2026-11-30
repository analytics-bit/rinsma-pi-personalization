# Rinsma Modeplein: PI Personalize review

Overzicht van de AI-gepersonaliseerde e-mails (onderwerp, preheader, body, CTA) per profiel, met feedback die direct in Supabase wordt opgeslagen.

## Hoe het werkt

```
browser (public/index.html)
  ├─ GET  /api/profiles  → netlify/functions/profiles.mjs ─┐
  └─ POST /api/feedback  → netlify/functions/feedback.mjs ─┴→ Supabase REST (public.personalize_review)
```

- De Supabase secret key staat alleen in de Netlify Functions, nooit in de browser.
- RLS op `personalize_review` staat aan zonder policies; de functions gebruiken de secret key en omzeilen RLS.
- `/api/feedback` past alleen `feedback` en `feedback_at` aan. Lege feedback verwijdert de feedback.

## Netlify instellen

1. Koppel deze repo in Netlify (Add new site > Import from Git). Build command leeg laten; publish directory en functions staan in `netlify.toml`.
2. Zet onder Site configuration > Environment variables:

   | Variabele | Waarde |
   |---|---|
   | `SUPABASE_URL` | `https://zdfmjmoydfdlmnboznse.supabase.co` |
   | `SUPABASE_SECRET_KEY` | een `sb_secret_...` key (Supabase > Project Settings > API Keys) |
   | `ACCESS_PASSWORD` | optioneel: gedeelde toegangscode voor de klant |

3. Deploy opnieuw na het zetten van de variabelen.

## Let op

- Zonder `ACCESS_PASSWORD` kan iedereen met de URL alle e-mailadressen lezen en feedback schrijven.
- De tabel moet gevuld zijn (import `personalize_review.csv` of de sync uit de Claude-artifact).

## Lokaal draaien

```
npm i -g netlify-cli
cp .env.example .env   # vul de waarden in
netlify dev
```
