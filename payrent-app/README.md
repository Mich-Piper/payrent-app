# PayRent — Real Estate Investment App

Full-featured mobile app for Nigerian landlords and real estate investors. Wallet system, property listings, joint venture investments, tenant management, and real-time transaction history.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native (Expo), TypeScript |
| State | Zustand + TanStack Query |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB (Mongoose) |
| Payments | Paystack (charge + transfer API) |
| Push Notifications | Firebase Cloud Messaging |
| Media | Cloudinary |
| Build | Expo EAS |

## Project Structure

```
payrent-app/
├── mobile/
│   ├── src/
│   │   ├── screens/
│   │   │   ├── HomeScreen.tsx        # Wallet card + services + properties
│   │   │   ├── FundWalletScreen.tsx  # Paystack WebView checkout
│   │   │   ├── WithdrawScreen.tsx    # Bank transfer withdrawal
│   │   │   ├── PropertiesScreen.tsx  # Property listings
│   │   │   └── TenantsScreen.tsx     # Tenant management
│   │   ├── store/
│   │   │   └── walletStore.ts        # Zustand wallet state
│   │   └── services/
│   │       └── api.ts                # Axios instance with JWT interceptor
│   └── package.json
├── server/
│   ├── src/
│   │   ├── index.ts
│   │   ├── routes/
│   │   │   ├── wallet.ts             # fund, withdraw, verify, balance
│   │   │   ├── properties.ts         # CRUD + image upload
│   │   │   ├── investments.ts        # Joint venture management
│   │   │   └── tenants.ts
│   │   ├── models/
│   │   │   ├── Wallet.ts
│   │   │   ├── Property.ts
│   │   │   └── User.ts
│   │   └── middleware/auth.ts
│   └── package.json
└── .env.example
```

## Quick Start

```bash
git clone https://github.com/michelllepiper/payrent-app.git
cd payrent-app

# Start API
cd server && npm install
cp ../.env.example .env  # fill in your credentials
npm run dev              # API on :4000

# Run mobile app (new terminal)
cd ../mobile && npm install
npx expo start           # scan QR with Expo Go
```

## Key Features

- **Wallet** — fund via Paystack WebView, withdraw to any Nigerian bank via transfer API
- **Properties** — add listings with photos (Cloudinary), track availability and lease dates
- **Joint Ventures** — fractional investment with co-investors, earnings split on-chain
- **Tenants** — link tenants to properties, track rent due dates, send push reminders
- **Transactions** — full history with type badges (fund / withdraw / rent / investment)

---
Built by [Michelle Piper](https://github.com/michelllepiper)
