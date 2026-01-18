import { Button } from "@/components/ui/Button";
import { Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import * as React from 'react';

export default function Login() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = React.useState(false);

  const handleGoogleSignIn = () => {
    setIsLoading(true);
    
    // Mock Google Auth - in production, this would use Google OAuth2
    setTimeout(() => {
      // Store mock user data
      const mockUser = {
        name: 'User',
        email: 'user@example.com',
        picture: 'https://via.placeholder.com/100',
        provider: 'google',
      };
      
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('user', JSON.stringify(mockUser));
      
      // Save to electron-store via IPC (if needed)
      if (typeof window !== 'undefined' && window.electron) {
        try {
          window.electron.send('toMain', {
            type: 'SAVE_USER_AUTH',
            payload: mockUser,
          });
        } catch (error) {
          console.error('Failed to save auth to electron store:', error);
        }
      }
      
      // Force navigation
      navigate('/', { replace: true });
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

            <div className="space-y-6">
                <Button 
                    className="w-full h-14 bg-white text-black hover:bg-white/90 font-semibold text-base transition-all hover:scale-[1.02] active:scale-95 shadow-lg shadow-white/10"
                    disabled={isLoading}
                    onClick={handleGoogleSignIn}
                >
                    {isLoading ? (
                        <div className="flex items-center gap-3">
                            <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                            <span>Signing in...</span>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center gap-3">
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                            </svg>
                            <span>Continue with Google</span>
                        </div>
                    )}
                </Button>

                <div className="text-center text-xs text-white/30 space-y-1">
                    <p>By continuing, you agree to our Terms of Service and Privacy Policy.</p>
                    <p className="text-white/20">Mock Google Authentication - Click to sign in</p>
                </div>
            </div>
        </div>
    </div>
  );
}
