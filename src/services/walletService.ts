import { Wallet, Transaction, TransactionType } from '../types';
import { StorageService, STORAGE_KEYS } from '../utils/storage';
import { v4 as uuidv4 } from 'uuid';

export class WalletService {
  static getAllWallets(): Wallet[] {
    return StorageService.get<Wallet[]>(STORAGE_KEYS.WALLETS) || [];
  }

  static getWallet(userId: string): Wallet | null {
    const wallets = this.getAllWallets();
    return wallets.find((wallet) => wallet.userId === userId) || null;
  }

  static createWallet(userId: string): Wallet {
    const existingWallet = this.getWallet(userId);
    if (existingWallet) {
      return existingWallet;
    }

    const newWallet: Wallet = {
      userId,
      balance: 0,
      escrowBalance: 0,
      transactions: [],
    };

    const wallets = this.getAllWallets();
    wallets.push(newWallet);
    StorageService.set(STORAGE_KEYS.WALLETS, wallets);

    return newWallet;
  }

  static deposit(userId: string, amount: number, description: string = 'Deposit to wallet'): { success: boolean; wallet?: Wallet; error?: string } {
    if (amount <= 0) {
      return { success: false, error: 'Deposit amount must be greater than zero.' };
    }

    const wallet = this.getWallet(userId);
    if (!wallet) {
      return { success: false, error: 'Wallet not found.' };
    }

    const transaction: Transaction = {
      id: uuidv4(),
      userId,
      type: TransactionType.DEPOSIT,
      amount,
      description,
      createdAt: new Date(),
    };

    wallet.balance += amount;
    wallet.transactions.push(transaction);

    this.updateWallet(wallet);

    return { success: true, wallet };
  }

  static withdraw(userId: string, amount: number): { success: boolean; wallet?: Wallet; error?: string } {
    if (amount <= 0) {
      return { success: false, error: 'Withdrawal amount must be greater than zero.' };
    }

    const wallet = this.getWallet(userId);
    if (!wallet) {
      return { success: false, error: 'Wallet not found.' };
    }

    if (wallet.balance < amount) {
      return { success: false, error: 'Oops! You don\'t have enough funds. Please add money to your wallet.' };
    }

    const transaction: Transaction = {
      id: uuidv4(),
      userId,
      type: TransactionType.WITHDRAWAL,
      amount: -amount,
      description: 'Standard withdrawal (24-48 hours)',
      createdAt: new Date(),
    };

    wallet.balance -= amount;
    wallet.transactions.push(transaction);

    this.updateWallet(wallet);

    return { success: true, wallet };
  }

  static async instantPay(userId: string, amount: number): Promise<{ success: boolean; wallet?: Wallet; error?: string }> {
    if (amount <= 0) {
      return { success: false, error: 'Withdrawal amount must be greater than zero.' };
    }

    // Check if user is premium
    const { UserService } = await import('./userService');
    const user = UserService.getUserById(userId);

    if (!user?.isPremium) {
      return { success: false, error: 'This feature is for premium members. Upgrade to unlock Instant Pay!' };
    }

    const wallet = this.getWallet(userId);
    if (!wallet) {
      return { success: false, error: 'Wallet not found.' };
    }

    // Calculate 1% fee
    const fee = amount * 0.01;
    const totalDeduction = amount + fee;

    if (wallet.balance < totalDeduction) {
      return { success: false, error: 'Oops! You don\'t have enough funds to cover the withdrawal and 1% instant pay fee.' };
    }

    // Create transactions
    const withdrawalTransaction: Transaction = {
      id: uuidv4(),
      userId,
      type: TransactionType.WITHDRAWAL,
      amount: -amount,
      description: 'Instant Pay withdrawal',
      createdAt: new Date(),
    };

    const feeTransaction: Transaction = {
      id: uuidv4(),
      userId,
      type: TransactionType.INSTANT_PAY_FEE,
      amount: -fee,
      description: 'Instant Pay fee (1%)',
      createdAt: new Date(),
    };

    wallet.balance -= totalDeduction;
    wallet.transactions.push(withdrawalTransaction, feeTransaction);

    this.updateWallet(wallet);

    return { success: true, wallet };
  }

  static transferToEscrow(userId: string, amount: number, jobId: string): { success: boolean; wallet?: Wallet; error?: string } {
    if (amount <= 0) {
      return { success: false, error: 'Transfer amount must be greater than zero.' };
    }

    const wallet = this.getWallet(userId);
    if (!wallet) {
      return { success: false, error: 'Wallet not found.' };
    }

    if (wallet.balance < amount) {
      return { success: false, error: 'Oops! You don\'t have enough funds. Please add money to your wallet.' };
    }

    const transaction: Transaction = {
      id: uuidv4(),
      userId,
      type: TransactionType.ESCROW_LOCK,
      amount: -amount,
      description: 'Payment locked in escrow',
      relatedJobId: jobId,
      createdAt: new Date(),
    };

    wallet.balance -= amount;
    wallet.escrowBalance += amount;
    wallet.transactions.push(transaction);

    this.updateWallet(wallet);

    return { success: true, wallet };
  }

  static receiveFromEscrow(userId: string, amount: number, jobId: string, serviceFee: number): { success: boolean; wallet?: Wallet; error?: string } {
    const wallet = this.getWallet(userId);
    if (!wallet) {
      return { success: false, error: 'Wallet not found.' };
    }

    const netAmount = amount - serviceFee;

    const releaseTransaction: Transaction = {
      id: uuidv4(),
      userId,
      type: TransactionType.ESCROW_RELEASE,
      amount: netAmount,
      description: 'Payment received from escrow',
      relatedJobId: jobId,
      createdAt: new Date(),
    };

    const feeTransaction: Transaction = {
      id: uuidv4(),
      userId,
      type: TransactionType.SERVICE_FEE,
      amount: -serviceFee,
      description: 'SkillMate service fee (10%)',
      relatedJobId: jobId,
      createdAt: new Date(),
    };

    wallet.balance += netAmount;
    wallet.transactions.push(releaseTransaction, feeTransaction);

    this.updateWallet(wallet);

    return { success: true, wallet };
  }

  static releaseEscrow(clientId: string, amount: number): { success: boolean; wallet?: Wallet; error?: string } {
    const wallet = this.getWallet(clientId);
    if (!wallet) {
      return { success: false, error: 'Wallet not found.' };
    }

    if (wallet.escrowBalance < amount) {
      return { success: false, error: 'Insufficient escrow balance.' };
    }

    wallet.escrowBalance -= amount;
    this.updateWallet(wallet);

    return { success: true, wallet };
  }

  static getTransactions(userId: string): Transaction[] {
    const wallet = this.getWallet(userId);
    return wallet?.transactions || [];
  }

  private static updateWallet(wallet: Wallet): void {
    const wallets = this.getAllWallets();
    const index = wallets.findIndex((w) => w.userId === wallet.userId);

    if (index !== -1) {
      wallets[index] = wallet;
      StorageService.set(STORAGE_KEYS.WALLETS, wallets);
    }
  }
}
