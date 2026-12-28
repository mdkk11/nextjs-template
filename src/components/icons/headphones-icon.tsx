import { Headphones } from "lucide-react";
import type { ComponentProps } from "react";

export function HeadphonesIcon(props: ComponentProps<typeof Headphones>) {
  return <Headphones {...props} aria-hidden={props["aria-hidden"] ?? true} />;
}
