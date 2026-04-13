import { api } from "@/trpc/react";
import React, { type Ref, useImperativeHandle, useRef, useState, useEffect } from "react";
import { FormDialog, type FromDialogRef } from "@/components/form-dialog";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { type ProductCategory } from "@prisma/client";
import { Smartphone, Home, Shirt, Phone, Laptop, Sofa, Refrigerator, Package, type LucideIcon } from "lucide-react";

type ViewType = "edit" | "view" | "add";

export interface CategoryDialogRefType {
  setModel(open: boolean, type: ViewType, category?: ProductCategory): void;
}

export interface CategoryDialogType {
  reloadList: () => void;
}

const ICON_OPTIONS = [
  { name: "Smartphone", label: "手机" },
  { name: "Home", label: "家居" },
  { name: "Shirt", label: "服装" },
  { name: "Phone", label: "电话" },
  { name: "Laptop", label: "电脑" },
  { name: "Sofa", label: "沙发" },
  { name: "Refrigerator", label: "冰箱" },
  { name: "Package", label: "包裹" },
];

const STATUS_OPTIONS = [
  { key: "0", title: "启用" },
  { key: "1", title: "禁用" },
];

function Index(params: CategoryDialogType, ref: Ref<CategoryDialogRefType>) {
  const [open, setOpen] = useState(false);
  const [viewType, setViewType] = useState<ViewType>("add");
  const [id, setId] = useState<string>();
  const [level1Options, setLevel1Options] = useState<Array<{ key: string; title: string }>>([]);
  const formRef = useRef<FromDialogRef>(null);
  const { toast } = useToast();

  const level1CategoriesApi = api.productCategory.getLevel1Categories.useMutation({
    onSuccess(data) {
      const options = data.map((cat) => ({
        key: cat.id,
        title: cat.name,
      }));
      setLevel1Options([{ key: "", title: "无（作为一级分类）" }, ...options]);
    },
  });

  const setModel = (open: boolean, type: ViewType, category?: ProductCategory) => {
    setOpen(open);
    setViewType(type);
    category && setId(category.id);
    if (open) {
      // 加载一级分类选项
      level1CategoriesApi.mutate({ excludeId: category?.id });
      
      if (category && ["view", "edit"].includes(type)) {
        requestAnimationFrame(() => {
          formRef?.current?.setFormData({
            ...category,
            parentId: category.parentId ?? "",
          });
        });
      } else {
        requestAnimationFrame(() => {
          formRef?.current?.setFormData({
            name: "",
            code: "",
            description: "",
            parentId: "",
            sortOrder: 0,
            status: "0",
            icon: "",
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

  const categoryUpdateApi = api.productCategory.updateCategory.useMutation({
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
        title: "修改分类失败",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const categoryCreateApi = api.productCategory.createCategory.useMutation({
    async onSuccess(data) {
      if (data.id) {
        toast({
          title: "添加分类成功",
        });
        setOpen(false);
        params.reloadList();
      }
    },
    onError(error) {
      toast({
        title: "添加分类失败",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const submit = async (values: any) => {
    const data = {
      ...values,
      parentId: values.parentId || null,
      sortOrder: Number(values.sortOrder) || 0,
    };

    if (viewType === "edit" && id) {
      categoryUpdateApi.mutate({
        ...data,
        id,
      });
      return;
    }
    categoryCreateApi.mutate(data);
  };

  const iconOptions = ICON_OPTIONS.map(({ name, label }) => ({
    key: name,
    title: label,
  }));

  return (
    <FormDialog
      ref={formRef}
      open={open}
      setOpen={setOpen}
      onSubmit={submit}
      title={viewType === "add" ? "新增分类" : viewType === "edit" ? "编辑分类" : "查看分类"}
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
          options: level1Options,
          defaultValue: "",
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
        {
          title: "排序",
          key: "sortOrder",
          type: "Input",
          inputType: "number",
          defaultValue: 0,
          rule: z.number().min(0, "排序必须大于等于0"),
          disabled: viewType === "view",
        },
        {
          title: "状态",
          key: "status",
          type: "RadioGroup",
          defaultValue: "0",
          rule: z.string().min(1, "请选择状态"),
          options: STATUS_OPTIONS,
          disabled: viewType === "view",
        },
        {
          title: "图标",
          key: "icon",
          type: "Select",
          options: [{ key: "", title: "无" }, ...iconOptions],
          defaultValue: "",
          disabled: viewType === "view",
        },
      ]}
    />
  );
}
export default React.forwardRef<CategoryDialogRefType, CategoryDialogType>(Index);
