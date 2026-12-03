import { z } from 'zod';

export const quickTransactionSchema = z
  .object({
    type: z.enum(['expense', 'income', 'transfer']),
    amount: z.coerce.number().positive('Enter an amount'),
    accountId: z.string().min(1, 'Select an account'),
    toAccountId: z.string().optional(),
    categoryId: z.string().optional(),
    itemId: z.string().optional(),
    customItemName: z.string().trim().max(40).optional(),
    saveCustomItem: z.boolean().optional(),
    notes: z.string().trim().max(280).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === 'transfer' && !data.toAccountId) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Select a destination account', path: ['toAccountId'] });
      return z.NEVER;
    }
    if (data.type !== 'transfer' && !data.categoryId) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Select a category', path: ['categoryId'] });
      return z.NEVER;
    }
  });
