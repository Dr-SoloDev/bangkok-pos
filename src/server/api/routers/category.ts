import { z } from "zod";

import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const categoryRouter = createTRPCRouter({
  getAll: protectedProcedure
    .input(
      z
        .object({
          branchId: z.number().optional(),
          isActive: z.boolean().optional(),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const where: Record<string, unknown> = {};
      if (input?.branchId) where.branchId = input.branchId;
      if (input?.isActive !== undefined) where.isActive = input.isActive;

      return ctx.db.category.findMany({
        where,
        include: { branch: { select: { name: true, code: true } } },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      });
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.category.findUnique({
        where: { id: input.id },
        include: {
          branch: true,
          _count: { select: { catalogItems: true, purchaseOrderItems: true } },
        },
      });
    }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1).max(100),
        branchId: z.number().optional(),
        description: z.string().max(255).optional(),
        defaultUnit: z.string().max(20).optional(),
        sortOrder: z.number().default(0),
        alertThreshold: z.number().optional(),
        requiresPreciousReceipt: z.boolean().default(false),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.db.category.create({ data: input });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().min(1).max(100).optional(),
        description: z.string().max(255).optional(),
        defaultUnit: z.string().max(20).optional(),
        sortOrder: z.number().optional(),
        isActive: z.boolean().optional(),
        alertThreshold: z.number().optional(),
        requiresPreciousReceipt: z.boolean().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.db.category.update({ where: { id }, data });
    }),
});
