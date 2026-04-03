import { z } from "zod";

export const CategorySchema = z.enum([
  "Food",
  "Transport",
  "Entertainment",
  "Tech",
  "Subscriptions",
  "Other",
]);

export type Category = z.infer<typeof CategorySchema>;

export const TransactionSchema = z.object({
  id: z.string().uuid().or(z.string()), // Accept custom IDs for mock
  title: z.string().min(2, "Title must be at least 2 characters").max(50),
  amount: z.number().positive("Amount must be positive"),
  date: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Invalid date format",
  }),
  category: CategorySchema,
  type: z.enum(["income", "expense"]).default("expense"),
  status: z.enum(["completed", "pending"]),
  isGhost: z.boolean().optional(),
});

export type ValidatedTransaction = z.infer<typeof TransactionSchema>;

export const validateTransaction = (data: unknown) => {
  return TransactionSchema.safeParse(data);
};
