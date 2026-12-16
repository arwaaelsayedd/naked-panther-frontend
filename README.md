# Naked Panther: frontend

The website of Naked Panther, an online store for men's and women's clothes.
Built with Angular 22, Tailwind CSS, signals and server-side rendering (SSR).

The API is in [naked-panther-backend](https://github.com/arwaaelsayedd/naked-panther-backend).

## What is inside

- **Store:** home, products with filters, product details with reviews, cart with price change warnings, checkout, profile, FAQ and contact
- **Dashboard:** products, categories, orders, reviews, messages, users, page content and a sales report with charts

## Run it

You need Node.js 22.22.3 or newer, or 24.15 or newer. Start the backend first. Then:

```
npm install
npm start
```

Open http://localhost:4200. An admin account goes to the dashboard (`/admin`).

## Putting it online

1. Write the real API addresses in `src/environments/environment.ts`.
2. Add your domain to `security.allowedHosts` in `angular.json`. Without this the website answers 400.
3. Run `npm run build`, then `npm run serve:ssr`.
