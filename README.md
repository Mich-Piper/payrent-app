# PayRent — Real Estate Investment App

A full-featured mobile app for Nigerian landlords and real estate investors. Features a wallet system (fund, withdraw, view earnings), property listings, joint venture investments, tenant management, and real-time transaction history.

## Features

- **Wallet system** — fund wallet via Paystack, withdraw to any Nigerian bank, view balance
- **Property listings** — add/manage rental properties with photos, location, and yield data
- **Joint ventures** — invest fractionally in properties with other investors
- **Tenant management** — track tenants, lease expiry dates, and rent payment status
- **Push notifications** — rent due reminders, payment confirmations via Firebase
- **Transaction history** — real-time feed of all wallet activity
- **Investment dashboard** — total portfolio value, ROI tracking, earnings calendar

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native (Expo), TypeScript |
| State | Zustand + React Query |
| Backend | Node.js, Express |
| Database | MongoDB (Mongoose) |
| Payments | Paystack API (charge + transfer) |
| Push Notifications | Firebase Cloud Messaging |
| File Storage | Cloudinary (property images) |
| Deployment | Railway (API), Expo EAS (app builds) |

## Project Structure

```
payrent-app/
├── mobile/                          # React Native (Expo)
│   ├── app/
│   │   ├── (tabs)/
│   │   │   ├── index.tsx            # Home / wallet overview
│   │   │   ├── properties.tsx       # Property listings
│   │   │   ├── investments.tsx      # Joint ventures + portfolio
│   │   │   └── profile.tsx
│   │   ├── wallet/
│   │   │   ├── fund.tsx             # Fund wallet screen
│   │   │   ├── withdraw.tsx         # Withdraw screen
│   │   │   └── transactions.tsx     # Transaction history
│   │   ├── properties/
│   │   │   ├── [id].tsx             # Property detail
│   │   │   └── add.tsx              # Add new property
│   │   └── tenants/
│   │       ├── index.tsx            # Tenant list
│   │       └── [id].tsx             # Tenant detail
│   ├── components/
│   │   ├── WalletCard.tsx
│   │   ├── PropertyCard.tsx
│   │   ├── TransactionItem.tsx
│   │   └── PaystackWebView.tsx      # Embedded Paystack checkout
│   ├── hooks/
│   │   ├── useWallet.ts
│   │   └── useProperties.ts
│   └── store/
│       ├── authStore.ts
│       └── walletStore.ts
├── server/                          # Node.js API
│   ├── routes/
│   │   ├── wallet.ts                # Fund, withdraw, balance
│   │   ├── properties.ts            # CRUD + image upload
│   │   ├── investments.ts           # Joint venture management
│   │   ├── tenants.ts
│   │   └── notifications.ts         # FCM push notification sender
│   ├── models/
│   │   ├── User.ts
│   │   ├── Wallet.ts
│   │   ├── Property.ts
│   │   ├── Investment.ts
│   │   └── Transaction.ts
│   └── services/
│       ├── paystack.ts              # Paystack charge + transfer wrapper
│       └── fcm.ts                   # Firebase Admin SDK push
└── docker-compose.yml
```

## Getting Started

```bash
git clone https://github.com/michelllepiper/payrent-app.git
cd payrent-app

# Start the API
cd server
npm install
cp .env.example .env
npm run dev           # API on :4000

# Start the mobile app (in another terminal)
cd ../mobile
npm install
npx expo start        # Scan QR with Expo Go app
```

### Environment Variables (server/.env)

```env
MONGODB_URI=mongodb+srv://...
JWT_SECRET=...
PAYSTACK_SECRET_KEY=sk_live_...
PAYSTACK_PUBLIC_KEY=pk_live_...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
FIREBASE_SERVICE_ACCOUNT=<base64-encoded JSON>
PORT=4000
```

## Key Code: Wallet Funding Flow

```typescript
// server/routes/wallet.ts — POST /wallet/fund/initialize
router.post('/fund/initialize', authenticate, async (req, res) => {
  const { amount } = req.body;   // amount in kobo (₦100 = 10000)
  const user = req.user;

  const reference = `PRWLT-${Date.now()}-${user.id.slice(-6)}`;

  // Create pending transaction
  await Transaction.create({
    user: user.id, type: 'fund', amount, reference, status: 'pending',
  });

  // Initialize Paystack charge
  const result = await paystack.initializeTransaction({
    email: user.email,
    amount,
    reference,
    callback_url: `${process.env.APP_SCHEME}://wallet/fund/callback`,
  });

  res.json({ authorizationUrl: result.data.authorization_url, reference });
});

// POST /wallet/fund/verify  (called after Paystack redirect)
router.post('/fund/verify', authenticate, async (req, res) => {
  const { reference } = req.body;
  const verification = await paystack.verifyTransaction(reference);

  if (verification.data.status !== 'success') {
    return res.status(400).json({ error: 'Payment not successful' });
  }

  const session = await mongoose.startSession();
  await session.withTransaction(async () => {
    await Transaction.findOneAndUpdate(
      { reference }, { status: 'success' }, { session }
    );
    await Wallet.findOneAndUpdate(
      { user: req.user.id },
      { $inc: { balance: verification.data.amount } },
      { session }
    );
  });

  res.json({ message: 'Wallet funded successfully' });
});
```

## Screenshots / Preview

The frontend demo preview shows the mobile UI in a device frame. To see it locally, open `index.html` in your browser.

---

Built by [Michelle Piper](https://github.com/michelllepiper)
