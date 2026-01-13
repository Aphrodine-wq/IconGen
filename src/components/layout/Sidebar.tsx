import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { LayoutGrid, Wand2, Download, Box, Layers, Settings } from "lucide-react";

const navItems = [
  { icon: LayoutGrid, label: "Dashboard", path: "/" },
  { icon: Wand2, label: "Generate", path: "/generate" },
  { icon: Download, label: "Export", path: "/export" },
  { icon: Box, label: "Models", path: "/models" },
  { icon: Layers, label: "Projects", path: "/library" },
  { icon: Settings, label: "Settings", path: "/settings" },
];

export function Sidebar() {
  return (
    <aside className="w-[280px] h-screen glass-sidebar flex flex-col fixed left-0 top-0 z-50 pt-10 pb-4 select-none">
      <div className="px-6 mb-8 draggable">
        <h1 className="text-xl font-bold bg-gradient-to-r from-ios-primary to-blue-600 bg-clip-text text-transparent">
          IconForge
        </h1>
        <p className="text-xs text-ios-text-secondary mt-1">v1.0.0 Local AI</p>
      </div>
      
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-[15px] font-medium transition-colors duration-200",
                isActive
                  ? "bg-ios-primary text-white shadow-sm"
                  : "text-ios-text-primary hover:bg-ios-surface/50 dark:hover:bg-ios-surface-dark/50"
              )
            }
          >
            <item.icon className={cn("w-5 h-5", ({ isActive }: { isActive: boolean }) => isActive ? "text-white" : "text-ios-text-secondary")} />
            {item.label}
          </NavLink>
        ))}
      </nav>
      
      <div className="px-6 mt-auto">
        <div className="p-3 rounded-xl bg-ios-background/50 dark:bg-ios-background-dark/50 border border-ios-separator/20">
          <div className="flex justify-between items-center mb-2">
             <div className="text-xs font-medium text-ios-text-secondary">GPU Status</div>
             <div className="flex items-center gap-1.5">
               <div className="w-1.5 h-1.5 rounded-full bg-ios-success animate-pulse" />
               <span className="text-[10px] text-ios-text-primary font-medium">Ready</span>
             </div>
          </div>
          <div className="w-full bg-ios-separator/20 rounded-full h-1.5 overflow-hidden">
             <div className="bg-ios-primary h-full w-[0%] transition-all duration-500" />
          </div>
          <div className="flex justify-between mt-1">
             <span className="text-[10px] text-ios-text-secondary">VRAM</span>
             <span className="text-[10px] text-ios-text-primary">0 / 8 GB</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
