import { User, UserRole, AccountType, Job, JobStatus } from '../types';
import { StorageService, STORAGE_KEYS } from './storage';
import { WalletService } from '../services/walletService';

export const initializeMockData = () => {
  // Check if data already exists
  if (StorageService.has(STORAGE_KEYS.USERS)) {
    return;
  }

  // Create mock users
  const mockUsers: User[] = [
    {
      id: '1',
      email: 'client@example.com',
      password: 'password123',
      role: UserRole.CLIENT,
      accountType: AccountType.INDIVIDUAL,
      name: 'John Doe',
      location: {
        lat: 6.5244,
        lng: 3.3792,
        address: 'Lagos, Nigeria',
      },
      isPremium: false,
      verifiedBadge: false,
      createdAt: new Date(),
    },
    {
      id: '2',
      email: 'handyman@example.com',
      password: 'password123',
      role: UserRole.HANDYMAN,
      accountType: AccountType.INDIVIDUAL,
      name: 'Mike Smith',
      location: {
        lat: 6.5355,
        lng: 3.3087,
        address: 'Ikeja, Lagos',
      },
      skills: ['Plumbing', 'Electrical', 'Carpentry'],
      rating: 4.5,
      isPremium: false,
      verifiedBadge: false,
      createdAt: new Date(),
    },
    {
      id: '3',
      email: 'premium@handyman.com',
      password: 'password123',
      role: UserRole.HANDYMAN,
      accountType: AccountType.INDIVIDUAL,
      name: 'Sarah Johnson',
      location: {
        lat: 6.4541,
        lng: 3.3947,
        address: 'Victoria Island, Lagos',
      },
      skills: ['Painting', 'Tiling', 'Renovation'],
      rating: 4.8,
      isPremium: true,
      verifiedBadge: true,
      createdAt: new Date(),
    },
  ];

  StorageService.set(STORAGE_KEYS.USERS, mockUsers);

  // Create wallets for mock users
  mockUsers.forEach((user) => {
    const wallet = WalletService.createWallet(user.id);
    // Add some initial balance
    WalletService.deposit(user.id, 50000, 'Initial balance');
  });

  // Create mock jobs
  const mockJobs: Job[] = [
    {
      id: 'job1',
      clientId: '1',
      clientName: 'John Doe',
      title: 'Fix Leaking Pipe',
      description: 'Need someone to fix a leaking pipe in the kitchen. Urgent!',
      location: {
        lat: 6.5244,
        lng: 3.3792,
        address: 'Lagos, Nigeria',
      },
      budget: 15000,
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: JobStatus.OPEN,
      bids: [],
      createdAt: new Date(),
    },
    {
      id: 'job2',
      clientId: '1',
      clientName: 'John Doe',
      title: 'Electrical Wiring',
      description: 'Install new electrical outlets in the living room',
      location: {
        lat: 6.5244,
        lng: 3.3792,
        address: 'Lagos, Nigeria',
      },
      budget: 25000,
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      status: JobStatus.OPEN,
      bids: [],
      createdAt: new Date(),
    },
  ];

  StorageService.set(STORAGE_KEYS.JOBS, mockJobs);

  console.log('Mock data initialized successfully!');
};
