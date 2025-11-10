export const STORAGE_KEYS = {
  USERS: 'skillmate_users',
  JOBS: 'skillmate_jobs',
  WALLETS: 'skillmate_wallets',
  ESCROWS: 'skillmate_escrows',
  NOTIFICATIONS: 'skillmate_notifications',
  SUBSCRIPTIONS: 'skillmate_subscriptions',
  CURRENT_USER: 'skillmate_current_user',
} as const;

export class StorageService {
  static get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key);
      if (!item) return null;
      return JSON.parse(item, (key, value) => {
        // Convert ISO date strings back to Date objects
        if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
          return new Date(value);
        }
        return value;
      });
    } catch (error) {
      console.error(`Error reading from localStorage (${key}):`, error);
      return null;
    }
  }

  static set<T>(key: string, value: T): boolean {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        console.error('localStorage quota exceeded');
        alert('Storage limit reached. Please clear some data.');
      } else {
        console.error(`Error writing to localStorage (${key}):`, error);
      }
      return false;
    }
  }

  static remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing from localStorage (${key}):`, error);
    }
  }

  static clear(): void {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  }

  static has(key: string): boolean {
    return localStorage.getItem(key) !== null;
  }
}
