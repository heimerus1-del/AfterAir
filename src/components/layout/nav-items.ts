import {
  BookOpenCheck,
  ClipboardList,
  FileText,
  LayoutDashboard,
  NotebookPen,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

export const NAV_ITEMS: {
  to: "/dashboard" | "/assessment" | "/journal" | "/prevention" | "/report" | "/evidence";
  label: string;
  icon: LucideIcon;
}[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/assessment", label: "Exposure assessment", icon: ClipboardList },
  { to: "/journal", label: "Journal", icon: NotebookPen },
  { to: "/prevention", label: "Prevention support", icon: ShieldCheck },
  { to: "/report", label: "Handover report", icon: FileText },
  { to: "/evidence", label: "Evidence centre", icon: BookOpenCheck },
];
