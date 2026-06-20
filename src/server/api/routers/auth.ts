import { z } from "zod";

import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
} from "~/server/api/trpc";
import { signIn } from "~/server/auth";

export const authRouter = createTRPCRouter({
  login: publicProcedure
    .input(
      z.object({
        username: z.string().min(1),
        password: z.string().min(1),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const result = await signIn("credentials", {
          username: input.username,
          password: input.password,
          redirect: false,
        });

        if (!result || result.error) {
          return { success: false, error: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง" };
        }

        return { success: true, error: null };
      } catch (error) {
        return { success: false, error: "เกิดข้อผิดพลาดในการเข้าสู่ระบบ" };
      }
    }),

  getSession: protectedProcedure.query(async ({ ctx }) => {
    return ctx.session;
  }),

  register: publicProcedure
    .input(
      z.object({
        username: z.string().min(3).max(50),
        password: z.string().min(6),
        name: z.string().min(1).max(100),
        email: z.string().email().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.user.findUnique({
        where: { username: input.username },
      });

      if (existing) {
        return { success: false, error: "ชื่อผู้ใช้นี้มีอยู่ในระบบแล้ว" };
      }

      const bcrypt = await import("bcryptjs");
      const hashedPassword = await bcrypt.hash(input.password, 10);

      const user = await ctx.db.user.create({
        data: {
          username: input.username,
          password: hashedPassword,
          name: input.name,
          email: input.email,
          role: "STAFF",
          isActive: true,
        },
      });

      return { success: true, userId: user.id };
    }),
});
