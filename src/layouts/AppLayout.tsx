import { Outlet } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopNavigation } from "@/components/layout/TopNavigation";

export default function AppLayout() {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-ios-background dark:bg-ios-background-dark text-ios-text-primary">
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
