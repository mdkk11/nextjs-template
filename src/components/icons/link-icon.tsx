import { Link2 } from "lucide-react";
import type { ComponentProps } from "react";

export function LinkIcon(props: ComponentProps<typeof Link2>) {
  return <Link2 {...props} aria-hidden={props["aria-hidden"] ?? true} />;
}
