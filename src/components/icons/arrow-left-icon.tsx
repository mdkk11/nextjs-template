import { ArrowLeft } from "lucide-react";
import type { ComponentProps } from "react";

export function ArrowLeftIcon(props: ComponentProps<typeof ArrowLeft>) {
  return <ArrowLeft {...props} aria-hidden={props["aria-hidden"] ?? true} />;
}
