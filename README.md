# CROP WATCH – Bukidnon Agricultural Market Price Monitoring System

Crop Watch is a full-stack agricultural market price monitoring and posting system built for farmers, market vendors, consumers, and administrators in **Bukidnon, Philippines**. It focuses exclusively on **Vegetables, Rice, Corn, Carrots, and Bananas** across Bukidnon public markets.

## Running Locally in Visual Studio Code

1. Open the project folder in Visual Studio Code.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the full-stack development server (Express API + Vite React frontend on port 3000):
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` in your browser.

## Project Structure

- `server.ts` — Express API server, role-based access middleware, image upload endpoint (`/api/upload`), and Vite middleware.
- `server/auth.ts` — `scrypt` salted password hashing and HMAC-SHA256 session token verification.
- `server/db.ts` & `server/seed.ts` — Persistent JSON database (`data/cropwatch-db.json`) seeded with Bukidnon markets, products, sample `DEMO DATA` prices, and historical chart records.
- `src/context/CropWatchContext.tsx` — Client state, authentication context, and page router.
- `src/pages/` — All 13 application pages (Home, About, Login, Register, Admin Dashboard, User Dashboard, Product Management, Market Prices, Market Locations, Price Analytics, Price History, User Profile, Contact).
- `src/components/` — Reusable UI components including the Chart.js wrapper (`ChartCanvas.tsx`), responsive sidebar shell (`AppShell.tsx`), and product modal (`ProductDetailModal.tsx`).

## Data Verification Policy

- Sample Philippine peso (`₱`) prices included for demonstration are clearly labeled **`DEMO DATA`**.
- Only prices entered, updated, or approved by an authorized Crop Watch administrator with confirmation display as **`VERIFIED CURRENT MARKET PRICE`**.

## Optional Firebase Setup Instructions

By default, Crop Watch runs out-of-the-box using the built-in Express persistent database and `scrypt` authentication so no external cloud setup is required. If you wish to connect your own Firebase project later:

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** (Email/Password or Google provider) and **Cloud Firestore**.
3. Install the Firebase SDK:
   ```bash
   npm install firebase
   ```
4. Create `src/firebase.ts` with your Firebase Web App config (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`) and configure Firestore security rules restricting writes on `products`, `markets`, `categories`, and `marketPrices` to administrator accounts.
