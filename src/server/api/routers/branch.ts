import { z } from "zod";

import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const branchRouter = createTRPCRouter({
  getAll: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db.branch.findMany({
      where: { isActive: true },
      orderBy: { code: "asc" },
    });
  }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.branch.findUnique({
        where: { id: input.id },
        include: {
          _count: { select: { users: true, sellers: true, purchaseOrders: true, saleLots: true } },
        },
      });
    }),

  create: protectedProcedure
    .input(
      z.object({
        code: z.string().min(1).max(10),
        name: z.string().min(1).max(100),
        address: z.string().optional(),
        phone: z.string().optional(),
        costMethod: z.enum(["FIFO", "WEIGHTED"]).default("FIFO"),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.db.branch.create({ data: input });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        code: z.string().min(1).max(10).optional(),
        name: z.string().min(1).max(100).optional(),
        address: z.string().optional(),
        phone: z.string().optional(),
        isActive: z.boolean().optional(),
        costMethod: z.enum(["FIFO", "WEIGHTED"]).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.db.branch.update({ where: { id }, data });
    }),

  toggleActive: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const branch = await ctx.db.branch.findUniqueOrThrow({ where: { id: input.id } });
      return ctx.db.branch.update({
        where: { id: input.id },
        data: { isActive: !branch.isActive },
      });
    }),
});
