import { api } from "@/trpc/react";
import React, { type Ref, useImperativeHandle, useRef, useState } from "react";
import { FormDialog, type FromDialogRef } from "@/components/form-dialog";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { type ProductCategory } from "@prisma/client";

type ViewType = "edit" | "view" | "add";

export interface ProductCategoryDialogRefType {
  setModel(open: boolean, type: ViewType, category?: ProductCategory): void;
}

export interface ProductCategoryDialogType {
  reloadList: () => void;
}

function Index(
  params: ProductCategoryDialogType,
  ref: Ref<ProductCategoryDialogRefType>,
) {
  const [open, setOpen] = useState(false);
  const [viewType, setViewType] = useState<ViewType>("add");
  const [id, setId] = useState<string>();
  const [parentOptions, setParentOptions] = useState<
    Array<{ id: string; name: string }>
  >([]);
  const formRef = useRef<FromDialogRef>(null);
  const { toast } = useToast();

  const parentApi = api.productCategory.getParentCategories.useMutation({
    onSuccess(data) {
      setParentOptions(data);
    },
  });

  const setModel = (open: boolean, type: ViewType, category?: ProductCategory) => {
    setOpen(open);
    setViewType(type);
    if (category) {
      setId(category.id);
    }
    if (open) {
      parentApi.mutate();
      if (category && ["view", "edit"].includes(type)) {
        requestAnimationFrame(() => {
          formRef?.current?.setFormData({
            ...category,
            parentId: category.parentId ?? "",
          });
        });
      }
    }
  };

  useImperativeHandle(
    ref,
    () => ({
      setModel,
    }),
    [],
  );

  const updateApi = api.productCategory.updateCategory.useMutation({
    async onSuccess() {
      toast({
        title: "修改分类成功",
      });
      setOpen(false);
      params.reloadList();
    },
    onError(error) {
      toast({
        title: "修改失败",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const createApi = api.productCategory.createCategory.useMutation({
    async onSuccess() {
      toast({
        title: "创建分类成功",
      });
      setOpen(false);
      params.reloadList();
    },
    onError(error) {
      toast({
        title: "创建失败",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const submit = async (data: Record<string, any>) => {
    if (viewType === "edit" && id) {
      updateApi.mutate({
        id,
        name: data.name,
        code: data.code,
        parentId: data.parentId || null,
        description: data.description,
        sortOrder: data.sortOrder,
        status: data.status,
      });
      return;
    }
    createApi.mutate({
      name: data.name,
      code: data.code,
      parentId: data.parentId || null,
      description: data.description,
      sortOrder: data.sortOrder,
      status: data.status,
    });
  };

  return (
    <FormDialog
      ref={formRef}
      open={open}
      setOpen={setOpen}
      onSubmit={submit}
      title={viewType === "view" ? "分类详情" : viewType === "edit" ? "编辑分类" : "新增分类"}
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
          title: "分类编码",
          key: "code",
          type: "Input",
          placeholder: "请输入分类编码",
          rule: z.string().min(1, "请输入分类编码"),
          defaultValue: "",
          disabled: viewType === "view" || viewType === "edit",
        },
        {
          title: "父级分类",
          key: "parentId",
          type: "Select",
          options: parentOptions.map(({ id, name }) => ({
            title: name,
            key: id,
          })),
          defaultValue: "",
          disabled: viewType === "view",
        },
        {
          title: "描述",
          key: "description",
          type: "Textarea",
          placeholder: "请输入描述",
          defaultValue: "",
          disabled: viewType === "view",
        },
        {
          title: "排序",
          key: "sortOrder",
          type: "Input",
          defaultValue: 0,
          rule: z.number().min(0, "请输入排序"),
          inputType: "number",
          disabled: viewType === "view",
        },
        {
          title: "状态",
          key: "status",
          type: "RadioGroup",
          defaultValue: "0",
          rule: z.string().min(1, "请选择状态"),
          options: [
            { title: "启用", key: "0" },
            { title: "停用", key: "1" },
          ],
          disabled: viewType === "view",
        },
      ]}
    />
  );
}

export default React.forwardRef<ProductCategoryDialogRefType, ProductCategoryDialogType>(
  Index,
);
