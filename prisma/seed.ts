import { PrismaClient } from "@prisma/client";
import { menus, roles, users, ruleMenus, productCategories } from "./data";

const prisma = new PrismaClient();

async function main() {
  await Promise.all(
    users.map(async (user) => {
      await prisma.user.create({
        data: user,
      });
    }),
  );

  await Promise.all(
    menus.map(async (menu) => {
      await prisma.menu.create({
        data: menu,
      });
    }),
  );

  await Promise.all(
    roles.map(async (role) => {
      await prisma.role.create({
        data: role,
      });
    }),
  );

  await Promise.all(
    ruleMenus.map(async (roleMenu) => {
      await prisma.roleMenu.create({
        data: roleMenu,
      });
    }),
  );

  // 先创建一级分类
  const level1Categories = productCategories.filter(c => c.level === 1);
  await Promise.all(
    level1Categories.map(async (category) => {
      await prisma.productCategory.create({
        data: category,
      });
    }),
  );

  // 再创建二级分类
  const level2Categories = productCategories.filter(c => c.level === 2);
  await Promise.all(
    level2Categories.map(async (category) => {
      await prisma.productCategory.create({
        data: category,
      });
    }),
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
