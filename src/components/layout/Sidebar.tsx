import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { LayoutGrid, Wand2, Download, Box, Layers, Settings } from "lucide-react";

const navItems = [
  { icon: LayoutGrid, label: "Dashboard", path: "/" },
  { icon: Wand2, label: "Generate", path: "/generate" },
  { icon: Layers, label: "Projects", path: "/library" },
  { icon: Box, label: "Models", path: "/models" },
  { icon: Download, label: "Export", path: "/export" },
  { icon: Settings, label: "Settings", path: "/settings" },
];

export function Sidebar() {
  return (
    <aside className="w-[280px] h-screen glass-sidebar flex flex-col fixed left-0 top-0 z-50 pt-10 pb-4 select-none">
      <div className="px-6 mb-8 draggable">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-xl font-bold bg-gradient-to-r from-ios-primary to-blue-600 bg-clip-text text-transparent">
            IconForge
          </h1>
          {(() => {
            try {
              const user = JSON.parse(localStorage.getItem('user') || '{}');
              if (user.picture) {
                return (
                  <img 
                    src={user.picture} 
                    alt={user.name || 'User'} 
                    className="w-8 h-8 rounded-full border-2 border-ios-primary/30"
                  />
                );
              }
            } catch {}
            return null;
          })()}
        </div>
        <p className="text-xs text-ios-text-secondary mt-1">v1.2.0 Local AI</p>
      </div>
      
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-[15px] font-medium transition-all duration-200 relative group",
                isActive
                  ? "bg-ios-primary text-white shadow-lg shadow-ios-primary/30 scale-[1.02]"
                  : "text-ios-text-primary hover:bg-ios-surface/50 dark:hover:bg-ios-surface-dark/50 hover:scale-[1.02] hover:translate-x-1"
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon 
                  className={cn(
                    "w-5 h-5 transition-transform duration-200",
                    isActive 
                      ? "text-white scale-110" 
                      : "text-ios-text-secondary group-hover:scale-110"
                  )} 
                />
                <span className="relative">{item.label}</span>
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-white rounded-r-full animate-in" />
                )}
              </>
            )}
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
