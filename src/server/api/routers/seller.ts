import { z } from "zod";

import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const sellerRouter = createTRPCRouter({
  getAll: protectedProcedure
    .input(
      z
        .object({
          branchId: z.number().optional(),
          search: z.string().optional(),
          blacklisted: z.boolean().optional(),
          limit: z.number().default(50),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const where: Record<string, unknown> = {};
      if (input?.branchId) where.branchId = input.branchId;
      if (input?.search) {
        where.OR = [
          { fullName: { contains: input.search } },
          { phone: { contains: input.search } },
          { idCard: { contains: input.search } },
        ];
      }
      if (input?.blacklisted !== undefined) where.isBlacklisted = input.blacklisted;

      return ctx.db.seller.findMany({
        where,
        include: { branch: { select: { name: true, code: true } } },
        orderBy: { fullName: "asc" },
        take: input?.limit ?? 50,
      });
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.seller.findUnique({
        where: { id: input.id },
        include: {
          branch: true,
          purchaseOrders: {
            take: 10,
            orderBy: { createdAt: "desc" },
            include: { _count: { select: { items: true } } },
          },
        },
      });
    }),

  create: protectedProcedure
    .input(
      z.object({
        fullName: z.string().min(1).max(100),
        idCard: z.string().max(20).optional(),
        phone: z.string().max(20).optional(),
        address: z.string().optional(),
        vehiclePlate: z.string().max(20).optional(),
        branchId: z.number(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.db.seller.create({ data: input });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        fullName: z.string().min(1).max(100).optional(),
        idCard: z.string().max(20).optional(),
        phone: z.string().max(20).optional(),
        address: z.string().optional(),
        vehiclePlate: z.string().max(20).optional(),
        isBlacklisted: z.boolean().optional(),
        blacklistReason: z.string().max(255).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      const updateData: Record<string, unknown> = { ...data };
      if (data.isBlacklisted) {
        updateData.blacklistedAt = new Date();
      } else if (data.isBlacklisted === false) {
        updateData.blacklistedAt = null;
        updateData.blacklistReason = null;
      }
      return ctx.db.seller.update({ where: { id }, data: updateData });
    }),

  blacklist: protectedProcedure
    .input(z.object({ id: z.number(), reason: z.string().max(255) }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.seller.update({
        where: { id: input.id },
        data: { isBlacklisted: true, blacklistReason: input.reason, blacklistedAt: new Date() },
      });
    }),

  unblacklist: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.seller.update({
        where: { id: input.id },
        data: { isBlacklisted: false, blacklistReason: null, blacklistedAt: null },
      });
    }),
});
