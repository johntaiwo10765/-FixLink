import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Briefcase,
  Wallet,
  Shield,
  Bell,
  Settings,
  CreditCard,
} from 'lucide-react';
import { UserRole } from '../../types';

interface SidebarProps {
  userRole: UserRole;
  isOpen: boolean;
}

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

export const Sidebar: React.FC<SidebarProps> = ({ userRole, isOpen }) => {
  const location = useLocation();

  const clientNavItems: NavItem[] = [
    { label: 'Dashboard', path: '/client/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: 'Post Job', path: '/client/post-job', icon: <Briefcase className="w-5 h-5" /> },
    { label: 'Wallet', path: '/client/wallet', icon: <Wallet className="w-5 h-5" /> },
    { label: 'Escrow', path: '/client/escrow', icon: <Shield className="w-5 h-5" /> },
    { label: 'Notifications', path: '/client/notifications', icon: <Bell className="w-5 h-5" /> },
    { label: 'Settings', path: '/client/settings', icon: <Settings className="w-5 h-5" /> },
  ];

  const handymanNavItems: NavItem[] = [
    { label: 'Dashboard', path: '/handyman/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: 'My Jobs', path: '/handyman/my-jobs', icon: <Briefcase className="w-5 h-5" /> },
    { label: 'Wallet', path: '/handyman/wallet', icon: <Wallet className="w-5 h-5" /> },
    { label: 'Subscription', path: '/handyman/subscription', icon: <CreditCard className="w-5 h-5" /> },
    { label: 'Notifications', path: '/handyman/notifications', icon: <Bell className="w-5 h-5" /> },
    { label: 'Settings', path: '/handyman/settings', icon: <Settings className="w-5 h-5" /> },
  ];

  const navItems = userRole === UserRole.CLIENT ? clientNavItems : handymanNavItems;

  return (
    <motion.aside
      initial={false}
      animate={{ width: isOpen ? 256 : 0 }}
      transition={{ duration: 0.3 }}
      className={`glass-card h-full overflow-hidden ${isOpen ? 'block' : 'hidden'} lg:block`}
    >
      <nav className="p-4 space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                isActive
                  ? 'bg-gradient-to-r from-primary-500 to-secondary-500 text-white shadow-soft'
                  : 'text-gray-700 hover:bg-gradient-to-r hover:from-primary-50 hover:to-secondary-50 hover:text-primary-600 hover:shadow-soft hover:scale-105'
              }`}
            >
              {item.icon}
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </motion.aside>
  );
};
