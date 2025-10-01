import { API_BASE_URL } from '@/constants/env';

// Types
export interface User {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
  updated_at: string;
}

export interface Session {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  expires_at: number;
  token_type: string;
  user: User;
}

export interface Client {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  status: string;
  tags: string[];
  notes: string;
  preferences: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface Destination {
  id: string;
  name: string;
  country: string;
  description: string;
  popular: boolean;
  created_at: string;
}

export interface Booking {
  id: string;
  booking_reference: string;
  status: string;
  trip_start_date: string;
  trip_end_date: string;
  total_amount: number;
  deposit_amount: number;
  notes: string;
  clients: { full_name: string };
  destinations: { name: string; country: string } | null;
  created_at: string;
  updated_at: string;
}

export interface Commission {
  id: string;
  amount: number;
  commission_rate: number;
  status: string;
  expected_date: string;
  received_date: string;
  notes: string;
  bookings: {
    booking_reference: string;
    clients: { full_name: string };
  } | null;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  due_date: string;
  priority: string;
  status: string;
  completed_at: string | null;
  client: { full_name: string } | null;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  totalClients: number;
  activeBookings: number;
  pendingCommissions: number;
  pendingTasks: number;
  monthlyRevenue: number;
}

// API Client Class
class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<{ data: T | null; error: Error | null }> {
    try {
      const url = `${this.baseUrl}${endpoint}`;
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...options.headers,
      };

      if (this.token) {
        headers.Authorization = `Bearer ${this.token}`;
      }

      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  }

  // Auth methods
  async signUp(email: string, password: string, fullName: string) {
    return this.request<Session>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, fullName }),
    });
  }

  async signIn(email: string, password: string) {
    return this.request<Session>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  // Profile methods
  async getProfile() {
    return this.request<User>('/api/profile');
  }

  async updateProfile(data: Partial<User>) {
    return this.request<User>('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Client methods
  async getClients() {
    return this.request<Client[]>('/api/clients');
  }

  async createClient(data: Omit<Client, 'id' | 'created_at' | 'updated_at'>) {
    return this.request<Client>('/api/clients', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateClient(id: string, data: Partial<Client>) {
    return this.request<Client>(`/api/clients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteClient(id: string) {
    return this.request<{ message: string }>(`/api/clients/${id}`, {
      method: 'DELETE',
    });
  }

  // Destination methods
  async getDestinations() {
    return this.request<Destination[]>('/api/destinations');
  }

  // Booking methods
  async getBookings() {
    return this.request<Booking[]>('/api/bookings');
  }

  async createBooking(data: Omit<Booking, 'id' | 'created_at' | 'updated_at' | 'clients' | 'destinations'>) {
    return this.request<Booking>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateBooking(id: string, data: Partial<Booking>) {
    return this.request<Booking>(`/api/bookings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteBooking(id: string) {
    return this.request<{ message: string }>(`/api/bookings/${id}`, {
      method: 'DELETE',
    });
  }

  // Commission methods
  async getCommissions() {
    return this.request<Commission[]>('/api/commissions');
  }

  async createCommission(data: Omit<Commission, 'id' | 'created_at' | 'updated_at' | 'bookings'>) {
    return this.request<Commission>('/api/commissions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCommission(id: string, data: Partial<Commission>) {
    return this.request<Commission>(`/api/commissions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteCommission(id: string) {
    return this.request<{ message: string }>(`/api/commissions/${id}`, {
      method: 'DELETE',
    });
  }

  // Task methods
  async getTasks() {
    return this.request<Task[]>('/api/tasks');
  }

  async createTask(data: Omit<Task, 'id' | 'created_at' | 'updated_at' | 'client'>) {
    return this.request<Task>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTask(id: string, data: Partial<Task>) {
    return this.request<Task>(`/api/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteTask(id: string) {
    return this.request<{ message: string }>(`/api/tasks/${id}`, {
      method: 'DELETE',
    });
  }

  // Dashboard methods
  async getDashboardStats() {
    return this.request<DashboardStats>('/api/dashboard/stats');
  }

  // Health check
  async healthCheck() {
    return this.request<{ status: string; timestamp: string }>('/api/health');
  }
}

// Create and export the API client instance
export const apiClient = new ApiClient(API_BASE_URL);

// Export the class for testing purposes
export { ApiClient };
