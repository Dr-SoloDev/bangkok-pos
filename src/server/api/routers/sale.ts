import { z } from "zod";

import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const saleRouter = createTRPCRouter({
  getAll: protectedProcedure
    .input(
      z
        .object({
          branchId: z.number().optional(),
          dateFrom: z.string().optional(),
          dateTo: z.string().optional(),
          status: z.enum(["COMPLETED", "VOID", "REFUNDED"]).optional(),
          limit: z.number().default(50),
          offset: z.number().default(0),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const where: Record<string, unknown> = {};
      if (input?.branchId) where.branchId = input.branchId;
      if (input?.status) where.status = input.status;
      if (input?.dateFrom || input?.dateTo) {
        where.createdAt = {};
        if (input?.dateFrom) (where.createdAt as Record<string, unknown>).gte = new Date(input.dateFrom);
        if (input?.dateTo) (where.createdAt as Record<string, unknown>).lte = new Date(input.dateTo);
      }

      const [items, total] = await Promise.all([
        ctx.db.sale.findMany({
          where,
          include: { _count: { select: { items: true } } },
          orderBy: { createdAt: "desc" },
          take: input?.limit ?? 50,
          skip: input?.offset ?? 0,
        }),
        ctx.db.sale.count({ where }),
      ]);

      return { items, total };
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.sale.findUnique({
        where: { id: input.id },
        include: {
          items: {
            include: { product: { select: { name: true } } },
          },
        },
      });
    }),

  create: protectedProcedure
    .input(
      z.object({
        branchId: z.number(),
        customerId: z.number().optional(),
        totalAmount: z.number(),
        paymentMethod: z.string().max(30).optional(),
        notes: z.string().optional(),
        items: z
          .array(
            z.object({
              productId: z.number(),
              quantity: z.number(),
              unitPrice: z.number(),
              subtotal: z.number(),
              selectedTier: z.number().int().optional(),
            }),
          )
          .min(1),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.db.sale.create({
        data: {
          branchId: input.branchId,
          customerId: input.customerId,
          totalAmount: input.totalAmount,
          paymentMethod: input.paymentMethod,
          notes: input.notes,
          items: {
            create: input.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              subtotal: item.subtotal,
              selectedTier: item.selectedTier,
            })),
          },
        },
        include: { items: true },
      });
    }),

  void: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.sale.update({
        where: { id: input.id },
        data: { status: "VOID" },
      });
    }),
});
