// mobile/src/store/walletStore.ts
import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { api } from '../services/api';

interface Transaction {
  _id: string;
  type: 'fund' | 'withdraw' | 'rent_received' | 'investment' | 'earnings';
  amount: number;       // kobo
  description: string;
  reference: string;
  status: 'pending' | 'success' | 'failed';
  createdAt: string;
}

interface WalletState {
  balance:       number;
  earnings:      number;
  transactions:  Transaction[];
  loading:       boolean;
  fetchWallet:   () => Promise<void>;
  fundWallet:    (amountNaira: number) => Promise<{ authorizationUrl: string; reference: string }>;
  verifyFunding: (reference: string) => Promise<void>;
}

export const useWalletStore = create<WalletState>((set, get) => ({
  balance:      0,
  earnings:     0,
  transactions: [],
  loading:      false,

  async fetchWallet() {
    set({ loading: true });
    try {
      const { data } = await api.get('/wallet');
      set({
        balance:      data.balance,
        earnings:     data.earnings,
        transactions: data.transactions,
      });
    } finally {
      set({ loading: false });
    }
  },

  async fundWallet(amountNaira: number) {
    const amountKobo = amountNaira * 100;
    const { data } = await api.post('/wallet/fund/initialize', { amount: amountKobo });
    return { authorizationUrl: data.authorizationUrl, reference: data.reference };
  },

  async verifyFunding(reference: string) {
    await api.post('/wallet/fund/verify', { reference });
    // Refresh wallet state after successful funding
    await get().fetchWallet();
  },
}));
