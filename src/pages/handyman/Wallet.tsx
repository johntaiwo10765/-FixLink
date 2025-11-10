import React, { useEffect, useState } from 'react';
import { Wallet as WalletIcon, ArrowDownLeft, Zap } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { useAuthStore } from '../../store/authStore';
import { useWalletStore } from '../../store/walletStore';
import { TransactionType } from '../../types';
import { Link } from 'react-router-dom';

export const Wallet: React.FC = () => {
  const { user } = useAuthStore();
  const { wallet, fetchWallet, withdraw, instantPay } = useWalletStore();
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [useInstantPay, setUseInstantPay] = useState(false);

  useEffect(() => {
    if (user) {
      fetchWallet(user.id);
    }
  }, [user, fetchWallet]);

  const handleWithdraw = async () => {
    if (!user || !withdrawAmount) return;
    const amount = Number(withdrawAmount);
    if (amount < 1000) {
      alert('Minimum withdrawal is ₦1,000');
      return;
    }

    let success;
    if (useInstantPay) {
      success = await instantPay(user.id, amount);
    } else {
      success = await withdraw(user.id, amount);
    }

    if (success) {
      setWithdrawAmount('');
      setIsWithdrawModalOpen(false);
      setUseInstantPay(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-heading font-bold text-gray-800 mb-2">Wallet</h1>
        <p className="text-gray-600">Manage your earnings and withdrawals</p>
      </div>

      {/* Balance Card */}
      <Card className="bg-gradient-to-br from-accent to-accent-dark text-white">
        <div className="flex items-center justify-between mb-4">
          <WalletIcon className="w-8 h-8" />
          <Button
            size="sm"
            variant="outline"
            className="bg-white bg-opacity-20 border-white text-white hover:bg-white hover:text-accent"
            onClick={() => setIsWithdrawModalOpen(true)}
          >
            <ArrowDownLeft className="w-4 h-4 mr-1" />
            Withdraw
          </Button>
        </div>
        <p className="text-sm opacity-90 mb-2">Available Balance</p>
        <p className="text-4xl font-bold mb-4">₦{wallet?.balance.toLocaleString() || 0}</p>
        {user?.isPremium && (
          <div className="flex items-center space-x-2 p-3 bg-white bg-opacity-20 rounded-lg">
            <Zap className="w-5 h-5" />
            <span className="text-sm font-medium">Instant Pay Available</span>
          </div>
        )}
      </Card>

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
                  <div>
                    <p className="font-medium text-gray-800">{transaction.description}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(transaction.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`font-bold ${
                        transaction.amount > 0 ? 'text-accent' : 'text-error'
                      }`}
                    >
                      {transaction.amount > 0 ? '+' : ''}₦
                      {Math.abs(transaction.amount).toLocaleString()}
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

      {/* Withdraw Modal */}
      <Modal
        isOpen={isWithdrawModalOpen}
        onClose={() => {
          setIsWithdrawModalOpen(false);
          setUseInstantPay(false);
        }}
        title="Withdraw Funds"
      >
        <div className="space-y-6">
          <Input
            label="Amount (₦)"
            type="number"
            value={withdrawAmount}
            onChange={(e) => setWithdrawAmount(e.target.value)}
            placeholder="Enter amount"
            helperText="Minimum withdrawal: ₦1,000"
          />

          {user?.isPremium ? (
            <div className="p-4 bg-accent bg-opacity-10 border border-accent rounded-xl">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useInstantPay}
                  onChange={(e) => setUseInstantPay(e.target.checked)}
                  className="w-5 h-5 text-accent rounded"
                />
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <Zap className="w-5 h-5 text-accent" />
                    <span className="font-semibold text-gray-800">Instant Pay (1% fee)</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    Get your money immediately instead of waiting 24-48 hours
                  </p>
                </div>
              </label>
            </div>
          ) : (
            <div className="p-4 bg-gray-100 border border-gray-200 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-800">Instant Pay</p>
                  <p className="text-sm text-gray-600">Premium feature</p>
                </div>
                <Link to="/handyman/subscription">
                  <Button size="sm">Upgrade</Button>
                </Link>
              </div>
            </div>
          )}

          <div className="flex gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsWithdrawModalOpen(false);
                setUseInstantPay(false);
              }}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button onClick={handleWithdraw} className="flex-1">
              {useInstantPay ? 'Instant Withdraw' : 'Withdraw'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
