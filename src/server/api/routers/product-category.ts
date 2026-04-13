import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { type Prisma } from "@prisma/client";

// 产品分类树节点类型
export interface CategoryTreeNode {
  id: string;
  name: string;
  code: string;
  description: string | null;
  parentId: string | null;
  level: number;
  sortOrder: number;
  status: string;
  icon: string | null;
  createdAt: Date;
  updatedAt: Date;
  children?: CategoryTreeNode[];
  parent?: {
    id: string;
    name: string;
    code: string;
  } | null;
}

export const productCategoryRouter = createTRPCRouter({
  // 分页查询分类列表
  getCategoryList: protectedProcedure
    .input(
      z.object({
        pageSize: z.number(),
        pageNum: z.number(),
        name: z.string().optional(),
        code: z.string().optional(),
        level: z.number().optional(),
        status: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const where: Prisma.ProductCategoryWhereInput = {};
      
      if (input.name) {
        where.name = { contains: input.name };
      }
      if (input.code) {
        where.code = { contains: input.code };
      }
      if (input.level !== undefined) {
        where.level = input.level;
      }
      if (input.status) {
        where.status = input.status;
      }

      const list = await ctx.db.productCategory.findMany({
        where,
        skip: input.pageSize * (input.pageNum - 1),
        take: input.pageSize,
        orderBy: [{ level: "asc" }, { sortOrder: "asc" }],
        include: {
          parent: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
        },
      });

      const total = await ctx.db.productCategory.count({ where });

      return {
        list,
        total,
      };
    }),

  // 获取分类树形结构
  getCategoryTree: protectedProcedure
    .input(
      z.object({
        status: z.string().optional(),
      }).optional(),
    )
    .mutation(async ({ ctx, input }) => {
      const where: Prisma.ProductCategoryWhereInput = {};
      if (input?.status) {
        where.status = input.status;
      }

      const list = await ctx.db.productCategory.findMany({
        where,
        orderBy: [{ level: "asc" }, { sortOrder: "asc" }],
      });

      const tree: CategoryTreeNode[] = [];
      const map: Record<string, CategoryTreeNode> = {};

      // 先构建所有节点
      list.forEach((row) => {
        map[row.id] = {
          ...row,
          children: [],
        };
      });

      // 构建树形结构
      list.forEach((row) => {
        if (row.parentId && map[row.parentId]) {
          const parent = map[row.parentId];
          if (parent.children) {
            parent.children.push(map[row.id]);
          }
        } else {
          tree.push(map[row.id]);
        }
      });

      return tree;
    }),

  // 根据ID查询分类详情
  getCategoryById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const category = await ctx.db.productCategory.findUnique({
        where: { id: input.id },
        include: {
          parent: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          children: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
        },
      });

      return category;
    }),

  // 创建分类
  createCategory: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, "分类名称不能为空"),
        code: z.string().min(1, "分类编码不能为空"),
        description: z.string().optional(),
        parentId: z.string().optional().nullable(),
        sortOrder: z.number().default(0),
        status: z.string().default("0"),
        icon: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      // 检查编码是否已存在
      const existing = await ctx.db.productCategory.findUnique({
        where: { code: input.code },
      });

      if (existing) {
        throw new Error("分类编码已存在");
      }

      // 计算层级
      let level = 1;
      if (input.parentId) {
        const parent = await ctx.db.productCategory.findUnique({
          where: { id: input.parentId },
        });
        if (parent) {
          level = parent.level + 1;
        }
      }

      const category = await ctx.db.productCategory.create({
        data: {
          name: input.name,
          code: input.code,
          description: input.description,
          parentId: input.parentId,
          level,
          sortOrder: input.sortOrder,
          status: input.status,
          icon: input.icon,
        },
      });

      return category;
    }),

  // 更新分类
  updateCategory: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().min(1, "分类名称不能为空"),
        code: z.string().min(1, "分类编码不能为空"),
        description: z.string().optional(),
        parentId: z.string().optional().nullable(),
        sortOrder: z.number().default(0),
        status: z.string().default("0"),
        icon: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;

      // 检查编码是否已被其他分类使用
      const existing = await ctx.db.productCategory.findFirst({
        where: {
          code: data.code,
          NOT: { id },
        },
      });

      if (existing) {
        throw new Error("分类编码已存在");
      }

      // 检查是否将父级设置为自己或自己的子级
      if (data.parentId === id) {
        throw new Error("不能将分类设置为自己的父级");
      }

      // 计算层级
      let level = 1;
      if (data.parentId) {
        const parent = await ctx.db.productCategory.findUnique({
          where: { id: data.parentId },
        });
        if (parent) {
          level = parent.level + 1;
        }
      }

      // 更新当前分类及其子分类的层级
      const updateChildrenLevel = async (categoryId: string, newLevel: number) => {
        const children = await ctx.db.productCategory.findMany({
          where: { parentId: categoryId },
        });
        
        for (const child of children) {
          await ctx.db.productCategory.update({
            where: { id: child.id },
            data: { level: newLevel + 1 },
          });
          await updateChildrenLevel(child.id, newLevel + 1);
        }
      };

      const category = await ctx.db.productCategory.update({
        where: { id },
        data: {
          ...data,
          level,
        },
      });

      // 更新子分类层级
      await updateChildrenLevel(id, level);

      return category;
    }),

  // 删除分类
  deleteCategory: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // 检查是否有子分类
      const children = await ctx.db.productCategory.findMany({
        where: { parentId: input.id },
      });

      if (children.length > 0) {
        throw new Error("该分类下存在子分类，请先删除子分类");
      }

      const category = await ctx.db.productCategory.delete({
        where: { id: input.id },
      });

      return category;
    }),

  // 获取所有一级分类（用于选择父级）
  getLevel1Categories: protectedProcedure
    .input(
      z.object({
        excludeId: z.string().optional(),
      }).optional(),
    )
    .mutation(async ({ ctx, input }) => {
      const where: Prisma.ProductCategoryWhereInput = {
        level: 1,
      };

      if (input?.excludeId) {
        where.NOT = { id: input.excludeId };
      }

      const categories = await ctx.db.productCategory.findMany({
        where,
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          code: true,
        },
      });

      return categories;
    }),
});
