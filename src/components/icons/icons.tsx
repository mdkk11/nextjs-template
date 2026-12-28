import {
  ArrowLeft,
  ArrowRight,
  ChartNoAxesColumn,
  Check,
  HardDrive,
  Headphones,
  Link2,
  Minus,
  Plus,
  RotateCcw,
  ScrollText,
  Users,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";

function decorativeIcon(Glyph: LucideIcon) {
  return function Icon(props: LucideProps) {
    return <Glyph {...props} aria-hidden={props["aria-hidden"] ?? true} />;
  };
}

export const ArrowLeftIcon = decorativeIcon(ArrowLeft);
export const ArrowRightIcon = decorativeIcon(ArrowRight);
export const ChartIcon = decorativeIcon(ChartNoAxesColumn);
export const CheckIcon = decorativeIcon(Check);
export const HardDriveIcon = decorativeIcon(HardDrive);
export const HeadphonesIcon = decorativeIcon(Headphones);
export const LinkIcon = decorativeIcon(Link2);
export const MinusIcon = decorativeIcon(Minus);
export const PlusIcon = decorativeIcon(Plus);
export const ResetIcon = decorativeIcon(RotateCcw);
export const ScrollTextIcon = decorativeIcon(ScrollText);
export const UsersIcon = decorativeIcon(Users);
