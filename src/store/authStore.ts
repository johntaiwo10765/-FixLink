import { create } from 'zustand';
import { User, SignupDTO, LoginDTO } from '../types';
import { UserService } from '../services/userService';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (loginData: LoginDTO) => Promise<boolean>;
  signup: (signupData: SignupDTO) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => void;
  clearError: () => void;
  updateUser: (updates: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (loginData: LoginDTO) => {
    set({ isLoading: true, error: null });
    
    const result = UserService.login(loginData);
    
    if (result.success && result.user) {
      set({
        user: result.user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
      return true;
    } else {
      set({
        error: result.error || 'Login failed',
        isLoading: false,
      });
      return false;
    }
  },

  signup: async (signupData: SignupDTO) => {
    set({ isLoading: true, error: null });
    
    const result = await UserService.register(signupData);
    
    if (result.success && result.user) {
      set({
        user: result.user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
      return true;
    } else {
      set({
        error: result.error || 'Signup failed',
        isLoading: false,
      });
      return false;
    }
  },

  logout: () => {
    UserService.logout();
    set({
      user: null,
      isAuthenticated: false,
      error: null,
    });
  },

  checkAuth: () => {
    const currentUser = UserService.getCurrentUser();
    if (currentUser) {
      set({
        user: currentUser,
        isAuthenticated: true,
      });
    } else {
      set({
        user: null,
        isAuthenticated: false,
      });
    }
  },

  clearError: () => {
    set({ error: null });
  },

  updateUser: (updates: Partial<User>) => {
    const { user } = get();
    if (user) {
      const result = UserService.updateUser(user.id, updates);
      if (result.success && result.user) {
        set({ user: result.user });
      }
    }
  },
}));
