import { z } from "zod";

import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const saleLotRouter = createTRPCRouter({
  getAll: protectedProcedure
    .input(
      z
        .object({
          branchId: z.number().optional(),
          status: z.enum(["DRAFT", "CONFIRMED", "CANCELLED"]).optional(),
          dateFrom: z.string().optional(),
          dateTo: z.string().optional(),
          search: z.string().optional(),
          limit: z.number().default(50),
          offset: z.number().default(0),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const where: Record<string, unknown> = {};
      if (input?.branchId) where.branchId = input.branchId;
      if (input?.status) where.status = input.status;
      if (input?.search) {
        where.OR = [
          { referenceNo: { contains: input.search } },
          { buyerName: { contains: input.search } },
        ];
      }
      if (input?.dateFrom || input?.dateTo) {
        where.saleDate = {};
        if (input?.dateFrom) (where.saleDate as Record<string, unknown>).gte = new Date(input.dateFrom);
        if (input?.dateTo) (where.saleDate as Record<string, unknown>).lte = new Date(input.dateTo);
      }

      const [items, total] = await Promise.all([
        ctx.db.saleLot.findMany({
          where,
          include: {
            branch: { select: { name: true, code: true } },
            createdByUser: { select: { name: true } },
            _count: { select: { items: true } },
          },
          orderBy: { saleDate: "desc" },
          take: input?.limit ?? 50,
          skip: input?.offset ?? 0,
        }),
        ctx.db.saleLot.count({ where }),
      ]);

      return { items, total };
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.saleLot.findUnique({
        where: { id: input.id },
        include: {
          branch: true,
          createdByUser: { select: { name: true } },
          updatedByUser: { select: { name: true } },
          items: {
            include: {
              catalog: { select: { name: true, code: true } },
              category: { select: { name: true } },
            },
          },
        },
      });
    }),

  create: protectedProcedure
    .input(
      z.object({
        branchId: z.number(),
        buyerName: z.string().min(1).max(150),
        saleDate: z.string().optional(),
        totalAmount: z.number(),
        totalCost: z.number().optional(),
        notes: z.string().optional(),
        items: z.array(
          z.object({
            catalogId: z.number().optional(),
            itemName: z.string().max(255).optional(),
            categoryId: z.number().optional(),
            quantityKg: z.number(),
            unitPrice: z.number(),
            subtotal: z.number(),
            fifoCost: z.number().optional(),
          }),
        ).min(1),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const branch = await ctx.db.branch.findUniqueOrThrow({ where: { id: input.branchId } });
      const dateStr = input.saleDate ?? new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const count = await ctx.db.saleLot.count({ where: { branchId: input.branchId } });
      const referenceNo = `SO-${branch.code}-${dateStr}-${(count + 1).toString().padStart(3, "0")}`;

      return ctx.db.saleLot.create({
        data: {
          referenceNo,
          branchId: input.branchId,
          buyerName: input.buyerName,
          saleDate: input.saleDate ? new Date(input.saleDate) : new Date(),
          totalAmount: input.totalAmount,
          totalCost: input.totalCost,
          notes: input.notes,
          status: "DRAFT",
          createdBy: ctx.session.user.id,
          items: {
            create: input.items.map((item) => ({
              catalogId: item.catalogId,
              itemName: item.itemName,
              categoryId: item.categoryId,
              quantityKg: item.quantityKg,
              unitPrice: item.unitPrice,
              subtotal: item.subtotal,
              fifoCost: item.fifoCost,
            })),
          },
        },
        include: { items: true },
      });
    }),

  confirm: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.saleLot.update({
        where: { id: input.id },
        data: {
          status: "CONFIRMED",
          updatedBy: ctx.session.user.id,
        },
      });
    }),

  cancel: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.saleLot.update({
        where: { id: input.id },
        data: {
          status: "CANCELLED",
          updatedBy: ctx.session.user.id,
        },
      });
    }),

  updateProfit: protectedProcedure
    .input(z.object({ id: z.number(), profit: z.number() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.saleLot.update({
        where: { id: input.id },
        data: { profit: input.profit },
      });
    }),
});
