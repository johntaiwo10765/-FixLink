import { create } from 'zustand';
import { Wallet, Transaction } from '../types';
import { WalletService } from '../services/walletService';

interface WalletState {
  wallet: Wallet | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchWallet: (userId: string) => void;
  deposit: (userId: string, amount: number, description?: string) => Promise<boolean>;
  withdraw: (userId: string, amount: number) => Promise<boolean>;
  instantPay: (userId: string, amount: number) => Promise<boolean>;
  clearError: () => void;
}

export const useWalletStore = create<WalletState>((set) => ({
  wallet: null,
  isLoading: false,
  error: null,

  fetchWallet: (userId: string) => {
    set({ isLoading: true });
    const wallet = WalletService.getWallet(userId);
    set({ wallet, isLoading: false });
  },

  deposit: async (userId: string, amount: number, description?: string) => {
    set({ isLoading: true, error: null });
    
    const result = WalletService.deposit(userId, amount, description);
    
    if (result.success && result.wallet) {
      set({ wallet: result.wallet, isLoading: false });
      return true;
    } else {
      set({ error: result.error || 'Deposit failed', isLoading: false });
      return false;
    }
  },

  withdraw: async (userId: string, amount: number) => {
    set({ isLoading: true, error: null });
    
    const result = WalletService.withdraw(userId, amount);
    
    if (result.success && result.wallet) {
      set({ wallet: result.wallet, isLoading: false });
      return true;
    } else {
      set({ error: result.error || 'Withdrawal failed', isLoading: false });
      return false;
    }
  },

  instantPay: async (userId: string, amount: number) => {
    set({ isLoading: true, error: null });
    
    const result = await WalletService.instantPay(userId, amount);
    
    if (result.success && result.wallet) {
      set({ wallet: result.wallet, isLoading: false });
      return true;
    } else {
      set({ error: result.error || 'Instant pay failed', isLoading: false });
      return false;
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));
