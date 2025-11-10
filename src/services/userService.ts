import { User, UserRole, AccountType, SignupDTO, LoginDTO } from '../types';
import { StorageService, STORAGE_KEYS } from '../utils/storage';
import { v4 as uuidv4 } from 'uuid';

const BLOCKED_EMAIL_DOMAINS = [
  'gmail.com',
  'yahoo.com',
  'outlook.com',
  'hotmail.com',
  'aol.com',
  'icloud.com',
  'protonmail.com',
];

export class UserService {
  static isCompanyEmail(email: string): boolean {
    const domain = email.split('@')[1]?.toLowerCase();
    return !BLOCKED_EMAIL_DOMAINS.includes(domain);
  }

  static validateCompanyEmail(email: string, accountType: AccountType): { valid: boolean; error?: string } {
    if (accountType === AccountType.COMPANY) {
      if (!this.isCompanyEmail(email)) {
        return {
          valid: false,
          error: 'Please use a company email address. Free email domains (Gmail, Yahoo, Outlook, etc.) are not allowed for company accounts.',
        };
      }
    }
    return { valid: true };
  }

  static getAllUsers(): User[] {
    return StorageService.get<User[]>(STORAGE_KEYS.USERS) || [];
  }

  static getUserById(id: string): User | null {
    const users = this.getAllUsers();
    return users.find((user) => user.id === id) || null;
  }

  static getUserByEmail(email: string): User | null {
    const users = this.getAllUsers();
    return users.find((user) => user.email.toLowerCase() === email.toLowerCase()) || null;
  }

  static async register(signupData: SignupDTO): Promise<{ success: boolean; user?: User; error?: string }> {
    // Validate company email
    const emailValidation = this.validateCompanyEmail(signupData.email, signupData.accountType);
    if (!emailValidation.valid) {
      return { success: false, error: emailValidation.error };
    }

    // Check if user already exists
    if (this.getUserByEmail(signupData.email)) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    // Determine if premium should be auto-enabled
    const isPremium = signupData.accountType === AccountType.COMPANY && signupData.role === UserRole.HANDYMAN;

    const newUser: User = {
      id: uuidv4(),
      email: signupData.email,
      password: signupData.password, // In production, this should be hashed
      role: signupData.role,
      accountType: signupData.accountType,
      name: signupData.name,
      companyName: signupData.companyName,
      location: signupData.location,
      skills: signupData.skills || [],
      rating: signupData.role === UserRole.HANDYMAN ? 0 : undefined,
      isPremium,
      verifiedBadge: isPremium,
      createdAt: new Date(),
    };

    const users = this.getAllUsers();
    users.push(newUser);
    StorageService.set(STORAGE_KEYS.USERS, users);

    // Initialize wallet for new user
    const { WalletService } = await import('./walletService');
    WalletService.createWallet(newUser.id);

    // If premium, create subscription and send billing notification
    if (isPremium) {
      const { SubscriptionService } = await import('./subscriptionService');
      const { NotificationService } = await import('./notificationService');
      
      // Create monthly subscription for company handymen
      SubscriptionService.createSubscription(newUser.id, 'monthly');
      
      // Send billing notification
      NotificationService.createNotification(newUser.id, 'company_billing', {
        companyName: signupData.companyName,
      });
    }

    return { success: true, user: newUser };
  }

  static login(loginData: LoginDTO): { success: boolean; user?: User; error?: string } {
    const user = this.getUserByEmail(loginData.email);

    if (!user) {
      return { success: false, error: 'Invalid email or password.' };
    }

    if (user.password !== loginData.password) {
      return { success: false, error: 'Invalid email or password.' };
    }

    if (user.role !== loginData.role) {
      return { success: false, error: `This account is registered as a ${user.role}. Please select the correct role.` };
    }

    // Store current user
    StorageService.set(STORAGE_KEYS.CURRENT_USER, user);

    return { success: true, user };
  }

  static logout(): void {
    StorageService.remove(STORAGE_KEYS.CURRENT_USER);
  }

  static getCurrentUser(): User | null {
    return StorageService.get<User>(STORAGE_KEYS.CURRENT_USER);
  }

  static updateUser(userId: string, updates: Partial<User>): { success: boolean; user?: User; error?: string } {
    const users = this.getAllUsers();
    const userIndex = users.findIndex((u) => u.id === userId);

    if (userIndex === -1) {
      return { success: false, error: 'User not found.' };
    }

    users[userIndex] = { ...users[userIndex], ...updates };
    StorageService.set(STORAGE_KEYS.USERS, users);

    // Update current user if it's the same user
    const currentUser = this.getCurrentUser();
    if (currentUser?.id === userId) {
      StorageService.set(STORAGE_KEYS.CURRENT_USER, users[userIndex]);
    }

    return { success: true, user: users[userIndex] };
  }

  static simulateMicrosoftOAuth(email: string): { success: boolean; isCompanyEmail: boolean } {
    const isCompany = this.isCompanyEmail(email);
    return { success: true, isCompanyEmail: isCompany };
  }
}
