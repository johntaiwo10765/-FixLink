import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserRole, AccountType, type SignupDTO } from '../types';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Logo } from '../components/common/Logo';
import { Card } from '../components/common/Card';

export const Signup: React.FC = () => {
  const navigate = useNavigate();
  const { signup, error, isLoading, clearError } = useAuthStore();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    companyName: '',
    address: '',
  });

  const [role, setRole] = useState<UserRole>(UserRole.CLIENT);
  const [accountType, setAccountType] = useState<AccountType>(AccountType.INDIVIDUAL);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFormErrors({ ...formErrors, [e.target.name]: '' });
    clearError();
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.email) errors.email = 'Email is required';
    if (!formData.password) errors.password = 'Password is required';
    if (formData.password.length < 6) errors.password = 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    if (!formData.name) errors.name = 'Name is required';
    if (!formData.address) errors.address = 'Address is required';
    if (accountType === AccountType.COMPANY && !formData.companyName) {
      errors.companyName = 'Company name is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const signupData: SignupDTO = {
      email: formData.email,
      password: formData.password,
      role,
      accountType,
      name: formData.name,
      companyName: accountType === AccountType.COMPANY ? formData.companyName : undefined,
      location: {
        lat: 6.5244,
        lng: 3.3792,
        address: formData.address,
      },
      skills: role === UserRole.HANDYMAN ? [] : undefined,
    };

    const success = await signup(signupData);

    if (success) {
      navigate(role === UserRole.CLIENT ? '/client/dashboard' : '/handyman/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <Logo size="lg" className="justify-center mb-4" />
          <h1 className="text-3xl font-heading font-bold text-gray-800">
            Join SkillMate
          </h1>
          <p className="text-gray-600 mt-2">
            You're one step closer to building trust in your community
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Role Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                I am a
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setRole(UserRole.CLIENT)}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    role === UserRole.CLIENT
                      ? 'border-primary bg-primary bg-opacity-10'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="font-semibold">Client</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole(UserRole.HANDYMAN)}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    role === UserRole.HANDYMAN
                      ? 'border-primary bg-primary bg-opacity-10'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="font-semibold">Handyman</span>
                </button>
              </div>
            </div>

            {/* Account Type */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Account Type
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setAccountType(AccountType.INDIVIDUAL)}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    accountType === AccountType.INDIVIDUAL
                      ? 'border-primary bg-primary bg-opacity-10'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="font-semibold">Individual</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAccountType(AccountType.COMPANY)}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    accountType === AccountType.COMPANY
                      ? 'border-primary bg-primary bg-opacity-10'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="font-semibold">Company</span>
                </button>
              </div>
            </div>

            <Input
              label="Full Name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              error={formErrors.name}
              placeholder="Enter your full name"
            />

            {accountType === AccountType.COMPANY && (
              <Input
                label="Company Name"
                name="companyName"
                type="text"
                value={formData.companyName}
                onChange={handleChange}
                error={formErrors.companyName}
                placeholder="Enter company name"
              />
            )}

            <Input
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              error={formErrors.email}
              placeholder="Enter your email"
              helperText={
                accountType === AccountType.COMPANY
                  ? 'Use your company email (not Gmail, Yahoo, etc.)'
                  : undefined
              }
            />

            <Input
              label="Address"
              name="address"
              type="text"
              value={formData.address}
              onChange={handleChange}
              error={formErrors.address}
              placeholder="Enter your address"
            />

            <Input
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              error={formErrors.password}
              placeholder="Create a password"
            />

            <Input
              label="Confirm Password"
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              error={formErrors.confirmPassword}
              placeholder="Confirm your password"
            />

            {error && (
              <div className="p-4 bg-error bg-opacity-10 border border-error rounded-xl">
                <p className="text-error text-sm font-medium">{error}</p>
              </div>
            )}

            <Button type="submit" className="w-full" isLoading={isLoading}>
              Create Account
            </Button>

            <p className="text-center text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-primary font-semibold hover:underline">
                Login
              </Link>
            </p>
          </form>
        </Card>
      </motion.div>
    </div>
  );
};
