
import {
  House,
  Gamepad2,
  Joystick,
  Box,
  LayoutGrid,
  Heart,
  History,
  Search,
  Info,
  ShieldCheck,
  FileText,
} from "lucide-react";

export const mainNavigation = [
  {
    label: "Home",
    href: "/",
    icon: House,
  },
  {
    label: "All Games",
    href: "/games",
    icon: Gamepad2,
  },
  {
    label: "2D Games",
    href: "/games?type=2d",
    icon: Joystick,
  },
  {
    label: "3D Games",
    href: "/games?type=3d",
    icon: Box,
  },
  {
    label: "Categories",
    href: "/categories",
    icon: LayoutGrid,
  },
];

export const personalNavigation = [
  {
    label: "Favorites",
    href: "/favorites",
    icon: Heart,
  },
  {
    label: "Recently Played",
    href: "/recently-played",
    icon: History,
  },
];

export const mobileNavigation = [
  {
    label: "Home",
    href: "/",
    icon: House,
  },
  {
    label: "Games",
    href: "/games",
    icon: Gamepad2,
  },
  {
    label: "Search",
    href: "/search",
    icon: Search,
  },
  {
    label: "Favorites",
    href: "/favorites",
    icon: Heart,
  },
];

export const footerNavigation = [
  {
    label: "About",
    href: "/about",
    icon: Info,
  },
  {
    label: "Privacy Policy",
    href: "/privacy-policy",
    icon: ShieldCheck,
  },
  {
    label: "Terms of Service",
    href: "/terms",
    icon: FileText,
  },
];
