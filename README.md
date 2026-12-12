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

The site needs no settings and no keys. The school panel shows an example school (`src/lib/data.ts`) until it is connected to the Top Guard server.

## Check it

```
npm run check      # typecheck, every internal link, every #section link, every page title in EN/AZ/RU
npm run build      # production build into dist/
```

## Layout

- `src/web/`: the website pages, layout, header, footer and styles (`pro.css` loads last).
- `src/site/`: language switch (`i18n.ts`), legal pages, shared website parts.
- `src/pages/`: the admin panel and login pages.
- `src/lib/`: sign-in and the example school data (`data.ts`).
- `public/app/shots/{en,az,ru}/`: app screenshots shown on the website.
