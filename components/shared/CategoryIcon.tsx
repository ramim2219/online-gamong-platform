
import {
  Gamepad2,
  Puzzle,
  Car,
  Trophy,
  Grid3X3,
  Coffee,
  Zap,
  type LucideProps,
} from "lucide-react";

interface CategoryIconProps extends LucideProps {
  icon: string;
}

export default function CategoryIcon({
  icon,
  ...props
}: CategoryIconProps) {
  switch (icon) {
    case "gamepad-2":
      return <Gamepad2 {...props} />;

    case "puzzle":
      return <Puzzle {...props} />;

    case "car":
      return <Car {...props} />;

    case "trophy":
      return <Trophy {...props} />;

    case "grid-3x3":
      return <Grid3X3 {...props} />;

    case "coffee":
      return <Coffee {...props} />;

    case "zap":
      return <Zap {...props} />;

    default:
      return <Gamepad2 {...props} />;
  }
}
