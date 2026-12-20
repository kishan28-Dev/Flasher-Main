// Gives an existing account admin rights.
// 1. Sign up normally on the website.
// 2. Run (in the Backend folder): npm run make-admin -- your@email.com
import mongoose from "mongoose";
import connectDB from "../src/db/index.js";
import { User } from "../src/models/user.model.js";

const email = process.argv[2]?.trim().toLowerCase();

async function main() {
  if (!email) {
    console.error("Usage: npm run make-admin -- your@email.com");
    process.exitCode = 1;
    return;
  }

  await connectDB();
  const user = await User.findOneAndUpdate({ email }, { $set: { role: "ADMIN" } }, { new: true });

  if (!user) {
    console.error(`No account found for ${email}. Sign up on the website first.`);
    process.exitCode = 1;
  } else {
    console.log(`${user.email} is now an ADMIN. Log out and log in again to see the Admin page.`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
