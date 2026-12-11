# TopGuard website and admin panel

One React app with two parts:

- **The public website**: home, Family, Education, Companies, How it works, Security, Help, FAQ, Pricing, About, Contact and the other pages. Every page is in English, Azerbaijani and Russian.
- **The admin panel** for school staff and the platform owner: Today, Students, Classes, Attendance, Approvals, Early leave, Violations, Notices, Chats, Schedule, Apps, Staff and Settings. It is also in English, Azerbaijani and Russian.

The admin pages load only when someone opens them, so website visitors download less.

## Run it

Needs Node.js 20 or newer.

```
npm install        # first time only
npm run dev        # then open the address it prints
```

The app reads `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` from `.env` in the folder **above** this one (see `vite.config.ts`).
`.env` is never committed. The build refuses to expose any secret key to the browser.

## Check it

```
npm run check      # typecheck, every internal link, every #section link, every page title in EN/AZ/RU
npm run build      # production build into dist/
```

## Layout

- `src/web/`: the website pages, layout, header, footer and styles (`pro.css` loads last).
- `src/site/`: language switch (`i18n.ts`), legal pages, shared website parts.
- `src/pages/`: the admin panel and login pages.
- `src/lib/`: sign-in and the Supabase client.
- `public/app/shots/{en,az,ru}/`: app screenshots shown on the website.
