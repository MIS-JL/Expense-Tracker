# Expense Tracker

A personal expense, credit card and loan tracker. Plain HTML, CSS and JavaScript:
no build step and nothing to install.

## How to run

* **On your computer:** open `index.html` in a browser (double-click it).
* **On the web:** upload the whole folder to GitHub Pages, Netlify, Cloudflare Pages or any static host.

Your data is saved in the browser you use (per user). Use **Transactions → Download CSV** to back it up.
The Poppins font loads from Google Fonts; without internet the browser uses a standard font.

## Folder structure

```
expense-tracker/
├── index.html                  Page markup (all text, buttons, forms and pop-ups) + links to every file
├── assets/
│   └── img/
│       ├── logo.png            Logo (browser tab icon and top-left corner)
│       └── background-swirl.svg  Copper/silver glow behind the page
├── css/
│   ├── base/
│   │   ├── variables.css       Colors, shadows and button colors (Dark + Light theme)
│   │   ├── reset.css           Resets and page defaults
│   │   ├── typography.css      Font, text sizes, headings, text helpers
│   │   └── background.css      Page background and glow
│   ├── layout/
│   │   ├── app-shell.css       Top bar, page header, main area
│   │   ├── grid.css            Grids and row helpers
│   │   └── layout-sidebar.css  Optional left-sidebar layout (Settings > Layout)
│   ├── components/
│   │   ├── glass.css           Frosted-glass cards and top bar
│   │   ├── brand.css           Logo tile
│   │   ├── navigation.css      Tabs
│   │   ├── forms.css           Inputs, dropdowns, labels, checkboxes
│   │   ├── buttons.css         Buttons
│   │   ├── stats-charts.css    Stat boxes, progress bars, donut chart
│   │   ├── lists-tables.css    Transaction rows, chips, tables
│   │   ├── modals.css          Pop-up forms
│   │   ├── credit-cards.css    Credit card tiles and their history table
│   │   ├── icons.css           Line icons and icon tiles
│   │   ├── user-switcher.css   User button
│   │   ├── settings.css        Settings panel
│   │   ├── calendar.css        Calendar popup
│   │   ├── sync.css            Sync window
│   │   └── mobile-nav.css      Phone menu (hamburger + drawer)
│   ├── utilities.css           Small helper classes (.hide, .ttl)
│   └── responsive.css          Phone / small screen rules (keep last)
└── js/
    ├── config/
    │   ├── constants.js        Default cards, payment types, category colors, tab titles
    │   └── icons.js            Icon drawings and the ic() helper
    ├── core/
    │   ├── state.js            Shared data and on-screen state
    │   ├── dom.js              $(), esc(), opts()
    │   ├── format.js           Money, dates, month names, ids
    │   ├── expense-helpers.js  Totals, payment check, labels
    │   └── storage.js          Saving and loading (browser + account storage)
    ├── render/
    │   ├── components.js       HTML for stat boxes and transaction rows
    │   ├── form-options.js     Keeps dropdowns up to date
    │   ├── dashboard.js        render(): draws the whole page
    │   └── views.js            Tab switching
    ├── sync/                   Sync between devices through a private GitHub repo (the Sync button)
    │   ├── github-api.js       Reads / writes the data file with the GitHub API
    │   ├── data-merge.js       Snapshot of your data, merge, put a snapshot back
    │   ├── sync-engine.js      When and how to sync (auto-sync, conflicts, status)
    │   └── sync-ui.js          The Sync window
    ├── settings/               Appearance settings (the Settings button)
    │   ├── defaults.js         Defaults, color presets, font list
    │   ├── store.js            Load / save / reset / presets / backup
    │   ├── apply.js            Turns settings into CSS variables on the page
    │   └── ui.js               The Settings menu itself
    ├── features/
    │   ├── theme.js            Dark / Light mode
    │   ├── categories.js       Expense categories
    │   ├── calendar.js         Calendar: pick a date, highlight days with transactions, filter the lists
    │   ├── mobile-nav.js       Phone menu: hamburger button and slide-in drawer
    │   ├── expense-form.js     Add expense form
    │   ├── loans.js            Loans, payments, payment history
    │   ├── cards.js            Credit cards, shared limits, due dates, history
    │   ├── users.js            Users
    │   ├── export-import.js    CSV download and JSON import
    │   └── global-events.js    Click/change handlers for buttons created while the page runs
    └── main.js                 Start-up (runs last)
```

## Where do I change...?

