// server/routes/auth.ts
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import User from '../models/User';
import Wallet from '../models/Wallet';

const router = Router();

const RegisterSchema = z.object({
  name:     z.string().min(2),
  email:    z.string().email(),
  password: z.string().min(8),
  phone:    z.string().min(10),
});

function signTokens(userId: string, email: string) {
  const access = jwt.sign(
    { sub: userId, email },
    process.env.JWT_SECRET!,
    { expiresIn: '15m' }
  );
  const refresh = jwt.sign(
    { sub: userId, email },
    process.env.JWT_SECRET!,
    { expiresIn: '30d' }
  );
  return { access, refresh };
}

// POST /auth/register
router.post('/register', async (req, res) => {
  const parsed = RegisterSchema.safeParse(req.body);
  if (!parsed.success) return res.status(422).json({ error: parsed.error.flatten() });

  const { name, email, password, phone } = parsed.data;

  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ error: 'Email already registered' });

  const user = await User.create({ name, email, passwordHash: password, phone });
  await Wallet.create({ user: user._id, balance: 0, earnings: 0 });

  const tokens = signTokens(String(user._id), email);
  res.status(201).json({ ...tokens, user: { id: user._id, name, email } });
});

// POST /auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const tokens = signTokens(String(user._id), email);
  res.json({ ...tokens, user: { id: user._id, name: user.name, email } });
});

// POST /auth/refresh
router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body;
  try {
    const payload = jwt.verify(refreshToken, process.env.JWT_SECRET!) as any;
    const tokens  = signTokens(payload.sub, payload.email);
    res.json(tokens);
  } catch {
    res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
});

export default router;
