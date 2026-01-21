import { Outlet } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopNavigation } from "@/components/layout/TopNavigation";
import { OfflineIndicator } from "@/components/ui/OfflineIndicator";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";

export default function AppLayout() {
  // Enable global keyboard shortcuts
  useKeyboardShortcuts();

  return (
    <div className="flex h-screen w-full overflow-hidden bg-ios-background dark:bg-ios-background-dark text-ios-text-primary">
      <OfflineIndicator />
      <Sidebar />
      <main className="flex-1 ml-[280px] h-full flex flex-col overflow-hidden">
        <TopNavigation />
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto h-full pb-20">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