| I want to change | Edit |
|---|---|
| Colors, shadows, Dark/Light theme | `css/base/variables.css` |
| Font or text sizes | `css/base/typography.css` (font link is in `index.html`) |
| Page background / glow | `css/base/background.css`, `assets/img/background-swirl.svg` |
| Look of cards and the top bar | `css/components/glass.css` |
| Buttons / inputs / tabs | `buttons.css` / `forms.css` / `navigation.css` |
| Credit card tile look | `css/components/credit-cards.css` |
| Pop-up forms look | `css/components/modals.css` |
| Phone layout | `css/responsive.css` |
| Logo | `assets/img/logo.png` |
| Add a color preset or a font to the Settings menu | `js/settings/defaults.js` |
| Add a new Settings option | `js/settings/ui.js` (control) + `js/settings/apply.js` (what it does) + `css/base/variables.css` (CSS variable) |
| Text, labels, form fields | `index.html` |
| Default cards, payment types, category colors | `js/config/constants.js` |
| Icons | `js/config/icons.js` |
| Dashboard numbers and charts | `js/render/dashboard.js` |
| Add expense form | `js/features/expense-form.js` |
| Categories | `js/features/categories.js` |
| Sync between devices (GitHub) | `js/sync/` (engine: `sync-engine.js`, merge rules: `data-merge.js`) |
| Phone menu (hamburger, drawer items) | `index.html` (drawer buttons) + `js/features/mobile-nav.js` + `css/components/mobile-nav.css` |
| Calendar popup (highlights, date filter) | `js/features/calendar.js` + `css/components/calendar.css` |
| Loans (balance, payments, history, interest) | `js/features/loans.js` |
| Credit cards (limits, shared limit, due dates) | `js/features/cards.js` |
| Users | `js/features/users.js` |
| CSV download / import | `js/features/export-import.js` |
| How data is saved | `js/core/storage.js` |

## Phone menu

On screens up to 820 px wide the top tabs are replaced by a **hamburger button** (top-left). It opens a drawer that slides in from the left with
Dashboard, Transactions, Credit Cards, Loans, Add expense, Calendar, Sync, Settings and the Dark/Light switch. The active tab is highlighted.
The drawer closes with the X, a tap outside it, Escape, or after you choose an option. On larger screens nothing changes.
To add an item, add a button to the drawer in `index.html`: `data-v="tabname"` for a tab, or `data-mact="..."` for an action (list in `mobile-nav.js`).

## Calendar

The **Calendar** button (next to the month picker) opens a calendar.

* Days that have at least one transaction are highlighted. This comes from the real records, so it updates by itself when you add, change or delete a transaction.
* Pick a day to see only that day's transactions (Recent transactions and the Transactions tab). If there are none you see "No transactions found for this date."
* **Today** jumps to today. **Clear date** (in the popup or in the banner above the lists) shows all transactions again.
* Use the arrows, or the month and year lists, to move between months and years.

## Sync between your computer and phone (GitHub)

The website itself is just files, so your data is saved in each browser. To use the same data on several devices, press **Sync**
and connect to a **private** GitHub repository. The data lives in one file there (`expense-tracker-data.json`).

1. Create a private repository on GitHub (tick "Add a README"), for example `expense-data`.
2. Create a **fine-grained personal access token**: only that repository, permission **Contents = Read and write**.
3. Open your site, press **Sync**, enter `yourname/expense-data` and the token, press **Connect and sync**.
4. Do the same on your other device. Data from both is merged.

How it works: the site checks GitHub when it opens and when you return to it, and uploads a few seconds after every change.
If both devices changed things before syncing, everything from both is kept (an item deleted on one device can come back; delete it again).
The token is stored only in the browser (`et-sync`), never in the site files. Appearance settings are not synced.
Sync is switched off inside the Claude preview; it works on GitHub Pages or when you open the files yourself.

## Settings menu (change the look without editing code)

Press **Settings** in the top bar. A panel opens on the right and every change shows live.

* **Theme:** Dark / Light mode and ready-made presets (Copper Glow, Ocean, Emerald, Violet, Rose, Mono).
* **Colors:** accent, text, soft text, titles, card color and opacity, card border, buttons, good/warning colors, and the color of each expense category.
  Colors are saved separately for the Dark and the Light theme.
* **Background:** default, solid color, gradient, or your own image (upload or link) with dim, blur and fit options, plus the glow effect.
* **Text & Fonts:** font (Google Fonts, or any Google Font by name), text size, title weight.
* **Layout:** top menu bar or left sidebar, content width, spacing, corner roundness, button and menu bar shapes, glass blur, shadows.
* **Backup:** download your settings or load them from a file. **Reset all appearance settings** returns to the original look.

How it works: the CSS files read their colors, sizes and shapes from CSS variables (`css/base/variables.css`).
The Settings menu only changes those variables (`js/settings/apply.js`), so nothing is hard-coded and your data and calculations are never touched.
Settings are saved in this browser.

## Rules to keep it working

* **Order matters.** Styles and scripts are loaded in the order listed in `index.html`.
  CSS: later files can override earlier ones, so `responsive.css` stays last.
  JavaScript: each file may use what the files above it define, and `main.js` stays last.
* **Adding a new CSS or JS file:** create it, then add a `<link>` / `<script>` line for it in `index.html`
  (JS files go before `main.js`).
* Scripts are plain (not ES modules) so the site also works when you open `index.html` directly from your computer.

## Saved data (browser storage keys)

* `expense-tracker` : data of the first user ("Main")
* `et-u-<id>` : data of every other user
* `et-profiles` : list of users and which one is active
* `et-theme` : Dark or Light
* `et-settings` : everything saved from the Settings menu
* `et-sync` : the GitHub sync connection (repository, token, status)
