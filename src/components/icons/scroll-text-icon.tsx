import { ScrollText } from "lucide-react";
import type { ComponentProps } from "react";

export function ScrollTextIcon(props: ComponentProps<typeof ScrollText>) {
  return <ScrollText {...props} aria-hidden={props["aria-hidden"] ?? true} />;
}
