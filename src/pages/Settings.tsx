import * as React from 'react';
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Save, CheckCircle2, Link2, Sparkles, Bot, Clock, Cpu, HardDrive, Bell, ChevronDown, ChevronUp, ExternalLink, FileCode, FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: any;
  apiKeyName: string; // Used to identify the field type (path vs url)
  configured: boolean;
  isFree: boolean;
  action?: () => void;
  actionLabel?: string;
  value?: string;
}

export default function Settings() {
  const [customOnnxModelPath, setCustomOnnxModelPath] = React.useState('');
  const [ollamaUrl, setOllamaUrl] = React.useState('');
  const [useOllama, setUseOllama] = React.useState(false);
  const [isSaved, setIsSaved] = React.useState(false);

  // Cloud Keys
  const [openaiKey, setOpenaiKey] = React.useState('');
  const [stabilityKey, setStabilityKey] = React.useState('');

  // Appearance Settings
  const [theme, setTheme] = React.useState<'light' | 'dark' | 'auto'>('auto');
  const [uiDensity, setUiDensity] = React.useState<'comfortable' | 'compact'>('comfortable');
  const [animationsEnabled, setAnimationsEnabled] = React.useState(true);

  // Generation Defaults
  const [autoSaveProjects, setAutoSaveProjects] = React.useState(true);

  // Collapsible sections
  const [expandedSections, setExpandedSections] = React.useState<Set<string>>(new Set(['local-ai', 'cloud-ai']));

  const handleSelectModel = () => {
    window.electron.send('toMain', { type: 'SELECT_ONNX_MODEL' });
  };

  const integrations: Integration[] = [
    {
      id: 'custom-onnx',
      name: 'Local ONNX Model (Primary)',
      description: 'Run generation locally on your hardware. Select a .onnx file.',
      icon: Cpu,
      apiKeyName: 'customOnnxModelPath',
      configured: customOnnxModelPath.length > 0,
      isFree: true,
      action: handleSelectModel,
      actionLabel: 'Select Model File',
      value: customOnnxModelPath,
    },
    {
      id: 'ollama',
      name: 'Ollama (Prompt Expansion)',
      description: 'Use local LLMs to enhance simple prompts into detailed specs.',
      icon: Bot,
      apiKeyName: 'ollamaUrl',
      configured: useOllama,
      isFree: true,
      value: ollamaUrl,
    },
  ];

  React.useEffect(() => {
    // Load existing keys
    window.electron.send('toMain', { type: 'GET_SETTINGS' });

    const cleanup = window.electron.on('fromMain', (data: any) => {
      if (data.type === 'SETTINGS_LOADED') {
        if (data.payload.customOnnxModelPath) setCustomOnnxModelPath(data.payload.customOnnxModelPath);
        if (data.payload.ollamaUrl) setOllamaUrl(data.payload.ollamaUrl);
        if (data.payload.useOllama !== undefined) setUseOllama(data.payload.useOllama);
        if (data.payload.openaiKey) setOpenaiKey(data.payload.openaiKey);
        if (data.payload.stabilityKey) setStabilityKey(data.payload.stabilityKey);
      } else if (data.type === 'SETTINGS_SAVED') {
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 2000);
      }
    });

    return cleanup;
  }, []);

  const handleSave = () => {
    window.electron.send('toMain', {
      type: 'SAVE_SETTINGS',
      payload: {
        ollamaUrl,
        useOllama,
        openaiKey,
        stabilityKey
      }
    });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <header>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-ios-text-secondary mt-1">Configure your AI Environment.</p>
      </header>

      {/* Local AI Integrations */}
      <Card className="p-6 space-y-6">
        <button
          onClick={() => {
            const newSet = new Set(expandedSections);
            if (newSet.has('local-ai')) newSet.delete('local-ai');
            else newSet.add('local-ai');
            setExpandedSections(newSet);
          }}
          className="flex items-center justify-between w-full"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
              <Cpu className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold">Local AI Engines</h3>
              <p className="text-sm text-ios-text-secondary">Manage your local models and inference runtime.</p>
            </div>
          </div>
          {expandedSections.has('local-ai') ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>

        {expandedSections.has('local-ai') && (
          <div className="pt-4 border-t border-ios-separator/20 space-y-4">
            <div className="grid gap-4">
              {integrations.map((integration) => {
                const Icon = integration.icon;
                return (
                  <div key={integration.id} className={cn("p-4 rounded-xl border transition-all", integration.configured ? "border-ios-success/30 bg-ios-success/5" : "border-ios-separator/20 bg-ios-surface/50")}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3">
                        <div className={cn("p-2 rounded-lg", integration.configured ? "bg-ios-success/10 text-ios-success" : "bg-ios-text-secondary/10 text-ios-text-secondary")}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold">{integration.name}</h4>
                            {integration.configured && <CheckCircle2 className="w-4 h-4 text-ios-success" />}
                          </div>
                          <p className="text-sm text-ios-text-secondary mt-0.5">{integration.description}</p>
                        </div>
                      </div>
                      <span className={cn("text-xs px-2 py-1 rounded-full font-medium", integration.configured ? "bg-ios-success/10 text-ios-success" : "bg-ios-warning/10 text-ios-warning")}>
                        {integration.configured ? "Ready" : "Not Configured"}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-ios-text-secondary">
                          {integration.id === 'ollama' ? 'Ollama Server URL' : 'Model Path'}
                        </label>
                        {integration.id === 'ollama' && (
                          <div className="flex items-center gap-2 mr-2">
                            <span className="text-xs text-ios-text-secondary">Enable</span>
                            <button onClick={() => setUseOllama(!useOllama)} className={cn("w-8 h-4 rounded-full transition-colors relative", useOllama ? "bg-ios-primary" : "bg-ios-separator/30")}>
                              <div className={cn("w-3 h-3 rounded-full bg-white absolute top-0.5 transition-transform", useOllama ? "translate-x-4" : "translate-x-0.5")} />
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {integration.id === 'custom-onnx' ? (
                          <div className="flex gap-2 w-full">
                            <Input disabled value={integration.value || ''} placeholder="No model file selected" className="font-mono text-xs opacity-70" />
                            <Button size="sm" onClick={integration.action} variant="outline"><FolderOpen className="w-4 h-4 mr-2" />{integration.value ? 'Change' : 'Select'}</Button>
                          </div>
                        ) : (
                          <Input type="text" placeholder="http://localhost:11434" value={integration.value} onChange={(e) => setOllamaUrl(e.target.value)} className="font-mono text-xs" disabled={!useOllama} />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>

      {/* Cloud AI Integrations */}
      <Card className="p-6 space-y-6">
        <button
          onClick={() => {
            const newSet = new Set(expandedSections);
            if (newSet.has('cloud-ai')) newSet.delete('cloud-ai');
            else newSet.add('cloud-ai');
            setExpandedSections(newSet);
          }}
          className="flex items-center justify-between w-full"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-500/10 text-green-500">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold">Pro Cloud Models</h3>
              <p className="text-sm text-ios-text-secondary">Connect OpenAI and Stability AI with your own keys.</p>
            </div>
          </div>
          {expandedSections.has('cloud-ai') ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>

        {expandedSections.has('cloud-ai') && (
          <div className="pt-4 border-t border-ios-separator/20 space-y-4">
            {/* OpenAI */}
            <div className="p-4 rounded-xl border border-ios-separator/20 bg-ios-surface/50">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-black text-white"><Sparkles className="w-5 h-5" /></div>
                  <div>
                    <h4 className="font-semibold">OpenAI (DALL-E 3)</h4>
                    <p className="text-sm text-ios-text-secondary">Best for following complex prompts.</p>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-ios-text-secondary">API Key (sk-...)</label>
                <Input
                  type="password"
                  placeholder="sk-..."
                  value={openaiKey}
                  onChange={(e) => setOpenaiKey(e.target.value)}
                  className="font-mono text-xs"
                />
                <p className="text-[10px] text-ios-text-secondary">Keys are stored locally on your device.</p>
              </div>
            </div>

            {/* Stability AI */}
            <div className="p-4 rounded-xl border border-ios-separator/20 bg-ios-surface/50">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-purple-600 text-white"><Sparkles className="w-5 h-5" /></div>
                  <div>
                    <h4 className="font-semibold">Stability AI (SDXL)</h4>
                    <p className="text-sm text-ios-text-secondary">High artistic control and style.</p>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-ios-text-secondary">API Key (sk-...)</label>
                <Input
                  type="password"
                  placeholder="sk-..."
                  value={stabilityKey}
                  onChange={(e) => setStabilityKey(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Appearance Settings */}
      <Card className="p-6 space-y-4">
        <button onClick={() => {
          const newSet = new Set(expandedSections);
          if (newSet.has('appearance')) newSet.delete('appearance');
          else newSet.add('appearance');
          setExpandedSections(newSet);
        }} className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-500"><FileCode className="w-5 h-5" /></div>
            <div className="text-left"><h3 className="font-semibold">Appearance</h3><p className="text-sm text-ios-text-secondary">Theme, UI density, and animation preferences</p></div>
          </div>
          {expandedSections.has('appearance') ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
        {expandedSections.has('appearance') && (
          <div className="pt-4 space-y-4 border-t border-ios-separator/20">
            <div className="space-y-2">
              <label className="text-sm font-medium">Theme</label>
              <div className="grid grid-cols-3 gap-2">
                {(['light', 'dark', 'auto'] as const).map((t) => (
                  <button key={t} onClick={() => setTheme(t)} className={cn("p-3 rounded-xl border text-sm font-medium transition-all", theme === t ? "border-ios-primary bg-ios-primary/10 text-ios-primary" : "border-ios-separator/20 hover:bg-ios-surface")}>{t.charAt(0).toUpperCase() + t.slice(1)}</button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Card>

      <div className="pt-4">
        <Button onClick={handleSave} className="w-full h-12 text-lg">
          {isSaved ? <><CheckCircle2 className="w-5 h-5 mr-2" /> Settings Saved</> : <><Save className="w-5 h-5 mr-2" /> Save All Settings</>}
        </Button>
      </div>
    </div>
  );
}
