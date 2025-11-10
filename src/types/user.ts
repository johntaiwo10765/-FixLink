export enum UserRole {
  CLIENT = 'client',
  HANDYMAN = 'handyman'
}

export enum AccountType {
  INDIVIDUAL = 'individual',
  COMPANY = 'company'
}

export interface Location {
  lat: number;
  lng: number;
  address: string;
}

export interface User {
  id: string;
  email: string;
  password: string;
  role: UserRole;
  accountType: AccountType;
  name: string;
  companyName?: string;
  location: Location;
  skills?: string[];
  rating?: number;
  isPremium: boolean;
  verifiedBadge: boolean;
  createdAt: Date;
}

export interface SignupDTO {
  email: string;
  password: string;
  role: UserRole;
  accountType: AccountType;
  name: string;
  companyName?: string;
  location: Location;
  skills?: string[];
}

export interface LoginDTO {
  email: string;
  password: string;
  role: UserRole;
}
