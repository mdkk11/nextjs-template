import { defineConfig, type OxlintConfig } from "oxlint";

const baseUI = {
  regex: "^@base-ui/react(/|$)",
  message: "Import Base UI through src/components/ui wrappers.",
};
const lucide = {
  regex: "^lucide-react(/|$)",
  message: "Import Lucide through src/components/icons wrappers.",
};
const upperLayers = {
  regex: "^@/(app|features)(/|$)",
  message: "Compose features in app. Keep feature imports within the same feature.",
};
const views = {
  regex: String.raw`^(@/components|(\.\.?/)+components|react|react-dom|next)(/|$)`,
  message: "Keep feature models, schemas and API clients independent of the UI.",
};
const api = {
  regex: String.raw`^(\.\.?/)+api(/|$)`,
  message: "Keep API calls outside the model and schema.",
};
const transportSchema = {
  regex: String.raw`^(\.\./)+schema(\.[jt]s)?$`,
  message: "Define model values locally and import them from the transport schema.",
};

type ImportRestriction = { regex: string; message: string };

// Each override replaces the entire rule, so carry forward the applicable boundaries.
function restrictImports(...patterns: ImportRestriction[]): NonNullable<OxlintConfig["rules"]> {
  return { "no-restricted-imports": ["error", { patterns }] };
}

const featureRestrictions = [baseUI, lucide, upperLayers];
const outsideFeature = {
  regex: String.raw`^\.\./`,
  message: "Do not leave this feature via a relative import.",
};

function featureFolder(folder: string, ...extra: ImportRestriction[]) {
  const restrictions = [...featureRestrictions, ...extra];
  // Only direct children of this folder are guaranteed to leave the feature via ../../.
  return [
    {
      files: [`src/features/*/${folder}/**/*.{ts,tsx}`],
      rules: restrictImports(...restrictions),
    },
    {
      files: [`src/features/*/${folder}/*.{ts,tsx}`],
      rules: restrictImports(...restrictions, {
        ...outsideFeature,
        regex: String.raw`^\.\./\.\./`,
      }),
    },
  ];
}

export default defineConfig({
  categories: {
    correctness: "error",
    suspicious: "error",
    perf: "error",
    pedantic: "off",
    style: "off",
    restriction: "off",
    nursery: "off",
  },
  plugins: [
    "eslint",
    "typescript",
    "oxc",
    "unicorn",
    "react",
    "nextjs",
    "jsx-a11y",
    "import",
    "vitest",
  ],
  options: {
    denyWarnings: true,
    reportUnusedDisableDirectives: "error",
    typeAware: true,
  },
  rules: {
    ...restrictImports(baseUI, lucide),
    "typescript/no-explicit-any": "error",
    "typescript/no-non-null-assertion": "error",
    "typescript/switch-exhaustiveness-check": "error",
    "import/no-cycle": "error",
    "import/no-unassigned-import": "off",
    "react/react-in-jsx-scope": "off",
    "oxc/no-barrel-file": "error",
  },
  overrides: [
    {
      files: ["src/components/**/*.{ts,tsx}", "src/lib/**/*.{ts,tsx}", "src/features/*.{ts,tsx}"],
      rules: restrictImports(baseUI, lucide, upperLayers),
    },
    {
      files: ["src/components/ui/**/*.{ts,tsx}"],
      rules: restrictImports(lucide, upperLayers),
    },
    {
      files: ["src/components/icons/**/*.{ts,tsx}"],
      rules: restrictImports(baseUI, upperLayers),
    },
    {
      files: ["src/features/*/*.{ts,tsx}"],
      rules: restrictImports(...featureRestrictions, outsideFeature),
    },
    {
      files: ["src/features/*/schema.ts"],
      rules: restrictImports(...featureRestrictions, outsideFeature, views, api),
    },
    ...featureFolder("*"),
    ...featureFolder("api", views),
    ...featureFolder("model", views, api, transportSchema),
    {
      files: ["src/features/*/model/**/*.{ts,tsx}"],
      rules: {
        "no-restricted-globals": [
          "error",
          {
            globals: ["fetch", "window", "document", "navigator", "localStorage"],
            checkGlobalObject: true,
          },
        ],
        "no-restricted-properties": [
          "error",
          { object: "Date", property: "now", message: "Pass the current time into the model." },
          { object: "Math", property: "random", message: "Pass random values into the model." },
        ],
      },
    },
  ],
  ignorePatterns: [
    ".next/**",
    "storybook-static/**",
    "playwright-report/**",
    "test-results/**",
    "coverage/**",
    "next-env.d.ts",
  ],
});
