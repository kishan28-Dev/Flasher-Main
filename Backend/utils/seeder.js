// Fills the database with the starter styles and products.
//   npm run db:seed     -> adds or updates the starter data (safe to run again)
//   npm run db:destroy  -> deletes ALL categories and products
import mongoose from "mongoose";
import connectDB from "../src/db/index.js";
import { Product } from "../src/models/product.model.js";
import { Category } from "../src/models/category.model.js";
import { categories, products } from "./seedData.js";

const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const importData = async () => {
  const slugToId = {};
  for (const category of categories) {
    const doc = await Category.findOneAndUpdate({ slug: category.slug }, { $set: category }, { upsert: true, new: true });
    slugToId[category.slug] = doc._id;
  }
  console.log(`Categories ready: ${categories.length}`);

  // Matched by name, so running the seeder again updates products instead of duplicating them,
  // and carts, wishlists and orders that point to them keep working.
  for (const { categorySlug, image, ...product } of products) {
    await Product.findOneAndUpdate(
      { name: product.name },
      {
        $set: {
          ...product,
          category: slugToId[categorySlug],
          productImage: { public_id: `external/seed-${slugify(product.name)}`, url: image },
        },
      },
      { upsert: true, new: true, runValidators: true }
    );
  }
  console.log(`Products ready: ${products.length}`);
};

const destroyData = async () => {
  await Category.deleteMany();
  await Product.deleteMany();
  console.log("All categories and products deleted.");
};

const run = async () => {
  await connectDB();
  if (process.argv[2] === "-d") await destroyData();
  else await importData();
};

run()
  .catch((error) => {
    console.error(`Seeder error: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
