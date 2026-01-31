
import { Feedback, AdminCredentials, Restaurant } from './types';

// ডাইনামিক ইউআরএল ব্যবহার করা হচ্ছে যাতে localhost বা IP - সবক্ষেত্রেই কাজ করে
const API_BASE_URL = `http://${window.location.hostname}:5000/api`; 

async function apiCall(endpoint: string, options: RequestInit = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Server responded with ${response.status}`);
    }
    
    return response.json();
  } catch (err: any) {
    console.error(`API Error (${endpoint}):`, err.message);
    throw err;
  }
}

// --- Super Admin Actions ---
export const getSuperAdminCredentials = async (): Promise<AdminCredentials> => {
  return apiCall('/super-admin/credentials');
};

export const getRestaurants = async (): Promise<Restaurant[]> => {
  return apiCall('/restaurants');
};

export const createRestaurant = async (res: Omit<Restaurant, 'id' | 'createdAt'>): Promise<boolean> => {
  const result = await apiCall('/restaurants', {
    method: 'POST',
    body: JSON.stringify(res),
  });
  return result.success;
};

export const updateRestaurant = async (id: string, updates: Partial<Restaurant>): Promise<void> => {
  await apiCall(`/restaurants/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
};

export const deleteRestaurant = async (id: string): Promise<void> => {
  await apiCall(`/restaurants/${id}`, {
    method: 'DELETE',
  });
};

// --- Restaurant Owner Actions ---
export const getRestaurantBySlug = async (slug: string): Promise<Restaurant | null> => {
  try {
    const restaurants = await getRestaurants();
    return restaurants.find(r => r.slug === slug) || null;
  } catch {
    return null;
  }
};

export const getRestaurantByCredentials = async (creds: AdminCredentials): Promise<Restaurant | null> => {
  return apiCall('/restaurants/login', {
    method: 'POST',
    body: JSON.stringify(creds),
  });
};

// --- Feedback Actions ---
export const getFeedbacks = async (restaurantId?: string): Promise<Feedback[]> => {
  const url = restaurantId ? `/feedbacks?restaurantId=${restaurantId}` : '/feedbacks';
  return apiCall(url);
};

export const saveFeedback = async (feedback: Omit<Feedback, 'id' | 'createdAt' | 'status'>): Promise<boolean> => {
  const result = await apiCall('/feedbacks', {
    method: 'POST',
    body: JSON.stringify(feedback),
  });
  return result.success;
};

export const updateFeedbackStatus = async (id: string, status: Feedback['status']): Promise<void> => {
  await apiCall(`/feedbacks/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
};

export const updateMultipleFeedbackStatus = async (ids: string[], status: Feedback['status']): Promise<void> => {
  await apiCall('/feedbacks/bulk-status', {
    method: 'PATCH',
    body: JSON.stringify({ ids, status }),
  });
};

export const deleteFeedback = async (id: string): Promise<void> => {
  await apiCall(`/feedbacks/${id}`, {
    method: 'DELETE',
  });
};
