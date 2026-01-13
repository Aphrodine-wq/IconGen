import * as React from 'react';
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Key, Save, CheckCircle2, ShieldAlert } from "lucide-react";

export default function Settings() {
  const [hfToken, setHfToken] = React.useState('');
  const [isSaved, setIsSaved] = React.useState(false);

  React.useEffect(() => {
    // Load existing key
    window.electron.send('toMain', { type: 'GET_SETTINGS' });
    
    const cleanup = window.electron.on('fromMain', (data: any) => {
        if (data.type === 'SETTINGS_LOADED') {
            if (data.payload.hfToken) setHfToken(data.payload.hfToken);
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
        payload: { hfToken } 
    });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <header>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-ios-text-secondary mt-1">Configure your AI providers and application preferences.</p>
      </header>

      <Card className="p-6 space-y-6">
        <div className="flex items-center gap-3 border-b border-ios-separator/20 pb-4">
            <div className="p-2 rounded-lg bg-yellow-500/10 text-yellow-500">
                <Key className="w-5 h-5" />
            </div>
            <div>
                <h3 className="font-semibold">HuggingFace Configuration (Free)</h3>
                <p className="text-sm text-ios-text-secondary">Required for FLUX.1-schnell generation (Free Tier).</p>
            </div>
        </div>

        <div className="space-y-4">
            <div className="space-y-2">
                <label className="text-sm font-medium">Access Token</label>
                <div className="flex gap-2">
                    <Input 
                        type="password" 
                        placeholder="hf_..." 
                        value={hfToken}
                        onChange={(e) => setHfToken(e.target.value)}
                        className="font-mono"
                    />
                    <Button onClick={handleSave} className="w-24">
                        {isSaved ? <CheckCircle2 className="w-4 h-4" /> : "Save"}
                    </Button>
                </div>
                <p className="text-xs text-ios-text-secondary flex items-center gap-1.5">
                    <ShieldAlert className="w-3 h-3" />
                    Get a free token at <a href="https://huggingface.co/settings/tokens" target="_blank" rel="noopener noreferrer" className="text-ios-primary hover:underline">huggingface.co/settings/tokens</a>
                </p>
            </div>
        </div>
      </Card>
    </div>
  );
}
