/**
 * API Service Configuration
 * Handles all communication with the InvoiceGenex backend
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
  token?: string;
}

class APIService {
  private baseURL: string;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  /**
   * Make an authenticated API request
   */
  private async request(endpoint: string, options: RequestOptions = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Add JWT token if provided
    const token = options.token || localStorage.getItem('invoicebot_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const fetchOptions: RequestInit = {
      method: options.method || 'GET',
      headers,
    };

    if (options.body) {
      fetchOptions.body = JSON.stringify(options.body);
    }

    const response = await fetch(url, fetchOptions);

    // Handle authentication errors
    if (response.status === 401) {
      localStorage.removeItem('invoicebot_token');
      localStorage.removeItem('invoicebot_user');
      window.location.href = '/login';
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  /**
   * USER ENDPOINTS
   */
  async register(email: string, password: string, name: string, companyName: string) {
    return this.request('/users/register', {
      method: 'POST',
      body: { email, password, name, companyName },
    });
  }

  async login(email: string, password: string) {
    console.log('[API] Logging in with email:', email);
    try {
      const response = await this.request('/users/login', {
        method: 'POST',
        body: { email, password },
      });
      console.log('[API] Login response:', response);
      return response;
    } catch (error) {
      console.error('[API] Login error:', error);
      throw error;
    }
  }

  async getProfile(token: string) {
    return this.request('/users/profile', {
      method: 'GET',
      token,
    });
  }

  async updateProfile(data: any, token: string) {
    return this.request('/users/profile', {
      method: 'PUT',
      body: data,
      token,
    });
  }

  /**
   * CLIENT ENDPOINTS
   */
  async getClients(token: string) {
    return this.request('/clients', {
      method: 'GET',
      token,
    });
  }

  async createClient(data: any, token: string) {
    return this.request('/clients', {
      method: 'POST',
      body: data,
      token,
    });
  }

  async updateClient(id: string, data: any, token: string) {
    return this.request(`/clients/${id}`, {
      method: 'PUT',
      body: data,
      token,
    });
  }

  async deleteClient(id: string, token: string) {
    return this.request(`/clients/${id}`, {
      method: 'DELETE',
      token,
    });
  }

  /**
   * INVOICE ENDPOINTS
   */
  async getInvoices(token: string, filters?: any) {
    const query = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value) query.append(key, String(value));
      });
    }
    const queryString = query.toString() ? `?${query.toString()}` : '';
    return this.request(`/invoices${queryString}`, {
      method: 'GET',
      token,
    });
  }

  async getInvoice(id: string, token: string) {
    return this.request(`/invoices/${id}`, {
      method: 'GET',
      token,
    });
  }

  async createInvoice(data: any, token: string) {
    return this.request('/invoices', {
      method: 'POST',
      body: data,
      token,
    });
  }

  async updateInvoice(id: string, data: any, token: string) {
    return this.request(`/invoices/${id}`, {
      method: 'PUT',
      body: data,
      token,
    });
  }

  async deleteInvoice(id: string, token: string) {
    return this.request(`/invoices/${id}`, {
      method: 'DELETE',
      token,
    });
  }

  /**
   * PAYMENT ENDPOINTS
   */
  async getPayments(token: string, filters?: any) {
    const query = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value) query.append(key, String(value));
      });
    }
    const queryString = query.toString() ? `?${query.toString()}` : '';
    return this.request(`/payments${queryString}`, {
      method: 'GET',
      token,
    });
  }

  async createPayment(data: any, token: string) {
    return this.request('/payments', {
      method: 'POST',
      body: data,
      token,
    });
  }

  async refundPayment(paymentId: string, amount: number, reason: string, token: string) {
    return this.request(`/payments/${paymentId}/refund`, {
      method: 'POST',
      body: { amount, reason },
      token,
    });
  }

  /**
   * SUBSCRIPTION ENDPOINTS
   */
  async getSubscriptions(token: string) {
    return this.request('/subscriptions', {
      method: 'GET',
      token,
    });
  }

  async upgradeSubscription(planType: string, token: string) {
    return this.request('/subscriptions/upgrade', {
      method: 'POST',
      body: { planType },
      token,
    });
  }

  /**
   * TEMPLATE ENDPOINTS
   */
  async getEmailTemplates(token: string) {
    return this.request('/templates/email', {
      method: 'GET',
      token,
    });
  }

  async getInvoiceTemplates(token: string) {
    return this.request('/templates/invoice', {
      method: 'GET',
      token,
    });
  }
}

export default new APIService();
