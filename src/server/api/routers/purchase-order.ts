import { z } from "zod";

import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const purchaseOrderRouter = createTRPCRouter({
  getAll: protectedProcedure
    .input(
      z
        .object({
          branchId: z.number().optional(),
          sellerId: z.number().optional(),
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
      if (input?.sellerId) where.sellerId = input.sellerId;
      if (input?.status) where.status = input.status;
      if (input?.search) {
        where.referenceNo = { contains: input.search };
      }
      if (input?.dateFrom || input?.dateTo) {
        where.createdAt = {};
        if (input?.dateFrom) (where.createdAt as Record<string, unknown>).gte = new Date(input.dateFrom);
        if (input?.dateTo) (where.createdAt as Record<string, unknown>).lte = new Date(input.dateTo);
      }

      const [items, total] = await Promise.all([
        ctx.db.purchaseOrder.findMany({
          where,
          include: {
            seller: { select: { fullName: true } },
            branch: { select: { name: true, code: true } },
            user: { select: { name: true } },
            _count: { select: { items: true } },
          },
          orderBy: { createdAt: "desc" },
          take: input?.limit ?? 50,
          skip: input?.offset ?? 0,
        }),
        ctx.db.purchaseOrder.count({ where }),
      ]);

      return { items, total };
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.purchaseOrder.findUnique({
        where: { id: input.id },
        include: {
          seller: true,
          branch: true,
          user: { select: { name: true, username: true } },
          cancelledByUser: { select: { name: true } },
          items: {
            include: {
              catalog: { select: { name: true, code: true } },
              category: { select: { name: true } },
            },
            orderBy: { id: "asc" },
          },
          photos: { orderBy: { uploadedAt: "desc" } },
        },
      });
    }),

  create: protectedProcedure
    .input(
      z.object({
        branchId: z.number(),
        sellerId: z.number(),
        totalAmount: z.number(),
        paymentMethod: z.string().max(30).optional(),
        notes: z.string().optional(),
        items: z.array(
          z.object({
            catalogId: z.number().optional(),
            categoryId: z.number(),
            description: z.string().max(255).optional(),
            quantity: z.number(),
            unitPrice: z.number(),
            totalPrice: z.number(),
            priceTier: z.number().int().optional(),
            weightDeduction: z.number().default(0),
          }),
        ).min(1),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const referenceNo = `PO-${input.branchId}-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Date.now().toString(36).toUpperCase()}`;

      return ctx.db.purchaseOrder.create({
        data: {
          referenceNo,
          branchId: input.branchId,
          sellerId: input.sellerId,
          userId: ctx.session.user.id,
          totalAmount: input.totalAmount,
          paymentMethod: input.paymentMethod,
          notes: input.notes,
          status: "DRAFT",
          items: {
            create: input.items.map((item) => ({
              catalogId: item.catalogId,
              categoryId: item.categoryId,
              description: item.description,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              totalPrice: item.totalPrice,
              priceTier: item.priceTier,
              weightDeduction: item.weightDeduction,
            })),
          },
        },
        include: {
          seller: true,
          items: { include: { category: true } },
        },
      });
    }),

  confirm: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.purchaseOrder.update({
        where: { id: input.id },
        data: { status: "CONFIRMED" },
      });
    }),

  cancel: protectedProcedure
    .input(z.object({ id: z.number(), reason: z.string().max(255).optional() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.purchaseOrder.update({
        where: { id: input.id },
        data: {
          status: "CANCELLED",
          cancelledAt: new Date(),
          cancelledBy: ctx.session.user.id,
          cancelReason: input.reason,
        },
      });
    }),
});
