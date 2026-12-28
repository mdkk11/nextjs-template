import { Users } from "lucide-react";
import type { ComponentProps } from "react";

export function UsersIcon(props: ComponentProps<typeof Users>) {
  return <Users {...props} aria-hidden={props["aria-hidden"] ?? true} />;
}
