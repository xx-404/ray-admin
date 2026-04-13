import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { type ProductCategory, type Prisma } from "@prisma/client";

export interface CategoryTreeType extends ProductCategory {
  children?: CategoryTreeType[];
}

export const productCategoryRouter = createTRPCRouter({
  getCategoryList: protectedProcedure
    .input(
      z.object({
        pageSize: z.number(),
        pageNum: z.number(),
        name: z.string().optional(),
        status: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const where: Prisma.ProductCategoryWhereInput = {};
      if (input.name) {
        where.name = {
          contains: input.name,
        };
      }
      if (input.status) {
        where.status = input.status;
      }

      const list = await ctx.db.productCategory.findMany({
        skip: input.pageSize * (input.pageNum - 1),
        take: input.pageSize,
        orderBy: {
          sort: "asc",
        },
        include: {
          parent: true,
        },
        where,
      });

      const total = await ctx.db.productCategory.count({ where });

      return {
        list,
        total,
      };
    }),

  getCategoryTree: protectedProcedure.mutation(async ({ ctx }) => {
    const list = await ctx.db.productCategory.findMany({
      orderBy: {
        sort: "asc",
      },
      where: {
        status: "0",
      },
    });

    const tree: CategoryTreeType[] = [];
    const map: Record<string, CategoryTreeType> = {};

    list.forEach((row) => {
      map[row.id] = { ...row };
    });

    list.forEach((row) => {
      if (row.parentId && map[row.parentId]) {
        const parent = map[row.parentId];
        parent.children = parent.children
          ? [...parent.children, map[row.id]]
          : [map[row.id]];
      }
    });

    Object.keys(map).forEach((key) => {
      if (!map[key].parentId) {
        tree.push(map[key]);
      }
    });

    return tree;
  }),

  getCategoryById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.productCategory.findUnique({
        where: {
          id: input.id,
        },
        include: {
          parent: true,
        },
      });
    }),

  createCategory: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        level: z.number(),
        parentId: z.string().optional().nullable(),
        sort: z.number().default(0),
        status: z.string().default("0"),
        description: z.string().optional().nullable(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.db.productCategory.create({
        data: input as Prisma.ProductCategoryCreateInput,
      });
    }),

  updateCategory: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string(),
        level: z.number(),
        parentId: z.string().optional().nullable(),
        sort: z.number().default(0),
        status: z.string().default("0"),
        description: z.string().optional().nullable(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.db.productCategory.update({
        where: {
          id: input.id,
        },
        data: input,
      });
    }),

  deleteCategory: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const children = await ctx.db.productCategory.findMany({
        where: {
          parentId: input.id,
        },
      });

      if (children.length > 0) {
        throw new Error("该分类下存在子分类，无法删除");
      }

      return ctx.db.productCategory.delete({
        where: {
          id: input.id,
        },
      });
    }),

  getParentCategories: protectedProcedure.mutation(async ({ ctx }) => {
    return ctx.db.productCategory.findMany({
      where: {
        level: 1,
        status: "0",
      },
      orderBy: {
        sort: "asc",
      },
    });
  }),
});
