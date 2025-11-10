import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserRole, type LoginDTO } from '../types';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Logo } from '../components/common/Logo';
import { Card } from '../components/common/Card';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, error, isLoading, clearError } = useAuthStore();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [role, setRole] = useState<UserRole>(UserRole.CLIENT);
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

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const loginData: LoginDTO = {
      email: formData.email,
      password: formData.password,
      role,
    };

    const success = await login(loginData);

    if (success) {
      navigate(role === UserRole.CLIENT ? '/client/dashboard' : '/handyman/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-700 via-blue-500 to-blue-300">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Glassmorphism Card */}
        <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 p-8 md:p-10">
          {/* Logo and Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-6">
              <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4 border border-white/30">
                <Logo size="lg" className="justify-center" />
              </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-heading font-bold text-white mb-2">
              Welcome Back to SkillMate
            </h1>
            <p className="text-blue-100 text-sm md:text-base">
              Login to continue building trust in your community
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Role Selection */}
            <div>
              <label className="block text-sm font-semibold text-white mb-3">
                Login as
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole(UserRole.CLIENT)}
                  className={`p-4 rounded-xl border-2 transition-all duration-300 font-semibold ${
                    role === UserRole.CLIENT
                      ? 'bg-white text-blue-600 border-white shadow-lg scale-105'
                      : 'bg-white/10 text-white border-white/30 hover:bg-white/20 hover:border-white/50'
                  }`}
                >
                  Client
                </button>
                <button
                  type="button"
                  onClick={() => setRole(UserRole.HANDYMAN)}
                  className={`p-4 rounded-xl border-2 transition-all duration-300 font-semibold ${
                    role === UserRole.HANDYMAN
                      ? 'bg-white text-blue-600 border-white shadow-lg scale-105'
                      : 'bg-white/10 text-white border-white/30 hover:bg-white/20 hover:border-white/50'
                  }`}
                >
                  Handyman
                </button>
              </div>
            </div>

            {/* Email Input */}
            <div>
              <label className="block text-sm font-semibold text-white mb-2">
                Email
              </label>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className="w-full px-4 py-3 bg-white/20 backdrop-blur-md border border-white/30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-300"
              />
              {formErrors.email && (
                <p className="text-red-200 text-sm mt-1 font-medium">{formErrors.email}</p>
              )}
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-sm font-semibold text-white mb-2">
                Password
              </label>
              <input
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full px-4 py-3 bg-white/20 backdrop-blur-md border border-white/30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-300"
              />
              {formErrors.password && (
                <p className="text-red-200 text-sm mt-1 font-medium">{formErrors.password}</p>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-500/20 backdrop-blur-md border border-red-300/50 rounded-xl">
                <p className="text-white text-sm font-medium">{error}</p>
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Logging in...
                </span>
              ) : (
                'Login'
              )}
            </button>

            {/* Footer Links */}
            <div className="text-center space-y-3 pt-4">
              <p className="text-white text-sm md:text-base">
                Don't have an account?{' '}
                <Link 
                  to="/signup" 
                  className="font-bold text-white underline hover:text-blue-100 transition-colors duration-300"
                >
                  Sign Up
                </Link>
              </p>
              <p className="text-xs md:text-sm text-blue-100 bg-white/10 backdrop-blur-sm rounded-lg py-2 px-4 border border-white/20">
                Demo: client@example.com / password123
              </p>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};
