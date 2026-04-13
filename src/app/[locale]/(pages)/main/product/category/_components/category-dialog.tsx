"use client";

import { api } from "@/trpc/react";
import React, { type Ref, useImperativeHandle, useRef, useState } from "react";
import { FormDialog, type FromDialogRef } from "@/components/form-dialog";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { type ProductCategory } from "@prisma/client";
import { type CategoryTreeType } from "@/server/api/routers/productCategory";

type ViewType = "edit" | "view" | "add";

export interface CategoryDialogRefType {
  setModel(open: boolean, type: ViewType, category?: ProductCategory): void;
}

export interface CategoryDialogType {
  reloadList: () => void;
}

const STATUS = {
  "0": "启用",
  "1": "禁用",
};

const CATEGORY_LEVEL = {
  1: "一级分类",
  2: "二级分类",
};

function Index(
  params: CategoryDialogType,
  ref: Ref<CategoryDialogRefType>,
) {
  const [open, setOpen] = useState(false);
  const [viewType, setViewType] = useState<ViewType>("add");
  const [id, setId] = useState<string>();
  const [parentCategories, setParentCategories] = useState<CategoryTreeType[]>(
    [],
  );
  const formRef = useRef<FromDialogRef>(null);
  const { toast } = useToast();

  const parentCategoriesApi = api.productCategory.getParentCategories.useMutation(
    {
      onSuccess(categories) {
        setParentCategories(categories);
      },
    },
  );

  const setModel = (
    open: boolean,
    type: ViewType,
    category?: ProductCategory,
  ) => {
    setOpen(open);
    setViewType(type);
    category && setId(category.id);
    if (open) {
      if (category && ["view", "edit"].includes(type)) {
        requestAnimationFrame(() => {
          formRef?.current?.setFormData({
            ...category,
            level: String(category.level),
          });
        });
      }
      parentCategoriesApi.mutate();
    }
  };

  useImperativeHandle(
    ref,
    () => ({
      setModel,
    }),
    [],
  );

  const updateCategoryApi = api.productCategory.updateCategory.useMutation({
    async onSuccess(data) {
      if (data.id) {
        toast({
          title: "修改分类成功",
        });
        setOpen(false);
        params.reloadList();
      }
    },
    onError(error) {
      toast({
        title: "修改失败",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const addCategoryApi = api.productCategory.createCategory.useMutation({
    async onSuccess(data) {
      if (data.id) {
        toast({
          type: "foreground",
          title: "添加分类成功",
        });
        setOpen(false);
        params.reloadList();
      }
    },
    onError(error) {
      toast({
        title: "添加失败",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const submit = async (category: ProductCategory & { level: string | number }) => {
    const submitData = {
      ...category,
      level: Number(category.level),
      parentId: category.parentId || null,
      description: category.description || null,
    };

    if (viewType === "edit" && id) {
      updateCategoryApi.mutate({
        ...submitData,
        id,
      });
      return;
    }
    addCategoryApi.mutate(submitData);
  };

  return (
    <FormDialog
      ref={formRef}
      open={open}
      setOpen={setOpen}
      onSubmit={submit}
      title={
        viewType === "add"
          ? "新增分类"
          : viewType === "edit"
            ? "编辑分类"
            : "分类详情"
      }
      formItems={[
        {
          title: "分类名称",
          key: "name",
          type: "Input",
          placeholder: "请输入分类名称",
          rule: z.string().min(1, "请输入分类名称"),
          defaultValue: "",
          disabled: viewType === "view",
        },
        {
          title: "分类层级",
          key: "level",
          type: "RadioGroup",
          placeholder: "请选择分类层级",
          rule: z.string().min(1, "请选择分类层级"),
          options: Object.keys(CATEGORY_LEVEL).map((key) => ({
            title: CATEGORY_LEVEL[key as unknown as keyof typeof CATEGORY_LEVEL],
            key,
          })),
          defaultValue: "1",
          disabled: viewType === "view",
        },
        {
          title: "父级分类",
          key: "parentId",
          type: "Select",
          options: parentCategories.map(({ id, name }) => ({
            title: name,
            key: id,
          })),
          placeholder: "请选择父级分类（二级分类需选择）",
          defaultValue: undefined,
          disabled: viewType === "view",
        },
        {
          title: "状态",
          key: "status",
          type: "RadioGroup",
          defaultValue: "0",
          rule: z.string().min(1, "请选择状态"),
          options: Object.keys(STATUS).map((key) => ({
            title: STATUS[key as keyof typeof STATUS],
            key,
          })),
          disabled: viewType === "view",
        },
        {
          title: "排序",
          key: "sort",
          type: "Input",
          defaultValue: 0,
          rule: z.number().min(0, "请输入排序"),
          inputType: "number",
          disabled: viewType === "view",
        },
        {
          title: "描述",
          key: "description",
          type: "Textarea",
          placeholder: "请输入分类描述",
          defaultValue: "",
          disabled: viewType === "view",
        },
      ]}
    />
  );
}

export default React.forwardRef<CategoryDialogRefType, CategoryDialogType>(
  Index,
);
