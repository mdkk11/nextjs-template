import { HardDrive } from "lucide-react";
import type { ComponentProps } from "react";

export function HardDriveIcon(props: ComponentProps<typeof HardDrive>) {
  return <HardDrive {...props} aria-hidden={props["aria-hidden"] ?? true} />;
}
