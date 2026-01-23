/**
 * Custom React Hooks for API operations
 */

import { useState, useCallback } from 'react';
import { useAuth } from '../components/AuthContext';
import api from './api';

/**
 * Hook for fetching clients
 */
export function useClients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { token } = useAuth();

  const fetchClients = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const response = await api.getClients(token);
      setClients(response.data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  return { clients, loading, error, fetchClients };
}

/**
 * Hook for fetching invoices
 */
export function useInvoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { token } = useAuth();

  const fetchInvoices = useCallback(async (filters?: any) => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const response = await api.getInvoices(token, filters);
      setInvoices(response.data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  return { invoices, loading, error, fetchInvoices };
}

/**
 * Hook for fetching payments
 */
export function usePayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { token } = useAuth();

  const fetchPayments = useCallback(async (filters?: any) => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const response = await api.getPayments(token, filters);
      setPayments(response.data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  return { payments, loading, error, fetchPayments };
}

/**
 * Hook for fetching subscriptions
 */
export function useSubscriptions() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { token } = useAuth();

  const fetchSubscriptions = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const response = await api.getSubscriptions(token);
      setSubscriptions(response.data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  return { subscriptions, loading, error, fetchSubscriptions };
}

/**
 * Hook for creating invoices
 */
export function useCreateInvoice() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { token } = useAuth();

  const createInvoice = useCallback(async (invoiceData: any) => {
    if (!token) throw new Error('No authentication token');
    setLoading(true);
    setError(null);
    try {
      const response = await api.createInvoice(invoiceData, token);
      return response.data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [token]);

  return { createInvoice, loading, error };
}

/**
 * Hook for creating payments
 */
export function useCreatePayment() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { token } = useAuth();

  const createPayment = useCallback(async (paymentData: any) => {
    if (!token) throw new Error('No authentication token');
    setLoading(true);
    setError(null);
    try {
      const response = await api.createPayment(paymentData, token);
      return response.data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [token]);

  return { createPayment, loading, error };
}
