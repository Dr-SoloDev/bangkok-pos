import { z } from "zod";

import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const stockTransferRouter = createTRPCRouter({
  getAll: protectedProcedure
    .input(
      z
        .object({
          branchId: z.number().optional(),
          status: z.enum(["PENDING", "CONFIRMED", "CANCELLED"]).optional(),
          limit: z.number().default(50),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const where: Record<string, unknown> = {};
      if (input?.branchId) {
        where.OR = [{ fromBranchId: input.branchId }, { toBranchId: input.branchId }];
      }
      if (input?.status) where.status = input.status;

      return ctx.db.stockTransfer.findMany({
        where,
        include: {
          fromBranch: { select: { name: true, code: true } },
          toBranch: { select: { name: true, code: true } },
          category: { select: { name: true } },
          createdByUser: { select: { name: true } },
          confirmedByUser: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
        take: input?.limit ?? 50,
      });
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.stockTransfer.findUnique({
        where: { id: input.id },
        include: {
          fromBranch: true,
          toBranch: true,
          category: true,
          createdByUser: { select: { name: true } },
          confirmedByUser: { select: { name: true } },
        },
      });
    }),

  create: protectedProcedure
    .input(
      z.object({
        fromBranchId: z.number(),
        toBranchId: z.number(),
        categoryId: z.number(),
        weightKg: z.number(),
        note: z.string().max(255).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const referenceNo = `ST-${dateStr}-${Date.now().toString(36).toUpperCase()}`;

      return ctx.db.stockTransfer.create({
        data: {
          referenceNo,
          ...input,
          createdBy: ctx.session.user.id,
        },
        include: {
          fromBranch: { select: { name: true } },
          toBranch: { select: { name: true } },
          category: { select: { name: true } },
        },
      });
    }),

  confirm: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.stockTransfer.update({
        where: { id: input.id },
        data: {
          status: "CONFIRMED",
          confirmedBy: ctx.session.user.id,
          confirmedAt: new Date(),
        },
      });
    }),

  cancel: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.stockTransfer.update({
        where: { id: input.id },
        data: { status: "CANCELLED" },
      });
    }),
});
