import { PromptBar } from "@/components/generation/PromptBar";
import { CanvasPreview } from "@/components/generation/CanvasPreview";
import { ParameterSidebar } from "@/components/generation/ParameterSidebar";
import { useIpcListeners } from "@/hooks/useIpcListeners";

export default function GenerationStudio() {
  // Initialize IPC listeners once at the page level
  useIpcListeners();

  return (
    <div className="flex h-[calc(100vh-64px)] -m-8">
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <PromptBar />
        <CanvasPreview />
      </div>
      
      {/* Right Sidebar */}
      <ParameterSidebar />
    </div>
  );
}
