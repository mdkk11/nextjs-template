import { defineProject } from "vitest/config";

// The gap report runs this project directly, without the Storybook browser project.
export default defineProject({
  test: {
    name: "unit",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    environment: "node",
  },
});
