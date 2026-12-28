import { ArrowRight } from "lucide-react";
import type { ComponentProps } from "react";

export function ArrowRightIcon(props: ComponentProps<typeof ArrowRight>) {
  return <ArrowRight {...props} aria-hidden={props["aria-hidden"] ?? true} />;
}
