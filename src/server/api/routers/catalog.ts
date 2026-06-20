import { z } from "zod";

import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

const tierPriceSchema = z.object({
  label: z.string(),
  price: z.number(),
});

export const catalogRouter = createTRPCRouter({
  getAll: protectedProcedure
    .input(
      z
        .object({
          categoryId: z.number().optional(),
          search: z.string().optional(),
          isActive: z.boolean().optional(),
          limit: z.number().default(100),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const where: Record<string, unknown> = {};
      if (input?.categoryId) where.categoryId = input.categoryId;
      if (input?.search) {
        where.OR = [
          { name: { contains: input.search } },
          { code: { contains: input.search } },
        ];
      }
      if (input?.isActive !== undefined) where.isActive = input.isActive;

      return ctx.db.catalogItem.findMany({
        where,
        include: { category: { select: { name: true } } },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        take: input?.limit ?? 100,
      });
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.catalogItem.findUnique({
        where: { id: input.id },
        include: { category: true },
      });
    }),

  create: protectedProcedure
    .input(
      z.object({
        code: z.string().min(1).max(30),
        name: z.string().min(1).max(200),
        categoryId: z.number(),
        defaultPrice: z.number().optional(),
        defaultUnit: z.string().max(20).optional(),
        tierPrices: z.array(tierPriceSchema).optional(),
        sortOrder: z.number().default(0),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.db.catalogItem.create({ data: input });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        code: z.string().max(30).optional(),
        name: z.string().max(200).optional(),
        categoryId: z.number().optional(),
        defaultPrice: z.number().optional(),
        defaultUnit: z.string().max(20).optional(),
        tierPrices: z.array(tierPriceSchema).optional(),
        isActive: z.boolean().optional(),
        sortOrder: z.number().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.db.catalogItem.update({ where: { id }, data });
    }),
});
