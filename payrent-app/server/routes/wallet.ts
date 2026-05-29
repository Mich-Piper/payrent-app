// server/routes/wallet.ts
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import Wallet from '../models/Wallet';
import { initializeTransaction, verifyTransaction } from '../services/paystack';
import mongoose from 'mongoose';

const router = Router();

// GET /wallet
router.get('/', authenticate, async (req, res) => {
  const wallet = await Wallet.getOrCreate(req.user.id);
  res.json({
    balance:      wallet.balance,
    earnings:     wallet.earnings,
    transactions: wallet.transactions
      .filter(t => t.status === 'success')
      .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 20),
  });
});

// POST /wallet/fund/initialize
router.post('/fund/initialize', authenticate, async (req, res) => {
  const { amount } = req.body;   // kobo

  if (!amount || amount < 10_000) {
    return res.status(400).json({ error: 'Minimum funding amount is ₦100' });
  }

  const reference = `PRWLT-${Date.now()}-${req.user.id.slice(-5)}`;

  await Wallet.findOneAndUpdate(
    { user: req.user.id },
    {
      $push: {
        transactions: {
          type:        'fund',
          amount,
          reference,
          description: `Wallet funding — ₦${(amount / 100).toLocaleString()}`,
          status:      'pending',
        },
      },
    },
    { upsert: true }
  );

  const result = await initializeTransaction({
    email:        req.user.email,
    amount,
    reference,
    callback_url: `${process.env.APP_DEEP_LINK}://wallet/fund/callback`,
  });

  res.json({ authorizationUrl: result.authorization_url, reference });
});

// POST /wallet/fund/verify
router.post('/fund/verify', authenticate, async (req, res) => {
  const { reference } = req.body;
  const verification  = await verifyTransaction(reference);

  if (verification.data.status !== 'success') {
    return res.status(400).json({ error: 'Payment not confirmed by Paystack' });
  }

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await Wallet.findOneAndUpdate(
        { user: req.user.id, 'transactions.reference': reference },
        { $set: { 'transactions.$.status': 'success' } },
        { session }
      );
      await Wallet.findOneAndUpdate(
        { user: req.user.id },
        { $inc: { balance: verification.data.amount } },
        { session }
      );
    });
  } finally {
    await session.endSession();
  }

  res.json({ message: 'Wallet funded successfully' });
});

// POST /wallet/withdraw
router.post('/withdraw', authenticate, async (req, res) => {
  const { amount, bankCode, accountNumber } = req.body;

  const wallet = await Wallet.findOne({ user: req.user.id });
  if (!wallet || wallet.balance < amount) {
    return res.status(400).json({ error: 'Insufficient wallet balance' });
  }

  // Paystack transfer recipient + transfer
  // (full implementation uses Paystack Transfer API)
  const reference = `PRWDW-${Date.now()}-${req.user.id.slice(-5)}`;

  const session = await mongoose.startSession();
  await session.withTransaction(async () => {
    await Wallet.findOneAndUpdate(
      { user: req.user.id },
      {
        $inc: { balance: -amount },
        $push: {
          transactions: {
            type: 'withdraw', amount, reference,
            description: `Withdrawal to ****${accountNumber.slice(-4)}`,
            status: 'pending',
          },
        },
      },
      { session }
    );
  });
  await session.endSession();

  res.json({ reference, message: 'Withdrawal initiated. Funds arrive within 1 business day.' });
});

export default router;
