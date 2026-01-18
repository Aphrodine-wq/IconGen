import * as React from 'react';
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Key, Save, CheckCircle2, ShieldAlert, Link2, Sparkles, Zap, Brain, Palette, Sliders, Gauge, HardDrive, Bell, ChevronDown, ChevronUp, ExternalLink, Bot, Cpu } from "lucide-react";
import { cn } from "@/lib/utils";

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: any;
  apiKeyName: string;
  configured: boolean;
  isFree: boolean;
}

export default function Settings() {
  const [hfToken, setHfToken] = React.useState('');
  const [ollamaUrl, setOllamaUrl] = React.useState('');
  const [useOllama, setUseOllama] = React.useState(false);
  const [isSaved, setIsSaved] = React.useState(false);
  
  // Appearance Settings
  const [theme, setTheme] = React.useState<'light' | 'dark' | 'auto'>('auto');
  const [uiDensity, setUiDensity] = React.useState<'comfortable' | 'compact'>('comfortable');
  const [animationsEnabled, setAnimationsEnabled] = React.useState(true);
  
  // Generation Defaults
  const [defaultModel, setDefaultModel] = React.useState('huggingface');
  const [defaultAspectRatio, setDefaultAspectRatio] = React.useState('1:1');
  const [autoSaveProjects, setAutoSaveProjects] = React.useState(true);
  const [negativePromptDefault, setNegativePromptDefault] = React.useState('low quality, blurry, distorted, watermark, text');
  
  // Performance
  const [gpuEnabled, setGpuEnabled] = React.useState(true);
  const [qualityPreset, setQualityPreset] = React.useState<'fast' | 'balanced' | 'high'>('balanced');
  const [maxConcurrentGenerations, setMaxConcurrentGenerations] = React.useState(1);
  const [timeoutDuration, setTimeoutDuration] = React.useState(300);
  
  // Notifications
  const [genCompleteNotifications, setGenCompleteNotifications] = React.useState(true);
  const [errorNotifications, setErrorNotifications] = React.useState(true);
  const [systemNotifications, setSystemNotifications] = React.useState(true);
  
  // Advanced Settings
  const [debugMode, setDebugMode] = React.useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = React.useState(true);
  const [autoUpdate, setAutoUpdate] = React.useState(true);
  const [logLevel, setLogLevel] = React.useState<'error' | 'warn' | 'info' | 'debug'>('info');
  
  // Collapsible sections
  const [expandedSections, setExpandedSections] = React.useState<Set<string>>(new Set(['ai-integrations']));
  
  const integrations: Integration[] = [
    {
      id: 'huggingface',
      name: 'Hugging Face Image Stack (Pro)',
      description: 'Multi-model orchestration: Z-Image-Turbo + Qwen + GLM',
      icon: Sparkles,
      apiKeyName: 'hfToken',
      configured: hfToken.length > 0,
      isFree: false,
    },
    {
      id: 'ollama',
      name: 'Ollama (Local Prompt Expansion)',
      description: 'Use local LLMs to expand simple prompts into professional specs',
      icon: Bot,
      apiKeyName: 'ollamaUrl',
      configured: useOllama,
      isFree: true,
    },
  ];

  const getSetupUrl = (integrationId: string): string => {
    const urls: Record<string, string> = {
      'huggingface': 'https://huggingface.co/settings/tokens',
      'ollama': 'https://ollama.com',
    };
    return urls[integrationId] || '#';
  };

  React.useEffect(() => {
    // Load existing keys
    window.electron.send('toMain', { type: 'GET_SETTINGS' });
    
    const cleanup = window.electron.on('fromMain', (data: any) => {
        if (data.type === 'SETTINGS_LOADED') {
            if (data.payload.hfToken) setHfToken(data.payload.hfToken);
            if (data.payload.ollamaUrl) setOllamaUrl(data.payload.ollamaUrl);
            if (data.payload.useOllama !== undefined) setUseOllama(data.payload.useOllama);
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
          hfToken,
          ollamaUrl,
          useOllama,
        } 
    });
  };

  const getApiKeyForIntegration = (apiKeyName: string): string => {
    switch (apiKeyName) {
      case 'hfToken': return hfToken;
      case 'ollamaUrl': return ollamaUrl;
      default: return '';
    }
  };

  const setApiKeyForIntegration = (apiKeyName: string, value: string): void => {
    switch (apiKeyName) {
      case 'hfToken': setHfToken(value); break;
      case 'ollamaUrl': setOllamaUrl(value); break;
    }
  };

  const handleQuickSetup = (integrationId: string) => {
    const url = getSetupUrl(integrationId);
    window.electron.send('toMain', {
      type: 'OPEN_EXTERNAL',
      payload: { url },
    });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <header>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-ios-text-secondary mt-1">Configure your AI providers and application preferences.</p>
      </header>

      {/* AI Integrations */}
      <Card className="p-6 space-y-6">
        <button
          onClick={() => {
            const newSet = new Set(expandedSections);
            if (newSet.has('ai-integrations')) newSet.delete('ai-integrations');
            else newSet.add('ai-integrations');
            setExpandedSections(newSet);
          }}
          className="flex items-center justify-between w-full"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
              <Link2 className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold">AI Integrations</h3>
              <p className="text-sm text-ios-text-secondary">Connect your AI model providers to generate icons.</p>
            </div>
          </div>
          {expandedSections.has('ai-integrations') ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
        
        {expandedSections.has('ai-integrations') && (
          <div className="pt-4 border-t border-ios-separator/20 space-y-4">
            <div className="grid gap-4">
          {integrations.map((integration) => {
            const Icon = integration.icon;
            const apiKey = getApiKeyForIntegration(integration.apiKeyName);
            
            return (
              <div 
                key={integration.id} 
                className={cn(
                  "p-4 rounded-xl border transition-all",
                  integration.configured 
                    ? "border-ios-success/30 bg-ios-success/5" 
                    : "border-ios-separator/20 bg-ios-surface/50"
                )}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "p-2 rounded-lg",
                      integration.configured 
                        ? "bg-ios-success/10 text-ios-success" 
                        : "bg-ios-text-secondary/10 text-ios-text-secondary"
                    )}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{integration.name}</h4>
                        {integration.isFree && (
                          <span className="text-xs px-2 py-0.5 bg-green-500/10 text-green-500 rounded-full border border-green-500/20">
                            FREE
                          </span>
                        )}
                        {integration.configured && (
                          <CheckCircle2 className="w-4 h-4 text-ios-success" />
                        )}
                      </div>
                      <p className="text-sm text-ios-text-secondary mt-0.5">{integration.description}</p>
                    </div>
                  </div>
                  <span className={cn(
                    "text-xs px-2 py-1 rounded-full font-medium",
                    integration.configured 
                      ? "bg-ios-success/10 text-ios-success" 
                      : "bg-ios-warning/10 text-ios-warning"
                  )}>
                    {integration.configured ? "Connected" : "Not Connected"}
                  </span>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-ios-text-secondary">
                        {integration.id === 'ollama' ? 'Ollama URL' : 'API Key'}
                    </label>
                    <div className="flex items-center gap-2">
                    {integration.id === 'ollama' && (
                        <div className="flex items-center gap-2 mr-2">
                            <span className="text-xs text-ios-text-secondary">Enable</span>
                            <button
                                onClick={() => setUseOllama(!useOllama)}
                                className={cn(
                                "w-8 h-4 rounded-full transition-colors relative",
                                useOllama ? "bg-ios-primary" : "bg-ios-separator/30"
                                )}
                            >
                                <div className={cn(
                                "w-3 h-3 rounded-full bg-white absolute top-0.5 transition-transform",
                                useOllama ? "translate-x-4" : "translate-x-0.5"
                                )} />
                            </button>
                        </div>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs h-7 px-2"
                      onClick={() => handleQuickSetup(integration.id)}
                    >
                      <ExternalLink className="w-3 h-3 mr-1" />
                      Quick Setup
                    </Button>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Input 
                      type={integration.id === 'ollama' ? "text" : "password"}
                      placeholder={integration.id === 'ollama' ? "http://localhost:11434" : `Enter ${integration.name} API key...`}
                      value={apiKey}
                      onChange={(e) => setApiKeyForIntegration(integration.apiKeyName, e.target.value)}
                      className="font-mono text-xs"
                      disabled={integration.id === 'ollama' && !useOllama}
                    />
                  </div>
                </div>
              </div>
            );
          })}
            </div>

            <div className="pt-4 border-t border-ios-separator/20">
              <Button onClick={handleSave} className="w-full">
                {isSaved ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Settings Saved
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save All Settings
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Appearance Settings */}
      <Card className="p-6 space-y-4">
        <button
          onClick={() => {
            const newSet = new Set(expandedSections);
            if (newSet.has('appearance')) newSet.delete('appearance');
            else newSet.add('appearance');
            setExpandedSections(newSet);
          }}
          className="flex items-center justify-between w-full"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-500">
              <Palette className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold">Appearance</h3>
              <p className="text-sm text-ios-text-secondary">Theme, UI density, and animation preferences</p>
            </div>
          </div>
          {expandedSections.has('appearance') ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
        
        {expandedSections.has('appearance') && (
          <div className="pt-4 space-y-4 border-t border-ios-separator/20">
            <div className="space-y-2">
              <label className="text-sm font-medium">Theme</label>
              <div className="grid grid-cols-3 gap-2">
                {(['light', 'dark', 'auto'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className={cn(
                      "p-3 rounded-xl border text-sm font-medium transition-all",
                      theme === t
                        ? "border-ios-primary bg-ios-primary/10 text-ios-primary"
                        : "border-ios-separator/20 hover:bg-ios-surface"
                    )}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">UI Density</label>
              <div className="grid grid-cols-2 gap-2">
                {(['comfortable', 'compact'] as const).map((d) => (
                  <button
                    key={d}
                    onClick={() => setUiDensity(d)}
                    className={cn(
                      "p-3 rounded-xl border text-sm font-medium transition-all",
                      uiDensity === d
                        ? "border-ios-primary bg-ios-primary/10 text-ios-primary"
                        : "border-ios-separator/20 hover:bg-ios-surface"
                    )}
                  >
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium">Enable Animations</label>
                <p className="text-xs text-ios-text-secondary">Smooth transitions and micro-interactions</p>
              </div>
              <button
                onClick={() => setAnimationsEnabled(!animationsEnabled)}
                className={cn(
                  "w-12 h-6 rounded-full transition-colors relative",
                  animationsEnabled ? "bg-ios-primary" : "bg-ios-separator/30"
                )}
              >
                <div className={cn(
                  "w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform",
                  animationsEnabled ? "translate-x-6" : "translate-x-0.5"
                )} />
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* Generation Defaults */}
      <Card className="p-6 space-y-4">
        <button
          onClick={() => {
            const newSet = new Set(expandedSections);
            if (newSet.has('generation')) newSet.delete('generation');
            else newSet.add('generation');
            setExpandedSections(newSet);
          }}
          className="flex items-center justify-between w-full"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
              <Sliders className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold">Generation Defaults</h3>
              <p className="text-sm text-ios-text-secondary">Default model, aspect ratio, and auto-save preferences</p>
            </div>
          </div>
          {expandedSections.has('generation') ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
        
        {expandedSections.has('generation') && (
          <div className="pt-4 space-y-4 border-t border-ios-separator/20">
            <div className="space-y-2">
              <label className="text-sm font-medium">Default Model</label>
              <select
                value={defaultModel}
                onChange={(e) => setDefaultModel(e.target.value)}
                className="w-full bg-ios-surface dark:bg-ios-surface-dark border border-ios-separator/30 rounded-xl p-3 text-sm focus:ring-2 focus:ring-ios-primary/50 focus:outline-none"
              >
                {integrations.map((model) => (
                  <option key={model.id} value={model.id}>{model.name}</option>
                ))}
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Default Aspect Ratio</label>
              <div className="grid grid-cols-3 gap-2">
                {(['1:1', '16:9', '9:16'] as const).map((ratio) => (
                  <button
                    key={ratio}
                    onClick={() => setDefaultAspectRatio(ratio)}
                    className={cn(
                      "p-3 rounded-xl border text-sm font-medium transition-all",
                      defaultAspectRatio === ratio
                        ? "border-ios-primary bg-ios-primary/10 text-ios-primary"
                        : "border-ios-separator/20 hover:bg-ios-surface"
                    )}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium">Auto-save Projects</label>
                <p className="text-xs text-ios-text-secondary">Automatically save generated icons to library</p>
              </div>
              <button
                onClick={() => setAutoSaveProjects(!autoSaveProjects)}
                className={cn(
                  "w-12 h-6 rounded-full transition-colors relative",
                  autoSaveProjects ? "bg-ios-primary" : "bg-ios-separator/30"
                )}
              >
                <div className={cn(
                  "w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform",
                  autoSaveProjects ? "translate-x-6" : "translate-x-0.5"
                )} />
              </button>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Default Negative Prompt</label>
              <Input 
                type="text" 
                value={negativePromptDefault}
                onChange={(e) => setNegativePromptDefault(e.target.value)}
                placeholder="Low quality, blurry, distorted..."
                className="text-xs"
              />
              <p className="text-xs text-ios-text-secondary">Words/phrases to exclude from generation</p>
            </div>
          </div>
        )}
      </Card>

      {/* Performance */}
      <Card className="p-6 space-y-4">
        <button
          onClick={() => {
            const newSet = new Set(expandedSections);
            if (newSet.has('performance')) newSet.delete('performance');
            else newSet.add('performance');
            setExpandedSections(newSet);
          }}
          className="flex items-center justify-between w-full"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-500/10 text-green-500">
              <Gauge className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold">Performance</h3>
              <p className="text-sm text-ios-text-secondary">GPU acceleration and quality presets</p>
            </div>
          </div>
          {expandedSections.has('performance') ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
        
        {expandedSections.has('performance') && (
          <div className="pt-4 space-y-4 border-t border-ios-separator/20">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium">GPU Acceleration</label>
                <p className="text-xs text-ios-text-secondary">Use GPU for faster local processing</p>
              </div>
              <button
                onClick={() => setGpuEnabled(!gpuEnabled)}
                className={cn(
                  "w-12 h-6 rounded-full transition-colors relative",
                  gpuEnabled ? "bg-ios-primary" : "bg-ios-separator/30"
                )}
              >
                <div className={cn(
                  "w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform",
                  gpuEnabled ? "translate-x-6" : "translate-x-0.5"
                )} />
              </button>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Quality Preset</label>
              <div className="grid grid-cols-3 gap-2">
                {(['fast', 'balanced', 'high'] as const).map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setQualityPreset(preset)}
                    className={cn(
                      "p-3 rounded-xl border text-sm font-medium transition-all",
                      qualityPreset === preset
                        ? "border-ios-primary bg-ios-primary/10 text-ios-primary"
                        : "border-ios-separator/20 hover:bg-ios-surface"
                    )}
                  >
                    {preset.charAt(0).toUpperCase() + preset.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Max Concurrent Generations</label>
              <Input 
                type="number" 
                min="1" 
                max="5"
                value={maxConcurrentGenerations}
                onChange={(e) => setMaxConcurrentGenerations(parseInt(e.target.value) || 1)}
                className="w-24"
              />
              <p className="text-xs text-ios-text-secondary">Number of simultaneous generations (1-5)</p>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Request Timeout (seconds)</label>
              <Input 
                type="number" 
                min="60" 
                max="600"
                value={timeoutDuration}
                onChange={(e) => setTimeoutDuration(parseInt(e.target.value) || 300)}
                className="w-24"
              />
              <p className="text-xs text-ios-text-secondary">Timeout for API requests</p>
            </div>
          </div>
        )}
      </Card>

      {/* Storage */}
      <Card className="p-6 space-y-4">
        <button
          onClick={() => {
            const newSet = new Set(expandedSections);
            if (newSet.has('storage')) newSet.delete('storage');
            else newSet.add('storage');
            setExpandedSections(newSet);
          }}
          className="flex items-center justify-between w-full"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-orange-500/10 text-orange-500">
              <HardDrive className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold">Storage</h3>
              <p className="text-sm text-ios-text-secondary">Cache management and project storage</p>
            </div>
          </div>
          {expandedSections.has('storage') ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
        
        {expandedSections.has('storage') && (
          <div className="pt-4 space-y-4 border-t border-ios-separator/20">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium">Cache Size</label>
                <p className="text-xs text-ios-text-secondary">0 MB used</p>
              </div>
              <Button variant="outline" size="sm">Clear Cache</Button>
            </div>
          </div>
        )}
      </Card>

      {/* Notifications */}
      <Card className="p-6 space-y-4">
        <button
          onClick={() => {
            const newSet = new Set(expandedSections);
            if (newSet.has('notifications')) newSet.delete('notifications');
            else newSet.add('notifications');
            setExpandedSections(newSet);
          }}
          className="flex items-center justify-between w-full"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-yellow-500/10 text-yellow-500">
              <Bell className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold">Notifications</h3>
              <p className="text-sm text-ios-text-secondary">Alerts and notification preferences</p>
            </div>
          </div>
          {expandedSections.has('notifications') ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
        
        {expandedSections.has('notifications') && (
          <div className="pt-4 space-y-4 border-t border-ios-separator/20">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium">Generation Complete</label>
                <p className="text-xs text-ios-text-secondary">Notify when icon generation finishes</p>
              </div>
              <button
                onClick={() => setGenCompleteNotifications(!genCompleteNotifications)}
                className={cn(
                  "w-12 h-6 rounded-full transition-colors relative",
                  genCompleteNotifications ? "bg-ios-primary" : "bg-ios-separator/30"
                )}
              >
                <div className={cn(
                  "w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform",
                  genCompleteNotifications ? "translate-x-6" : "translate-x-0.5"
                )} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium">Error Notifications</label>
                <p className="text-xs text-ios-text-secondary">Show alerts when errors occur</p>
              </div>
              <button
                onClick={() => setErrorNotifications(!errorNotifications)}
                className={cn(
                  "w-12 h-6 rounded-full transition-colors relative",
                  errorNotifications ? "bg-ios-primary" : "bg-ios-separator/30"
                )}
              >
                <div className={cn(
                  "w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform",
                  errorNotifications ? "translate-x-6" : "translate-x-0.5"
                )} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium">System Notifications</label>
                <p className="text-xs text-ios-text-secondary">Show system and update notifications</p>
              </div>
              <button
                onClick={() => setSystemNotifications(!systemNotifications)}
                className={cn(
                  "w-12 h-6 rounded-full transition-colors relative",
                  systemNotifications ? "bg-ios-primary" : "bg-ios-separator/30"
                )}
              >
                <div className={cn(
                  "w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform",
                  systemNotifications ? "translate-x-6" : "translate-x-0.5"
                )} />
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* Advanced Settings */}
      <Card className="p-6 space-y-4">
        <button
          onClick={() => {
            const newSet = new Set(expandedSections);
            if (newSet.has('advanced')) newSet.delete('advanced');
            else newSet.add('advanced');
            setExpandedSections(newSet);
          }}
          className="flex items-center justify-between w-full"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-red-500/10 text-red-500">
              <Sliders className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold">Advanced</h3>
              <p className="text-sm text-ios-text-secondary">Debug, analytics, and system settings</p>
            </div>
          </div>
          {expandedSections.has('advanced') ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
        
        {expandedSections.has('advanced') && (
          <div className="pt-4 space-y-4 border-t border-ios-separator/20">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium">Debug Mode</label>
                <p className="text-xs text-ios-text-secondary">Enable verbose logging and debugging</p>
              </div>
              <button
                onClick={() => setDebugMode(!debugMode)}
                className={cn(
                  "w-12 h-6 rounded-full transition-colors relative",
                  debugMode ? "bg-ios-primary" : "bg-ios-separator/30"
                )}
              >
                <div className={cn(
                  "w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform",
                  debugMode ? "translate-x-6" : "translate-x-0.5"
                )} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium">Analytics</label>
                <p className="text-xs text-ios-text-secondary">Help improve the app with usage analytics</p>
              </div>
              <button
                onClick={() => setAnalyticsEnabled(!analyticsEnabled)}
                className={cn(
                  "w-12 h-6 rounded-full transition-colors relative",
                  analyticsEnabled ? "bg-ios-primary" : "bg-ios-separator/30"
                )}
              >
                <div className={cn(
                  "w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform",
                  analyticsEnabled ? "translate-x-6" : "translate-x-0.5"
                )} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium">Auto Update</label>
                <p className="text-xs text-ios-text-secondary">Automatically download and install updates</p>
              </div>
              <button
                onClick={() => setAutoUpdate(!autoUpdate)}
                className={cn(
                  "w-12 h-6 rounded-full transition-colors relative",
                  autoUpdate ? "bg-ios-primary" : "bg-ios-separator/30"
                )}
              >
                <div className={cn(
                  "w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform",
                  autoUpdate ? "translate-x-6" : "translate-x-0.5"
                )} />
              </button>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Log Level</label>
              <select
                value={logLevel}
                onChange={(e) => setLogLevel(e.target.value as any)}
                className="w-full bg-ios-surface dark:bg-ios-surface-dark border border-ios-separator/30 rounded-xl p-3 text-sm focus:ring-2 focus:ring-ios-primary/50 focus:outline-none"
              >
                <option value="error">Error</option>
                <option value="warn">Warning</option>
                <option value="info">Info</option>
                <option value="debug">Debug</option>
              </select>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
