# Spice Ledger — Node.js backend

A restaurant menu card that auto-calculates the bill (subtotal, auto-discount at ₹1000+, 5% GST, loyalty points) as items are added, plus a Kitchen/Order History view with status tracking.

## Folder structure
```
spice-ledger-node/
├─ server.js        ← Express server + all API routes + menu/order data
├─ package.json
└─ public/
   ├─ index.html
   ├─ style.css
   └─ app.js
```

## How to run (Windows / PowerShell)

1. Make sure Node.js is installed. Check with:
   ```
   node -v
   ```
   If that errors, install Node.js from https://nodejs.org (LTS version) first.

2. Open this folder in the terminal (VS Code terminal or PowerShell):
   ```
   cd path\to\spice-ledger-node
   ```

3. Install dependencies (only Express):
   ```
   npm install
   ```

4. Start the server:
   ```
   npm start
   ```

5. Open your browser to:
   ```
   http://localhost:3000
   ```

You should see the full menu, and adding items will auto-update the receipt on the right in real time.

## API endpoints (for reference)

| Method | Route                     | Purpose                                  |
|--------|---------------------------|-------------------------------------------|
| GET    | `/api/menu`                | Get the full menu                        |
| POST   | `/api/bill/preview`        | Auto-calculate a bill for items in cart   |
| POST   | `/api/orders`               | Place an order (saves it)                |
| GET    | `/api/orders`               | List all orders (Kitchen/History view)   |
| PATCH  | `/api/orders/:id/status`    | Update an order's status                 |
| GET    | `/api/menu/popular`         | Bonus: best-selling items                |

## Business rules (edit in `server.js`)

- **Auto-discount**: 10% off automatically applied once the subtotal reaches ₹1000 (`DISCOUNT_THRESHOLD`, `DISCOUNT_RATE`).
- **GST**: 5% tax applied after discount (`GST_RATE`).
- **Loyalty points**: 1 point per ₹50 spent (`LOYALTY_RUPEES_PER_POINT`).

## Data storage note

Right now menu items and orders live in memory (plain JS arrays in `server.js`), so **restarting the server resets everything** (orders disappear, timesOrdered counters reset). That's fine for development/demo. If you want data to persist, the next step is swapping the in-memory arrays for a real database (MySQL, SQLite, or MongoDB) — ask if you'd like that added.

## Ideas for further automation

- Persist to a real database (MySQL/SQLite) so orders survive restarts
- WebSocket push so the kitchen view updates live instead of needing a refresh
- "Best Seller" badge on the menu using the `/api/menu/popular` endpoint (already tracked, just needs a UI hook)
- SMS/WhatsApp order confirmation via Twilio
- QR-code per table that opens this page pre-filled with the table number
