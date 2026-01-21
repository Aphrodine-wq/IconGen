import * as React from 'react';
import { PromptBar } from "@/components/generation/PromptBar";
import { CanvasPreview } from "@/components/generation/CanvasPreview";
import { ParameterSidebar } from "@/components/generation/ParameterSidebar";
import { useIpcListeners } from "@/hooks/useIpcListeners";
import { StyleSelector } from "@/components/generation/StyleSelector";
import { useGenerationStore } from "@/store/generationStore";
import { TemplateSelector } from "@/components/generation/TemplateSelector";
import { HistoryPanel } from "@/components/generation/HistoryPanel";
import { PreviewTabs } from "@/components/preview/PreviewTabs";
import { Clock, ChevronDown, ChevronUp, Smartphone, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function GenerationStudio() {
  // Initialize IPC listeners once at the page level
  useIpcListeners();

  const selectedStyleId = useGenerationStore((state) => state.selectedStyleId);
  const setSelectedStyleId = useGenerationStore((state) => state.setSelectedStyleId);
  const currentImage = useGenerationStore((state) => state.currentImage);

  const [isHistoryOpen, setIsHistoryOpen] = React.useState(false);
  const [showTemplates, setShowTemplates] = React.useState(false);
  const [showDevicePreview, setShowDevicePreview] = React.useState(false);

  return (
    <>
      <HistoryPanel isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)} />

      <div className="flex h-[calc(100vh-64px)] -m-8">
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 p-6 gap-6 overflow-y-auto">
          <div className="max-w-3xl mx-auto w-full space-y-6">
            {/* Quick Actions Bar */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setShowTemplates(!showTemplates)}
                className="flex items-center gap-2 text-sm text-ios-text-secondary hover:text-ios-text-primary transition-colors"
              >
                {showTemplates ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                {showTemplates ? 'Hide Templates' : 'Show Templates'}
              </button>

              <div className="flex items-center gap-2">
                <Button
                  variant={showDevicePreview ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setShowDevicePreview(!showDevicePreview)}
                  className={showDevicePreview ? "" : "text-ios-text-secondary"}
                >
                  <Smartphone className="w-4 h-4 mr-2" />
                  Device Preview
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsHistoryOpen(true)}
                  className="text-ios-text-secondary"
                >
                  <Clock className="w-4 h-4 mr-2" />
                  History
                </Button>
              </div>
            </div>

            {/* Template Selector (Collapsible) */}
            {showTemplates && (
              <div className="glass p-4 rounded-xl">
                <TemplateSelector onSelect={() => setShowTemplates(false)} />
              </div>
            )}

            <StyleSelector
              selectedStyleId={selectedStyleId}
              onSelect={setSelectedStyleId}
            />
            <PromptBar />

            {/* Canvas or Device Preview */}
            {showDevicePreview ? (
              <div className="glass p-6 rounded-2xl">
                <PreviewTabs iconUrl={currentImage} appName="Your App" />
              </div>
            ) : (
              <CanvasPreview />
            )}
          </div>
        </div>

        {/* Right Sidebar */}
        <ParameterSidebar />
      </div>
    </>
  );
}
