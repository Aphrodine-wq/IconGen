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
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-ios bg-ios-primary flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
              </svg>
            </div>
            <h1 className="text-xl font-bold font-sans text-ios-text-primary">
              IconForge
            </h1>
          </div>
          {(() => {
            try {
              const user = JSON.parse(localStorage.getItem('user') || '{}');
              if (user.picture) {
                return (
                  <img
                    src={user.picture}
                    alt={user.name || 'User'}
                    className="w-8 h-8 rounded-ios border border-ios-separator"
                  />
                );
              }
            } catch { }
            return null;
          })()}
        </div>
        <p className="text-xs text-ios-text-secondary mt-1 font-body">v1.2.0 • Local AI</p>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-4 py-3 rounded-ios-lg text-[15px] font-medium transition-all duration-150 relative group",
                isActive
                  ? "bg-ios-primary text-white"
                  : "text-ios-text-primary hover:bg-ios-surface2"
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  className={cn(
                    "w-5 h-5 transition-colors duration-150",
                    isActive
                      ? "text-white"
                      : "text-ios-text-secondary group-hover:text-ios-primary"
                  )}
                />
                <span className="relative">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="px-6 mt-auto">
        <div className="p-4 rounded-ios-lg bg-ios-surface2 border border-ios-separator">
          <div className="flex justify-between items-center mb-2.5">
            <div className="text-xs font-semibold text-ios-text-secondary">GPU Status</div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-ios-success" />
              <span className="text-[11px] text-ios-text-primary font-medium">Ready</span>
            </div>
          </div>
          <div className="w-full bg-ios-separator rounded-full h-2 overflow-hidden">
            <div className="bg-ios-primary h-full w-[0%] transition-all duration-500 rounded-full" />
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-[10px] text-ios-text-secondary">VRAM</span>
            <span className="text-[10px] text-ios-text-primary font-mono">0 / 8 GB</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
