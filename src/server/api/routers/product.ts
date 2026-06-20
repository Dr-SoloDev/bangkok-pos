import { z } from "zod";

import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const productRouter = createTRPCRouter({
  getAll: protectedProcedure
    .input(
      z
        .object({
          branchId: z.number().optional(),
          categoryId: z.number().optional(),
          search: z.string().optional(),
          isActive: z.boolean().optional(),
          limit: z.number().default(100),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const where: Record<string, unknown> = {};
      if (input?.branchId) where.branchId = input.branchId;
      if (input?.categoryId) where.categoryId = input.categoryId;
      if (input?.search) where.name = { contains: input.search };
      if (input?.isActive !== undefined) where.isActive = input.isActive;

      return ctx.db.product.findMany({
        where,
        include: { category: { select: { name: true } } },
        orderBy: { name: "asc" },
        take: input?.limit ?? 100,
      });
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.product.findUnique({
        where: { id: input.id },
        include: { category: true, branch: { select: { name: true } } },
      });
    }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1).max(200),
        categoryId: z.number().optional(),
        branchId: z.number(),
        price: z.number().optional(),
        priceTier1: z.number().optional(),
        priceTier2: z.number().optional(),
        priceTier3: z.number().optional(),
        stock: z.number().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.db.product.create({ data: input });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().min(1).max(200).optional(),
        categoryId: z.number().optional(),
        price: z.number().optional(),
        priceTier1: z.number().optional(),
        priceTier2: z.number().optional(),
        priceTier3: z.number().optional(),
        stock: z.number().optional(),
        isActive: z.boolean().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.db.product.update({ where: { id }, data });
    }),

  search: protectedProcedure
    .input(z.object({ query: z.string().min(1), branchId: z.number() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.product.findMany({
        where: {
          branchId: input.branchId,
          isActive: true,
          name: { contains: input.query },
        },
        take: 20,
        orderBy: { name: "asc" },
      });
    }),
});
