import React, { useEffect, useState } from 'react';
import { Wallet as WalletIcon, Plus, ArrowDownLeft, Clock } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import { useAuthStore } from '../../store/authStore';
import { useWalletStore } from '../../store/walletStore';
import { TransactionType } from '../../types';

export const Wallet: React.FC = () => {
  const { user } = useAuthStore();
  const { wallet, fetchWallet, deposit } = useWalletStore();
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [depositAmount, setDepositAmount] = useState('');

  useEffect(() => {
    if (user) {
      fetchWallet(user.id);
    }
  }, [user, fetchWallet]);

  const handleDeposit = async () => {
    if (!user || !depositAmount) return;
    const amount = Number(depositAmount);
    if (amount < 1000) {
      alert('Minimum deposit is ₦1,000');
      return;
    }
    const success = await deposit(user.id, amount, 'Wallet deposit');
    if (success) {
      setDepositAmount('');
      setIsDepositModalOpen(false);
    }
  };

  const getTransactionIcon = (type: TransactionType) => {
    switch (type) {
      case TransactionType.DEPOSIT:
        return <Plus className="w-5 h-5 text-accent" />;
      case TransactionType.WITHDRAWAL:
      case TransactionType.INSTANT_PAY_FEE:
        return <ArrowDownLeft className="w-5 h-5 text-error" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-heading font-bold text-gray-800 mb-2">Wallet</h1>
        <p className="text-gray-600">Manage your funds and transactions</p>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-br from-primary to-primary-dark text-white">
          <div className="flex items-center justify-between mb-4">
            <WalletIcon className="w-8 h-8" />
            <Button
              size="sm"
              variant="outline"
              className="bg-white bg-opacity-20 border-white text-white hover:bg-white hover:text-primary"
              onClick={() => setIsDepositModalOpen(true)}
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Funds
            </Button>
          </div>
          <p className="text-sm opacity-90 mb-2">Available Balance</p>
          <p className="text-4xl font-bold">₦{wallet?.balance.toLocaleString() || 0}</p>
        </Card>

        <Card>
          <div className="flex items-center space-x-4">
            <div className="p-4 bg-warning bg-opacity-10 rounded-xl">
              <Clock className="w-8 h-8 text-warning" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Escrow Balance</p>
              <p className="text-3xl font-bold text-gray-800">
                ₦{wallet?.escrowBalance.toLocaleString() || 0}
              </p>
              <p className="text-xs text-gray-500 mt-1">Funds locked in active jobs</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Transaction History */}
      <Card>
        <h2 className="text-2xl font-heading font-bold text-gray-800 mb-6">
          Transaction History
        </h2>

        {!wallet || wallet.transactions.length === 0 ? (
          <div className="text-center py-12">
            <WalletIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No transactions yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {wallet.transactions
              .slice()
              .reverse()
              .map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-white rounded-lg">{getTransactionIcon(transaction.type)}</div>
                    <div>
                      <p className="font-medium text-gray-800">{transaction.description}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(transaction.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p
                      className={`font-bold ${
                        transaction.amount > 0 ? 'text-accent' : 'text-error'
                      }`}
                    >
                      {transaction.amount > 0 ? '+' : ''}₦{Math.abs(transaction.amount).toLocaleString()}
                    </p>
                    <Badge variant={transaction.amount > 0 ? 'success' : 'secondary'} size="sm">
                      {transaction.type.replace('_', ' ')}
                    </Badge>
                  </div>
                </div>
              ))}
          </div>
        )}
      </Card>

      {/* Deposit Modal */}
      <Modal
        isOpen={isDepositModalOpen}
        onClose={() => setIsDepositModalOpen(false)}
        title="Add Funds"
      >
        <div className="space-y-6">
          <Input
            label="Amount (₦)"
            type="number"
            value={depositAmount}
            onChange={(e) => setDepositAmount(e.target.value)}
            placeholder="Enter amount"
            helperText="Minimum deposit: ₦1,000"
          />
          <div className="flex gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDepositModalOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button onClick={handleDeposit} className="flex-1">
              Deposit
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
