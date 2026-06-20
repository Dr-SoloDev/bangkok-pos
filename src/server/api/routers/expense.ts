import { z } from "zod";

import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const expenseRouter = createTRPCRouter({
  getAll: protectedProcedure
    .input(
      z
        .object({
          branchId: z.number().optional(),
          category: z.string().optional(),
          dateFrom: z.string().optional(),
          dateTo: z.string().optional(),
          limit: z.number().default(50),
          offset: z.number().default(0),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const where: Record<string, unknown> = {};
      if (input?.branchId) where.branchId = input.branchId;
      if (input?.category) where.category = input.category;
      if (input?.dateFrom || input?.dateTo) {
        where.expenseDate = {};
        if (input?.dateFrom) (where.expenseDate as Record<string, unknown>).gte = new Date(input.dateFrom);
        if (input?.dateTo) (where.expenseDate as Record<string, unknown>).lte = new Date(input.dateTo);
      }

      const [items, total] = await Promise.all([
        ctx.db.businessExpense.findMany({
          where,
          include: {
            branch: { select: { name: true } },
            createdByUser: { select: { name: true } },
          },
          orderBy: { expenseDate: "desc" },
          take: input?.limit ?? 50,
          skip: input?.offset ?? 0,
        }),
        ctx.db.businessExpense.count({ where }),
      ]);

      return { items, total };
    }),

  create: protectedProcedure
    .input(
      z.object({
        branchId: z.number(),
        expenseDate: z.string(),
        category: z.string().max(50).default("อื่นๆ"),
        amount: z.number(),
        note: z.string().max(255).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.db.businessExpense.create({
        data: {
          ...input,
          expenseDate: new Date(input.expenseDate),
          createdBy: ctx.session.user.id,
        },
      });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        category: z.string().max(50).optional(),
        amount: z.number().optional(),
        note: z.string().max(255).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.db.businessExpense.update({ where: { id }, data });
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.businessExpense.delete({ where: { id: input.id } });
    }),
});
