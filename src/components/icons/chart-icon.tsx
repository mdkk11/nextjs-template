import { ChartNoAxesColumn } from "lucide-react";
import type { ComponentProps } from "react";

export function ChartIcon(props: ComponentProps<typeof ChartNoAxesColumn>) {
  return <ChartNoAxesColumn {...props} aria-hidden={props["aria-hidden"] ?? true} />;
}
