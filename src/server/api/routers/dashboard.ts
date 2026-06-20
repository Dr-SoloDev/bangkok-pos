import { z } from "zod";

import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const dashboardRouter = createTRPCRouter({
  summary: protectedProcedure
    .input(
      z
        .object({
          branchId: z.number().optional(),
          dateFrom: z.string().optional(),
          dateTo: z.string().optional(),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const dateFrom = input?.dateFrom
        ? new Date(input.dateFrom)
        : new Date(new Date().setHours(0, 0, 0, 0));
      const dateTo = input?.dateTo ? new Date(input.dateTo) : new Date();
      const branchFilter = input?.branchId ? { branchId: input.branchId } : {};

      const whereDate = {
        createdAt: { gte: dateFrom, lte: dateTo },
        ...branchFilter,
      };

      const [
        purchaseCount,
        purchaseTotal,
        saleLotCount,
        saleLotTotal,
        expenseTotal,
        activeBranches,
        totalSellers,
      ] = await Promise.all([
        ctx.db.purchaseOrder.count({
          where: { ...whereDate, status: "CONFIRMED" },
        }),
        ctx.db.purchaseOrder.aggregate({
          where: { ...whereDate, status: "CONFIRMED" },
          _sum: { totalAmount: true },
        }),
        ctx.db.saleLot.count({
          where: {
            ...whereDate,
            createdAt: undefined,
            ...branchFilter,
            saleDate: { gte: dateFrom, lte: dateTo },
            status: "CONFIRMED",
          },
        }),
        ctx.db.saleLot.aggregate({
          where: {
            ...branchFilter,
            saleDate: { gte: dateFrom, lte: dateTo },
            status: "CONFIRMED",
          },
          _sum: { totalAmount: true, profit: true },
        }),
        ctx.db.businessExpense.aggregate({
          where: {
            ...branchFilter,
            expenseDate: { gte: dateFrom, lte: dateTo },
          },
          _sum: { amount: true },
        }),
        ctx.db.branch.count({ where: { isActive: true } }),
        ctx.db.seller.count(),
      ]);

      return {
        period: { from: dateFrom, to: dateTo },
        purchases: {
          count: purchaseCount,
          total: purchaseTotal._sum.totalAmount ?? 0,
        },
        saleLots: {
          count: saleLotCount,
          total: saleLotTotal._sum.totalAmount ?? 0,
          profit: saleLotTotal._sum.profit ?? 0,
        },
        expenses: {
          total: expenseTotal._sum.amount ?? 0,
        },
        activeBranches,
        totalSellers,
      };
    }),

  topSellers: protectedProcedure
    .input(
      z
        .object({
          branchId: z.number().optional(),
          limit: z.number().default(10),
          dateFrom: z.string().optional(),
          dateTo: z.string().optional(),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      // This is a simplified top-seller query
      // For real aggregation, use raw query or materialized view
      return ctx.db.seller.findMany({
        where: { isBlacklisted: false },
        include: { branch: { select: { name: true } } },
        orderBy: { fullName: "asc" },
        take: input?.limit ?? 10,
      });
    }),

  lowStockAlerts: protectedProcedure
    .input(
      z
        .object({
          branchId: z.number().optional(),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const where: Record<string, unknown> = {
        isActive: true,
        alertThreshold: { not: null },
      };
      if (input?.branchId) where.branchId = input.branchId;

      return ctx.db.category.findMany({
        where,
        select: {
          id: true,
          name: true,
          stockKg: true,
          alertThreshold: true,
          branch: { select: { name: true, code: true } },
        },
      });
    }),
});
