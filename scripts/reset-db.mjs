import { rmSync } from "node:fs";
import path from "node:path";
const file = process.env.COY_DB_PATH ?? path.join(process.cwd(), "data", "db.json");
rmSync(file, { force: true });
console.log(`Removed ${file}. The demo starts fresh on the next request.`);
