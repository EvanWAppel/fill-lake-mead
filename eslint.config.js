import js from "@eslint/js";
import globals from "globals";

export default [
  // terrain.js is baked data, not code we maintain.
  { ignores: ["node_modules/", "site/terrain.js"] },
  js.configs.recommended,
  {
    files: ["site/**/*.js"],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ["test/**/*.js", "*.js"],
    languageOptions: { globals: globals.node },
  },
];
