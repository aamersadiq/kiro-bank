import { api } from './client';
import type { Account, Transaction } from './types';

export const getAccounts = () => api.get<Account[]>('/accounts');

export const getAccount = (id: string) => api.get<Account>(`/accounts/${id}`);

export const createAccount = (name: string) =>
  api.post<Account>('/accounts', { name });

export const getAccountTransactions = (accountId: string) =>
  api.get<Transaction[]>(`/accounts/${accountId}/transactions`);
