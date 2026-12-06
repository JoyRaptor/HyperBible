// Temporary: mirrors Obsidian's community scanner (newest layer). Not committed.
import { defineConfig, globalIgnores } from "file:///C:/Users/JOYRAP~1/AppData/Local/Temp/claude/597a89aa36de4a7f/81d8b8fb-7c9c-4d4c-b03c-5159e2d027e2/scratchpad/lint/node_modules/eslint/lib/config-api.js";
import obsidianmd from "file:///C:/Users/JOYRAP~1/AppData/Local/Temp/claude/597a89aa36de4a7f/81d8b8fb-7c9c-4d4c-b03c-5159e2d027e2/scratchpad/lint/node_modules/eslint-plugin-obsidianmd/dist/lib/index.js";
const strict = ["settings-tab/no-manual-html-headings","settings-tab/no-problematic-settings-headings","sample-names","no-sample-code","platform","no-plugin-as-component","detach-leaves","no-static-styles-assignment","no-view-references-in-plugin","no-unsupported-api","regex-lookbehind","no-forbidden-elements"];
export default defineConfig([
  { languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: "C:/+Projects/Scripture-scribe" } } },
  ...obsidianmd.configs.recommended,
  { files: ["**/*.ts"], rules: {
    "no-eval": "error", "no-unsanitized/method": "error", "no-unsanitized/property": "error",
    "no-undef": "off", "@typescript-eslint/no-unsafe-member-access": "off", "@typescript-eslint/no-unsafe-assignment": "off",
    "@typescript-eslint/no-unsafe-argument": "off", "@typescript-eslint/no-unsafe-call": "off", "@typescript-eslint/no-unsafe-return": "off",
    "@typescript-eslint/restrict-template-expressions": "off", "@typescript-eslint/no-base-to-string": "off", "import/no-unresolved": "off",
    "@typescript-eslint/no-implied-eval": "error",
    ...Object.fromEntries(strict.map(r => ["obsidianmd/" + r, "error"])),
  } },
  { linterOptions: { reportUnusedDisableDirectives: "off", reportUnusedInlineConfigs: "off" } },
  globalIgnores(["main.js", "node_modules", "dist", "**/scripts/**", "**/docs/**", "**/*.mjs", "**/*.cjs", "src/books/**", "esbuild.config.mjs"]),
]);
