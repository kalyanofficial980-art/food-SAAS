# Life Desk

A dependency-free, mobile-first personal life planner. Designed for everyday use on a phone or computer.

## Run locally

No paid service, account, API key or package install is required. Serve the folder on HTTP:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. On an HTTPS static host, use your browser's **Install app** or **Add to home screen** option when supported.

## What you can do

- **Today:** see recorded cash, monthly income/expenses, daily tasks, habits and work/income targets.
- **Money:** add, edit and delete actual income and expenses; filter by week/month; set monthly category budgets and record planned/postponed/paid bills separately.
- **Plan:** choose any date, record tasks with categories, mark completed tasks, and track distinct completed work days per week.
- **Habits:** create editable daily habits and check them off; browse past weeks. No personal habits or sensitive information are predefined.
- **More:** define goals, log grocery items and estimated costs, plan meals, create notes, and configure your own name, starting cash, weekly work target and monthly technology income target.
- **Backups:** export your records as JSON, validate before importing, and clear records with explicit confirmation.

## Privacy and limitations

All records are stored in the current browser's local storage. No accounts, network APIs, analytics, external fonts or cloud synchronization are used. The static source files do not include anyone's personal financial information. Data is **not encrypted** and can be viewed by someone with access to your browser profile or exported backup. Export a backup regularly; clearing browser storage, using private browsing, switching browser/device, or opening a different URL can result in missing records. A backup import replaces existing records only after validation and confirmation.

A supported browser can cache static files for offline use after a successful initial visit. Install support differs across platforms. The service worker caches app assets, not personal records. This app does not automatically receive bank transactions, issue notifications in the background, or provide medical or financial advice. Goals and habits are user-defined. Planned bills/grocery estimates are separate from actual transactions; entering a paid expense into Transactions is what changes the recorded balance.

## Test

```sh
node tests/model.test.js
node tests/render.test.js
node --check app.js
node --check model.js
node --check sw.js
```

No build step is required.
