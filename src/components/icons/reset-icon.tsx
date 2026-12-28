import { RotateCcw } from "lucide-react";
import type { ComponentProps } from "react";

export function ResetIcon(props: ComponentProps<typeof RotateCcw>) {
  return <RotateCcw {...props} aria-hidden={props["aria-hidden"] ?? true} />;
}
