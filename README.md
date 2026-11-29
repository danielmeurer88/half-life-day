# Half a Life

A small Angular app for a big milestone: the day the time since any day in a
person's life has been **half**, **a third**, or **a quarter** of their own
life.

Enter a birthday and any other date — a child's birthday, a wedding day, the
start of a friendship — and the app finds all three dates, plus the ages at
each milestone.

## The calculation

If the older person was born on **A** and the younger person on **B**, and they
have known each other since **B**, then on the 1/n milestone date **D**:

```
D − B = (D − A) / n
D = (n × B − A) / (n − 1)
```

The app calculates this for `n = 2`, `3`, and `4`. The classic use case is a
parent and child, where day one is the younger person's birthday — but day one
can be any date: a wedding day, the start of a friendship, anything worth
counting. The birthday (earlier date) and day one (later date) are detected
automatically, so the two dates can be entered in either order.

Dates are handled as whole UTC days to avoid time-zone and daylight-saving
drift. A milestone that lands partway through a day is shown on the calendar day
it is reached.

## Tech

- Angular 22, standalone components, signals, and `OnPush`
- Zoneless change detection
- Static site generation (SSG) via `outputMode: "static"`
- Client-side hydration for the prerendered page
- Vitest + jsdom for the date-math unit tests
- No UI framework, fonts, or external runtime dependencies

## Development

```bash
npm install
npm start
```

Open `http://localhost:4200`.

Run the unit tests (watch mode):

```bash
npm test
```

For a single non-watching run:

```bash
npm run test:ci
```

## Build a static site

```bash
npm run build
```

Angular prerenders the `/` route at build time. The deployable static site is
written to:

```
dist/half-life-day/browser
```

Preview the production build locally with:

```bash
npm run preview
```

Open `http://localhost:4300`.

Deploy the contents of `dist/half-life-day/browser` to any static host (GitHub
Pages, Netlify, Cloudflare Pages, S3, and so on). No Node.js server is required.

## Project structure

```
src/app/app.ts               calculator state and validation
src/app/app.html             page template
src/app/app.css              component styles
src/app/life-milestones.ts   pure date and milestone calculations
src/app/life-milestones.spec.ts  unit tests for the date math
src/app/app.routes.server.ts prerender configuration
src/styles.css               global theme and reset
```
