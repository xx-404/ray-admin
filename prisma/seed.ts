import { PrismaClient } from "@prisma/client";
import { menus, roles, users, ruleMenus, productCategories } from "./data";

const prisma = new PrismaClient();

async function main() {
  for (const user of users) {
    await prisma.user.upsert({
      where: { id: user.id },
      update: user,
      create: user,
    });
  }

  for (const menu of menus) {
    await prisma.menu.upsert({
      where: { key: menu.key },
      update: menu,
      create: menu,
    });
  }

  for (const role of roles) {
    await prisma.role.upsert({
      where: { roleKey: role.roleKey },
      update: role,
      create: role,
    });
  }

  for (const roleMenu of ruleMenus) {
    await prisma.roleMenu.upsert({
      where: { id: roleMenu.id },
      update: roleMenu,
      create: roleMenu,
    });
  }

  const parentCategories = productCategories.filter((c) => !c.parentId);
  const childCategories = productCategories.filter((c) => c.parentId);

  for (const category of parentCategories) {
    await prisma.productCategory.upsert({
      where: { id: category.id },
      update: category,
      create: category,
    });
  }

  for (const category of childCategories) {
    await prisma.productCategory.upsert({
      where: { id: category.id },
      update: category,
      create: category,
    });
  }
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
