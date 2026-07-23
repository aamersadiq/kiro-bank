import { api } from './client';
import type { Transaction } from './types';

export interface DepositInput {
  accountId: string;
  amount: number;
  description: string;
}

export interface WithdrawInput {
  accountId: string;
  amount: number;
  description: string;
}

export interface TransferInput {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  description: string;
}

export const deposit = (input: DepositInput) =>
  api.post<Transaction>('/transactions/deposit', input);

export const withdraw = (input: WithdrawInput) =>
  api.post<Transaction>('/transactions/withdraw', input);

export const transfer = (input: TransferInput) =>
  api.post<Transaction>('/transactions/transfer', input);
