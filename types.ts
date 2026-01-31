
export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  logoUrl: string;
  username: string;
  password: string;
  isActive: boolean;
  subscriptionEnd: string | null;
  createdAt: string;
  instagramUrl?: string;
  facebookUrl?: string;
  websiteUrl?: string;
}

export interface Feedback {
  id: string;
  restaurantId: string;
  customerName: string;
  mobileNumber: string;
  foodRating: number;
  serviceRating: number;
  cleanlinessRating: number;
  overallRating: number;
  comment: string;
  createdAt: string;
  status: 'active' | 'archived' | 'hidden';
}

export interface AdminUser {
  isAuthenticated: boolean;
  username: string | null;
  restaurantId?: string;
  isSuperAdmin?: boolean;
}

export interface AdminCredentials {
  username: string;
  password: string;
}

export type AppView = 
  | 'customer' 
  | 'admin_login' 
  | 'admin_dashboard' 
  | 'super_admin_login' 
  | 'super_admin_dashboard' 
  | 'thank_you' 
  | 'not_found';
