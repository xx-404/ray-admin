import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { type ProductCategory, type Prisma } from "@prisma/client";

interface CategoryItem extends ProductCategory {
  parentCategory?: ProductCategory;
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
    .query(async ({ ctx, input }) => {
      const where: Prisma.ProductCategoryWhereInput = {};
      
      if (input.name) {
        where.name = {
          contains: input.name,
        };
      }
      
      if (input.status) {
        where.status = input.status;
      }

      const list: CategoryItem[] = await ctx.db.productCategory.findMany({
        where,
        skip: input.pageSize * (input.pageNum - 1),
        take: input.pageSize,
        orderBy: {
          sortOrder: "asc",
        },
      });
      
      const total = await ctx.db.productCategory.count({ where });
      
      const allList = await ctx.db.productCategory.findMany();
      
      for (const category of list) {
        if (category.parentId) {
          category.parentCategory = allList.find(
            (it) => it.id === category.parentId,
          );
        }
      }
      
      return {
        list,
        total,
      };
    }),

  getCategoryTree: protectedProcedure.mutation(async ({ ctx }) => {
    const list = await ctx.db.productCategory.findMany({
      orderBy: {
        sortOrder: "asc",
      },
    });
    
    const tree: ProductCategory[] = [];
    const map: Record<string, ProductCategory & { children?: ProductCategory[] }> = {};
    
    list.forEach((row) => {
      map[row.id] = { ...row };
    });
    
    list.forEach((row) => {
      if (row.parentId && map[row.parentId]) {
        const parent = map[row.parentId];
        map[row.parentId] = {
          ...parent,
          children: parent.children
            ? [...parent.children, map[row.id]!]
            : [map[row.id]!],
        };
      }
    });
    
    Object.keys(map).forEach((key) => {
      if (!map[key]?.parentId) {
        tree.push(map[key]!);
      }
    });
    
    return tree;
  }),

  getCategoryById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const category = await ctx.db.productCategory.findFirst({
        where: input,
        include: {
          parent: true,
        },
      });
      return category;
    }),

  createCategory: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        code: z.string(),
        parentId: z.string().optional().nullable(),
        description: z.string().optional().nullable(),
        sortOrder: z.number().optional(),
        status: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.db.productCategory.create({
        data: {
          name: input.name,
          code: input.code,
          parentId: input.parentId,
          description: input.description,
          sortOrder: input.sortOrder ?? 0,
          status: input.status ?? "0",
        },
      });
    }),

  updateCategory: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().optional(),
        code: z.string().optional(),
        parentId: z.string().optional().nullable(),
        description: z.string().optional().nullable(),
        sortOrder: z.number().optional(),
        status: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.db.productCategory.update({
        where: { id },
        data,
      });
    }),

  deleteCategory: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const children = await ctx.db.productCategory.findFirst({
        where: { parentId: input.id },
      });
      
      if (children) {
        throw new Error("该分类下存在子分类，无法删除");
      }
      
      return ctx.db.productCategory.delete({
        where: { id: input.id },
      });
    }),

  getParentCategories: protectedProcedure.mutation(async ({ ctx }) => {
    return ctx.db.productCategory.findMany({
      where: {
        parentId: null,
      },
      orderBy: {
        sortOrder: "asc",
      },
    });
  }),
});
