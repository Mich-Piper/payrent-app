// server/src/index.ts
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import walletRoutes     from './routes/wallet';
import propertyRoutes   from './routes/properties';
import tenantRoutes     from './routes/tenants';
import investmentRoutes from './routes/investments';
import authRoutes       from './routes/auth';
import { authenticate } from './middleware/auth';

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

app.use('/api/auth',        authRoutes);
app.use('/api/wallet',      authenticate, walletRoutes);
app.use('/api/properties',  authenticate, propertyRoutes);
app.use('/api/tenants',     authenticate, tenantRoutes);
app.use('/api/investments', authenticate, investmentRoutes);

app.get('/health', (_, res) => res.json({ status: 'ok' }));

mongoose
  .connect(process.env.MONGODB_URI!)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(process.env.PORT || 4000, () =>
      console.log(`PayRent API running on :${process.env.PORT || 4000}`)
    );
  })
  .catch((err) => { console.error('DB connection failed:', err); process.exit(1); });
