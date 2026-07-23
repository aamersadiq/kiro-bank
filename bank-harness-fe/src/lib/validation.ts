import { z } from 'zod';

// Schemas mirror the backend Joi validation so the UI catches the same problems
// before hitting the API (name 3–50, description 3–100, amount positive with ≤2 dp,
// transfer source/target must differ).

const amount = z.preprocess(
  (v) =>
    v === '' || v === null || (typeof v === 'number' && Number.isNaN(v)) ? undefined : v,
  z
    .number({
      required_error: 'Amount is required',
      invalid_type_error: 'Amount must be a number',
    })
    .positive('Amount must be positive')
    .refine(
      (n) => Math.round(n * 100) / 100 === n,
      'Amount cannot have more than 2 decimal places',
    ),
);

const description = z
  .string()
  .trim()
  .min(3, 'Description must be at least 3 characters long')
  .max(100, 'Description cannot exceed 100 characters');

export const accountSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Name must be at least 3 characters long')
    .max(50, 'Name cannot exceed 50 characters'),
});

export const depositSchema = z.object({
  accountId: z.string().min(1, 'Select an account'),
  amount,
  description,
});

export const withdrawSchema = z.object({
  accountId: z.string().min(1, 'Select an account'),
  amount,
  description,
});

export const transferSchema = z
  .object({
    fromAccountId: z.string().min(1, 'Select a source account'),
    toAccountId: z.string().min(1, 'Select a target account'),
    amount,
    description,
  })
  .refine((d) => d.fromAccountId !== d.toAccountId, {
    message: 'Source and target accounts cannot be the same',
    path: ['toAccountId'],
  });

export type AccountFormValues = z.infer<typeof accountSchema>;
export type DepositFormValues = z.infer<typeof depositSchema>;
export type WithdrawFormValues = z.infer<typeof withdrawSchema>;
export type TransferFormValues = z.infer<typeof transferSchema>;
