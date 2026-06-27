import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "check_db.js",
    "list_models.js",
    "test_embedding.js",
    "test_indexing.js",
    "test_rag_pipeline_fixed.ts",
    "test_rag_direct.ts",
    "test_raw_insert.ts",
  ]),
]);

export default eslintConfig;
