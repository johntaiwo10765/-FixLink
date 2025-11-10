import React, { useEffect, useState } from 'react';
import { Crown, Zap, CheckCircle, TrendingUp, Shield } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { SuccessAnimation } from '../../components/animations/SuccessAnimation';
import { useAuthStore } from '../../store/authStore';
import { useWalletStore } from '../../store/walletStore';
import { SubscriptionService } from '../../services/subscriptionService';
import { SubscriptionPlan, SUBSCRIPTION_PRICES } from '../../types';

export const Subscription: React.FC = () => {
  const { user, updateUser } = useAuthStore();
  const { wallet, fetchWallet } = useWalletStore();
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [currentSubscription, setCurrentSubscription] = useState<any>(null);

  useEffect(() => {
    if (user) {
      fetchWallet(user.id);
      const sub = SubscriptionService.getSubscription(user.id);
      setCurrentSubscription(sub);
    }
  }, [user, fetchWallet]);

  const plans = [
    {
      id: SubscriptionPlan.BIWEEKLY,
      name: 'Bi-weekly',
      price: SUBSCRIPTION_PRICES[SubscriptionPlan.BIWEEKLY],
      duration: '14 days',
      popular: false,
    },
    {
      id: SubscriptionPlan.MONTHLY,
      name: 'Monthly',
      price: SUBSCRIPTION_PRICES[SubscriptionPlan.MONTHLY],
      duration: '30 days',
      popular: true,
    },
    {
      id: SubscriptionPlan.YEARLY,
      name: 'Yearly',
      price: SUBSCRIPTION_PRICES[SubscriptionPlan.YEARLY],
      duration: '365 days',
      popular: false,
      savings: 'Save ₦10,000',
    },
  ];

  const perks = [
    {
      icon: <Zap className="w-5 h-5" />,
      title: 'Instant Pay',
      description: 'Get your earnings immediately with just 1% fee',
    },
    {
      icon: <TrendingUp className="w-5 h-5" />,
      title: 'Top Search Visibility',
      description: 'Appear at the top of search results for more job opportunities',
    },
    {
      icon: <Shield className="w-5 h-5" />,
      title: 'Verified Badge',
      description: 'Build trust with clients through your verified status',
    },
    {
      icon: <Crown className="w-5 h-5" />,
      title: 'Premium Support',
      description: 'Get priority customer support when you need help',
    },
  ];

  const handleSubscribe = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    setIsConfirmModalOpen(true);
  };

  const confirmSubscription = () => {
    if (!user || !selectedPlan) return;

    const result = SubscriptionService.createSubscription(user.id, selectedPlan);

    if (result.success) {
      // Update user state
      updateUser({ isPremium: true, verifiedBadge: true });
      
      // Refresh wallet
      fetchWallet(user.id);
      
      // Close confirm modal and show success animation
      setIsConfirmModalOpen(false);
      setIsSuccessModalOpen(true);
      
      // Refresh subscription data
      const sub = SubscriptionService.getSubscription(user.id);
      setCurrentSubscription(sub);
    } else {
      alert(result.error || 'Failed to activate subscription');
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <div className="flex items-center justify-center mb-4">
          <Crown className="w-12 h-12 text-warning" />
        </div>
        <h1 className="text-4xl font-heading font-bold text-gray-800 mb-2">
          Upgrade to Premium
        </h1>
        <p className="text-gray-600 text-lg">
          Unlock powerful features to grow your business
        </p>
      </div>

      {/* Current Status */}
      {user?.isPremium && currentSubscription && (
        <Card className="bg-gradient-to-br from-warning to-warning-dark text-white">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <Crown className="w-6 h-6" />
                <h3 className="text-xl font-bold">Premium Active</h3>
              </div>
              <p className="text-sm opacity-90">
                Your {currentSubscription.plan} subscription is active
              </p>
              <p className="text-sm opacity-90 mt-1">
                Expires: {new Date(currentSubscription.endDate).toLocaleDateString()}
              </p>
            </div>
            <Badge variant="success">Active</Badge>
          </div>
        </Card>
      )}

      {/* Premium Perks */}
      <div>
        <h2 className="text-2xl font-heading font-bold text-gray-800 mb-6 text-center">
          Premium Benefits
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {perks.map((perk, index) => (
            <Card key={index} className="flex items-start space-x-4">
              <div className="p-3 bg-warning bg-opacity-10 rounded-xl text-warning">
                {perk.icon}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-800 mb-1">{perk.title}</h3>
                <p className="text-sm text-gray-600">{perk.description}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Subscription Plans */}
      <div>
        <h2 className="text-2xl font-heading font-bold text-gray-800 mb-6 text-center">
          Choose Your Plan
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className={`relative ${
                plan.popular ? 'border-2 border-warning shadow-lg' : ''
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge variant="warning" className="px-4">
                    Most Popular
                  </Badge>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-2xl font-heading font-bold text-gray-800 mb-2">
                  {plan.name}
                </h3>
                <div className="flex items-baseline justify-center mb-2">
                  <span className="text-4xl font-bold text-gray-800">
                    ₦{plan.price.toLocaleString()}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{plan.duration}</p>
                {plan.savings && (
                  <Badge variant="success" size="sm" className="mt-2">
                    {plan.savings}
                  </Badge>
                )}
              </div>

              <div className="space-y-3 mb-6">
                {perks.map((perk, index) => (
                  <div key={index} className="flex items-start space-x-2">
                    <CheckCircle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-700">{perk.title}</span>
                  </div>
                ))}
              </div>

              <Button
                className="w-full"
                variant={plan.popular ? 'primary' : 'outline'}
                onClick={() => handleSubscribe(plan.id)}
                disabled={user?.isPremium}
              >
                {user?.isPremium ? 'Already Subscribed' : 'Subscribe'}
              </Button>
            </Card>
          ))}
        </div>
      </div>

      {/* Wallet Balance Info */}
      <Card className="bg-info bg-opacity-10 border border-info">
        <div className="flex items-start space-x-3">
          <Shield className="w-6 h-6 text-info flex-shrink-0 mt-1" />
          <div>
            <h3 className="font-semibold text-gray-800 mb-1">Payment Information</h3>
            <p className="text-sm text-gray-600 mb-2">
              Your current wallet balance: <span className="font-bold">₦{wallet?.balance.toLocaleString() || 0}</span>
            </p>
            <p className="text-sm text-gray-600">
              Subscription fees will be deducted from your wallet balance. Make sure you have sufficient funds before subscribing.
            </p>
          </div>
        </div>
      </Card>

      {/* Confirmation Modal */}
      <Modal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        title="Confirm Subscription"
      >
        {selectedPlan && (
          <div className="space-y-6">
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <span className="text-gray-600">Plan</span>
                <span className="font-semibold text-gray-800">
                  {plans.find((p) => p.id === selectedPlan)?.name}
                </span>
              </div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-gray-600">Duration</span>
                <span className="font-semibold text-gray-800">
                  {plans.find((p) => p.id === selectedPlan)?.duration}
                </span>
              </div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-gray-600">Amount</span>
                <span className="font-semibold text-gray-800">
                  ₦{SUBSCRIPTION_PRICES[selectedPlan].toLocaleString()}
                </span>
              </div>
              <div className="pt-3 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Wallet Balance</span>
                  <span className="font-semibold text-gray-800">
                    ₦{wallet?.balance.toLocaleString() || 0}
                  </span>
                </div>
              </div>
            </div>

            {wallet && wallet.balance < SUBSCRIPTION_PRICES[selectedPlan] && (
              <div className="p-4 bg-error bg-opacity-10 border border-error rounded-xl">
                <p className="text-sm text-error font-medium">
                  Insufficient wallet balance. Please add funds to your wallet first.
                </p>
              </div>
            )}

            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsConfirmModalOpen(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={confirmSubscription}
                className="flex-1"
                disabled={!wallet || wallet.balance < SUBSCRIPTION_PRICES[selectedPlan]}
              >
                Confirm & Pay
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Success Modal */}
      <Modal
        isOpen={isSuccessModalOpen}
        onClose={() => setIsSuccessModalOpen(false)}
        title=""
      >
        <div className="text-center py-6">
          <SuccessAnimation />
          <h3 className="text-2xl font-bold text-gray-800 mb-2 mt-4">
            Welcome to Premium!
          </h3>
          <p className="text-gray-600 mb-6">
            Your subscription has been activated successfully. Enjoy all premium features!
          </p>
          <div className="space-y-3 mb-6">
            <div className="flex items-center justify-center space-x-2 text-accent">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Instant Pay Enabled</span>
            </div>
            <div className="flex items-center justify-center space-x-2 text-accent">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Top Search Visibility</span>
            </div>
            <div className="flex items-center justify-center space-x-2 text-accent">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Verified Badge Added</span>
            </div>
          </div>
          <Button onClick={() => setIsSuccessModalOpen(false)} className="w-full">
            Get Started
          </Button>
        </div>
      </Modal>
    </div>
  );
};
