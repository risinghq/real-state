// Runs before the build, which prerenders the listings it finds.
import { resetDatabase } from "./database";

await resetDatabase();
