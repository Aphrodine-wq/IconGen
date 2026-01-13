import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ArrowRight, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import * as React from 'react';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Mock Auth
    setTimeout(() => {
        localStorage.setItem('isAuthenticated', 'true');
        navigate('/'); // Redirect to Dashboard
    }, 1000);
  };

  return (
    <div className="h-screen w-full flex items-center justify-center bg-black relative overflow-hidden">
        {/* Background Animation */}
        <div className="absolute inset-0 z-0">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-[100px] animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-[100px] animate-pulse delay-1000" />
        </div>

        <div className="z-10 w-full max-w-md p-8 glass rounded-2xl border border-white/10 space-y-8 backdrop-blur-2xl">
            <div className="text-center space-y-2">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-blue-500/20 mb-6">
                    <Sparkles className="w-8 h-8 text-white" />
                </div>
                <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">ICONGEN</h1>
                <p className="text-ios-text-secondary">Next-Generation Asset Forge</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                    <Input 
                        placeholder="Email" 
                        type="email" 
                        className="bg-white/5 border-white/10 text-white placeholder:text-white/30 h-12"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <Input 
                        placeholder="Password" 
                        type="password" 
                        className="bg-white/5 border-white/10 text-white placeholder:text-white/30 h-12"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                <Button 
                    className="w-full h-12 bg-white text-black hover:bg-white/90 font-semibold text-base transition-all hover:scale-[1.02]"
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    ) : (
                        <>
                            Sign In <ArrowRight className="w-4 h-4 ml-2" />
                        </>
                    )}
                </Button>
            </form>

            <div className="text-center text-xs text-white/30">
                <p>By continuing, you agree to our Terms of Service.</p>
                <p className="mt-2">Mock Authentication - Enter any details.</p>
            </div>
        </div>
    </div>
  );
}
