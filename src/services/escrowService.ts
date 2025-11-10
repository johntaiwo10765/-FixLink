import { Escrow, EscrowStatus } from '../types';
import { StorageService, STORAGE_KEYS } from '../utils/storage';
import { WalletService } from './walletService';
import { v4 as uuidv4 } from 'uuid';

const SERVICE_FEE_PERCENT = 0.10; // 10%

export class EscrowService {
  static getAllEscrows(): Escrow[] {
    return StorageService.get<Escrow[]>(STORAGE_KEYS.ESCROWS) || [];
  }

  static getEscrowById(id: string): Escrow | null {
    const escrows = this.getAllEscrows();
    return escrows.find((escrow) => escrow.id === id) || null;
  }

  static getEscrowByJobId(jobId: string): Escrow | null {
    const escrows = this.getAllEscrows();
    return escrows.find((escrow) => escrow.jobId === jobId) || null;
  }

  static lockFunds(
    jobId: string,
    clientId: string,
    handymanId: string,
    amount: number
  ): { success: boolean; escrow?: Escrow; error?: string } {
    // Check if escrow already exists for this job
    const existingEscrow = this.getEscrowByJobId(jobId);
    if (existingEscrow) {
      return { success: false, error: 'Escrow already exists for this job.' };
    }

    // Transfer funds from client wallet to escrow
    const transferResult = WalletService.transferToEscrow(clientId, amount, jobId);
    if (!transferResult.success) {
      return { success: false, error: transferResult.error };
    }

    // Create escrow record
    const newEscrow: Escrow = {
      id: uuidv4(),
      jobId,
      clientId,
      handymanId,
      amount,
      status: EscrowStatus.LOCKED,
      lockedAt: new Date(),
    };

    const escrows = this.getAllEscrows();
    escrows.push(newEscrow);
    StorageService.set(STORAGE_KEYS.ESCROWS, escrows);

    return { success: true, escrow: newEscrow };
  }

  static releaseFunds(escrowId: string): { success: boolean; handymanAmount: number; serviceFee: number; error?: string } {
    const escrow = this.getEscrowById(escrowId);
    if (!escrow) {
      return { success: false, handymanAmount: 0, serviceFee: 0, error: 'Escrow not found.' };
    }

    if (escrow.status !== EscrowStatus.LOCKED) {
      return { success: false, handymanAmount: 0, serviceFee: 0, error: 'Escrow is not in locked status.' };
    }

    // Calculate service fee (10%)
    const serviceFee = this.calculateServiceFee(escrow.amount);
    const handymanAmount = escrow.amount - serviceFee;

    // Release escrow from client wallet
    const releaseResult = WalletService.releaseEscrow(escrow.clientId, escrow.amount);
    if (!releaseResult.success) {
      return { success: false, handymanAmount: 0, serviceFee: 0, error: releaseResult.error };
    }

    // Transfer to handyman wallet (minus service fee)
    const receiveResult = WalletService.receiveFromEscrow(escrow.handymanId, escrow.amount, escrow.jobId, serviceFee);
    if (!receiveResult.success) {
      return { success: false, handymanAmount: 0, serviceFee: 0, error: receiveResult.error };
    }

    // Update escrow status
    escrow.status = EscrowStatus.RELEASED;
    escrow.releasedAt = new Date();
    this.updateEscrow(escrow);

    return { success: true, handymanAmount, serviceFee };
  }

  static disputeEscrow(escrowId: string, reportedBy: string, reason: string): { success: boolean; escrow?: Escrow; error?: string } {
    const escrow = this.getEscrowById(escrowId);
    if (!escrow) {
      return { success: false, error: 'Escrow not found.' };
    }

    if (escrow.status !== EscrowStatus.LOCKED) {
      return { success: false, error: 'Can only dispute locked escrows.' };
    }

    escrow.status = EscrowStatus.DISPUTED;
    escrow.disputedBy = reportedBy;
    escrow.disputeReason = reason;
    this.updateEscrow(escrow);

    return { success: true, escrow };
  }

  static refundEscrow(escrowId: string): { success: boolean; error?: string } {
    const escrow = this.getEscrowById(escrowId);
    if (!escrow) {
      return { success: false, error: 'Escrow not found.' };
    }

    if (escrow.status !== EscrowStatus.DISPUTED && escrow.status !== EscrowStatus.LOCKED) {
      return { success: false, error: 'Can only refund disputed or locked escrows.' };
    }

    // Release escrow from client wallet
    const releaseResult = WalletService.releaseEscrow(escrow.clientId, escrow.amount);
    if (!releaseResult.success) {
      return { success: false, error: releaseResult.error };
    }

    // Return funds to client
    const depositResult = WalletService.deposit(escrow.clientId, escrow.amount, 'Escrow refund');
    if (!depositResult.success) {
      return { success: false, error: depositResult.error };
    }

    // Update escrow status
    escrow.status = EscrowStatus.REFUNDED;
    escrow.releasedAt = new Date();
    this.updateEscrow(escrow);

    return { success: true };
  }

  static resolveDispute(escrowId: string, releaseToHandyman: boolean): { success: boolean; error?: string } {
    if (releaseToHandyman) {
      const result = this.releaseFunds(escrowId);
      return { success: result.success, error: result.error };
    } else {
      return this.refundEscrow(escrowId);
    }
  }

  static calculateServiceFee(amount: number): number {
    return Math.round(amount * SERVICE_FEE_PERCENT);
  }

  private static updateEscrow(escrow: Escrow): void {
    const escrows = this.getAllEscrows();
    const index = escrows.findIndex((e) => e.id === escrow.id);

    if (index !== -1) {
      escrows[index] = escrow;
      StorageService.set(STORAGE_KEYS.ESCROWS, escrows);
    }
  }
}
