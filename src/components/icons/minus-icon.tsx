import { Minus } from "lucide-react";
import type { ComponentProps } from "react";

export function MinusIcon(props: ComponentProps<typeof Minus>) {
  return <Minus {...props} aria-hidden={props["aria-hidden"] ?? true} />;
}
