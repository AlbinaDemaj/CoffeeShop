# Corretto: coffee bar, order ahead

![Corretto preview](preview.webp)

**Live:** https://startling-entremet-906389.netlify.app/

An order-ahead web app for a two-café specialty coffee bar. It is built with React, Vite, Tailwind CSS, React Router and Framer Motion. Data is kept in `localStorage` and syncs between tabs, so the barista queue updates live while a customer orders in another tab.

## For customers

- **Drink customiser** with a live price:
  - size or shot;
  - milk (oat, almond, soy, lactose-free);
  - extra shots and up to two syrups;
  - sweetness, temperature or ice, and toppings.
  
  Lines in the bag can be edited, and any drink can be saved as a favourite.
- **Pickup from either café**:
  - ASAP, with a wait estimate based on the current queue and busy mode;
  - or a scheduled 10-minute slot within that café's opening hours (tomorrow if it is closed now).
- **Checkout options**:
  - pay now or at the counter;
  - tip of 10, 15 or 20%;
  - bring-your-own-cup discount;
  - a note for the barista.
- **Live ticket**: shows the order number, a filling cup animation and the steps received → being made → ready on the shelf → collected. A banner across the site tracks the active order.
- **Stamp card**: 1 stamp per drink, and the 10th drink is free (the most expensive drink in the order). It also shows a stamp history and gives a bonus stamp for joining the newsletter.
- **My orders**: "order again", favourites and "your usual".
- **Beans to go**, with bag size and grind options, plus cups and mugs.
- **Locations page**: opening hours, live open/closed status and wait times.

## Barista station (`#/admin`, demo PIN `4826`)

- **Live queue** per café, in New, Brewing and On the shelf columns:
  - each ticket shows the full customisation, notes, own-cup flag and payment status;
  - late orders are flagged.
- **Café controls**: busy mode adds 10 minutes to new orders, and online ordering can be paused.
- **Today**: orders, drinks, revenue, tips, average time to ready, orders by hour, top items and the milk mix.
- **Menu**: mark items sold out and edit prices. Changes show on the site immediately.
- Order history, inbox and sample data.

## Run locally

```bash
npm run setup   # install dependencies in app/
npm run dev     # http://localhost:5173
npm run build   # writes the site to the repository root
```

The built site sits in the repository root, so Netlify (`netlify.toml`) and GitHub Pages can both publish it as-is.

Demo project: orders and payments are simulated (card 4242 4242 4242 4242).
