import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  deposit,
  transfer,
  withdraw,
  type DepositInput,
  type TransferInput,
  type WithdrawInput,
} from '../api/transactions';
import { accountKeys } from './useAccounts';

// A completed money movement changes balances and transaction histories, so we
// invalidate everything under the "accounts" key (list, details, transactions).
function useInvalidateAccounts() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: accountKeys.all });
}

export function useDeposit() {
  const invalidate = useInvalidateAccounts();
  return useMutation({
    mutationFn: (input: DepositInput) => deposit(input),
    onSuccess: invalidate,
  });
}

export function useWithdraw() {
  const invalidate = useInvalidateAccounts();
  return useMutation({
    mutationFn: (input: WithdrawInput) => withdraw(input),
    onSuccess: invalidate,
  });
}

export function useTransfer() {
  const invalidate = useInvalidateAccounts();
  return useMutation({
    mutationFn: (input: TransferInput) => transfer(input),
    onSuccess: invalidate,
  });
}
