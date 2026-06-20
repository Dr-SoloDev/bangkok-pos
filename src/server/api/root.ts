import { authRouter } from "~/server/api/routers/auth";
import { branchRouter } from "~/server/api/routers/branch";
import { catalogRouter } from "~/server/api/routers/catalog";
import { categoryRouter } from "~/server/api/routers/category";
import { customerRouter } from "~/server/api/routers/customer";
import { dashboardRouter } from "~/server/api/routers/dashboard";
import { expenseRouter } from "~/server/api/routers/expense";
import { postRouter } from "~/server/api/routers/post";
import { productRouter } from "~/server/api/routers/product";
import { purchaseOrderRouter } from "~/server/api/routers/purchase-order";
import { saleLotRouter } from "~/server/api/routers/sale-lot";
import { saleRouter } from "~/server/api/routers/sale";
import { sellerRouter } from "~/server/api/routers/seller";
import { stockTransferRouter } from "~/server/api/routers/stock-transfer";
import { createCallerFactory, createTRPCRouter } from "~/server/api/trpc";

/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  auth: authRouter,
  post: postRouter,
  branch: branchRouter,
  seller: sellerRouter,
  category: categoryRouter,
  catalog: catalogRouter,
  purchaseOrder: purchaseOrderRouter,
  saleLot: saleLotRouter,
  stockTransfer: stockTransferRouter,
  expense: expenseRouter,
  customer: customerRouter,
  product: productRouter,
  sale: saleRouter,
  dashboard: dashboardRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;

/**
 * Create a server-side caller for the tRPC API.
 * @example
 * const trpc = createCaller(createContext);
 * const res = await trpc.post.all();
 *       ^? Post[]
 */
export const createCaller = createCallerFactory(appRouter);
