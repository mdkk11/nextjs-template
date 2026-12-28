import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within, waitFor } from "storybook/test";

import type { createEstimate } from "../api/create-estimate";
import { calculatePrice } from "../model/calculate-price";
import { restorePricing } from "../model/pricing-url";
import { PricingCalculator } from "./pricing-calculator";

const success: typeof createEstimate = async (config) => ({
  kind: "success",
  estimate: { config, currency: "USD", price: calculatePrice(config) },
});
const meta = {
  title: "Features/Pricing/Calculator",
  component: PricingCalculator,
  parameters: { layout: "fullscreen" },
  args: { request: success, copy: async () => {} },
} satisfies Meta<typeof PricingCalculator>;

export default meta;
type Story = StoryObj<typeof meta>;

async function generate(element: HTMLElement) {
  const canvas = within(element);
  const body = within(document.body);
  const mobile = canvas.queryByRole("button", { name: "View breakdown" });
  const opener = mobile ?? canvas.getByRole("button", { name: "Generate estimate" });
  await userEvent.click(opener);
  const dialog = within(await body.findByRole("dialog"));
  if (mobile) await userEvent.click(dialog.getByRole("button", { name: "Generate estimate" }));
  return { dialog, opener };
}

export const Default: Story = {};
export const Annual: Story = {
  args: {
    initial: restorePricing("plan=pro&billing=yearly&seats=12&storage=500&addons=analytics"),
  },
};
export const ChangePlan: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("checkbox", { name: "Analytics" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Business" }));
    await expect(canvas.getByText(/Adjusted storage to 500 GB/)).toBeVisible();
    await expect(canvas.getAllByText("Included")).toHaveLength(3);
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("checkbox", { name: "Analytics" })).not.toBeChecked();
  },
};
export const InvalidInput: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Team size" });
    await userEvent.clear(input);
    await userEvent.type(input, "25");
    await expect(canvas.getByRole("alert")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Share link" })).toBeDisabled();
    await expect(
      canvas.getByRole("button", { name: "Generate estimate", hidden: true }),
    ).toBeDisabled();
  },
};
export const CopyDenied: Story = {
  args: {
    copy: async () => {
      throw new Error("Permission denied");
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Share link" }));
    const link = await canvas.findByLabelText<HTMLInputElement>("Copy this link manually");
    await expect(new URL(link.value).searchParams.get("plan")).toBe("pro");
  },
};
export const Pending: Story = {
  args: { request: () => new Promise(() => {}) },
  play: async ({ canvasElement }) => {
    const { dialog } = await generate(canvasElement);
    await expect(dialog.getByText("Generating estimate…")).toBeVisible();
  },
};
export const Generated: Story = {
  play: async ({ canvasElement }) => {
    const { dialog, opener } = await generate(canvasElement);
    await expect(await dialog.findByText("Estimate generated")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(async () => {
      await expect(opener).toHaveFocus();
    });
  },
};
export const Retry: Story = {
  render: (props) => {
    let attempt = 0;
    return (
      <PricingCalculator
        {...props}
        request={async (config, signal) =>
          ++attempt === 1 ? { kind: "error", reason: "network" } : success(config, signal)
        }
      />
    );
  },
  play: async ({ canvasElement }) => {
    const { dialog } = await generate(canvasElement);
    await expect(await dialog.findByRole("alert")).toBeVisible();
    await userEvent.click(dialog.getByRole("button", { name: "Try again" }));
    await expect(await dialog.findByText("Estimate generated")).toBeVisible();
  },
};
