import { Outlet } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";

export default function AppLayout() {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-ios-background dark:bg-ios-background-dark text-ios-text-primary">
      <Sidebar />
      <main className="flex-1 ml-[280px] h-full overflow-y-auto p-8">
        <div className="max-w-7xl mx-auto h-full pb-20">
           <Outlet />
        </div>
      </main>
    </div>
  );
}
