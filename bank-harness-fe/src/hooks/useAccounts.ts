import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createAccount,
  getAccount,
  getAccounts,
  getAccountTransactions,
} from '../api/accounts';

export const accountKeys = {
  all: ['accounts'] as const,
  detail: (id: string) => ['accounts', id] as const,
  transactions: (id: string) => ['accounts', id, 'transactions'] as const,
};

export function useAccounts() {
  return useQuery({ queryKey: accountKeys.all, queryFn: getAccounts });
}

export function useAccount(id: string) {
  return useQuery({
    queryKey: accountKeys.detail(id),
    queryFn: () => getAccount(id),
    enabled: Boolean(id),
  });
}

export function useAccountTransactions(id: string) {
  return useQuery({
    queryKey: accountKeys.transactions(id),
    queryFn: () => getAccountTransactions(id),
    enabled: Boolean(id),
  });
}

export function useCreateAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => createAccount(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: accountKeys.all });
    },
  });
}
