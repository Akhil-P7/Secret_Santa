import type { NextConfig } from "next";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const file = resolve("amplify_outputs.json");
// The sandbox and Hosting generate this public client configuration before starting Next.
const outputs = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : undefined;
const config: NextConfig = {
  env: { NEXT_PUBLIC_COGNITO_CONFIG: JSON.stringify(outputs?.auth ?? null) },
};
export default config;
