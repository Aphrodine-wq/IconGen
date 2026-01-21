import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { AppWindow, Sparkles, Zap, ArrowRight, Cpu, Download, CheckCircle2, AlertCircle, RefreshCcw } from 'lucide-react';

export default function LandingPage() {
    const navigate = useNavigate();
    const [setupState, setSetupState] = useState<'idle' | 'checking' | 'downloading' | 'complete' | 'error'>('idle');
    const [downloadProgress, setDownloadProgress] = useState(0);
    const [errorMessage, setErrorMessage] = useState('');

    const handleContinue = () => {
        setSetupState('checking');
        setErrorMessage('');

        // Check if model is configured
        if (window.electron) {
            window.electron.send('toMain', { type: 'GET_SETTINGS' });
        } else {
            // Fallback for browser dev
            navigate('/dashboard');
        }
    };

    useEffect(() => {
        // Guard: only register IPC listener if electron API is available
        if (!window.electron?.on) {
            return () => { };
        }

        const cleanup = window.electron.on('fromMain', (data: any) => {
            if (data.type === 'SETTINGS_LOADED') {
                if (data.payload.customOnnxModelPath) {
                    // Model exists, go to dashboard
                    navigate('/dashboard');
                } else {
                    // No model, start auto-download
                    startAutoDownload();
                }
            } else if (data.type === 'MODEL_DOWNLOAD_PROGRESS') {
                setDownloadProgress(data.payload.progress);
            } else if (data.type === 'MODEL_DOWNLOAD_COMPLETE') {
                setSetupState('complete');
                const onnxPath = data.payload.path;
                // Wait briefly then go to dashboard
                setTimeout(() => navigate('/dashboard'), 1000);
            } else if (data.type === 'MODEL_ERROR' || data.type === 'GENERATION_ERROR') {
                setSetupState('error');
                setErrorMessage(data.payload || 'Unknown error occurred during installation.');
            }
        });
        return cleanup;
    }, [navigate]);

    const startAutoDownload = () => {
        setSetupState('downloading');
        setErrorMessage('');
        setDownloadProgress(0);
        // Trigger download of default model
        if (window.electron) {
            window.electron.send('toMain', {
                type: 'DOWNLOAD_MODEL',
                payload: { modelId: 'tinysd-onnx' }
            });
        }
    };

    return (
        <div className="h-screen w-full bg-black text-white flex flex-col items-center justify-center relative overflow-hidden">
            {/* Background Gradients */}
            <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-blue-600/20 blur-[120px]" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-purple-600/20 blur-[120px]" />

            <AnimatePresence mode='wait'>
                {setupState === 'idle' ? (
                    <motion.div
                        key="welcome"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.5 }}
                        className="z-10 text-center space-y-8 max-w-2xl px-8"
                    >
                        {/* Logo / Icon */}
                        <div className="mx-auto w-24 h-24 rounded-3xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-blue-500/20 mb-8">
                            <AppWindow className="w-12 h-12 text-white" />
                        </div>

                        {/* Title & Headline */}
                        <div className="space-y-4">
                            <h1 className="text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                                ICONGEN
                            </h1>
                            <p className="text-xl text-white/50 font-light">
                                The Local-First AI Asset Studio
                            </p>
                        </div>

                        {/* Features (Subtle) */}
                        <div className="grid grid-cols-3 gap-6 pt-4 pb-8">
                            <div className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                                <Cpu className="w-6 h-6 text-blue-400" />
                                <span className="text-sm font-medium text-white/80">Local AI</span>
                            </div>
                            <div className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                                <Zap className="w-6 h-6 text-yellow-400" />
                                <span className="text-sm font-medium text-white/80">Fast</span>
                            </div>
                            <div className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                                <Sparkles className="w-6 h-6 text-purple-400" />
                                <span className="text-sm font-medium text-white/80">Premium</span>
                            </div>
                        </div>

                        {/* CTA */}
                        <Button
                            onClick={handleContinue}
                            className="w-full max-w-sm h-14 text-lg font-medium rounded-2xl bg-white text-black hover:bg-white/90 transition-all shadow-xl shadow-white/10 group"
                        >
                            Continue to Studio
                            <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Button>

                        <p className="text-xs text-white/30 pt-4">
                            v1.2.6 Local Edition • Built by IconForge
                        </p>
                    </motion.div>
                ) : (
                    <motion.div
                        key="setup"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="z-10 w-full max-w-md p-8 bg-zinc-900/50 backdrop-blur-xl border border-white/10 rounded-3xl text-center space-y-6"
                    >
                        <div className="relative mx-auto w-16 h-16 flex items-center justify-center">
                            {setupState === 'complete' && <CheckCircle2 className="w-10 h-10 text-green-500" />}
                            {setupState === 'error' && <AlertCircle className="w-10 h-10 text-red-500" />}
                            {(setupState === 'checking' || setupState === 'downloading') && (
                                <>
                                    <svg className="animate-spin w-full h-full text-blue-500/20" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    <div className="absolute inset-0 flex items-center justify-center text-xs font-mono">
                                        {downloadProgress}%
                                    </div>
                                </>
                            )}
                        </div>

                        <div>
                            <h2 className="text-xl font-semibold">
                                {setupState === 'checking' && "Checking System..."}
                                {setupState === 'downloading' && "Installing AI Engine..."}
                                {setupState === 'complete' && "All Systems Operational"}
                                {setupState === 'error' && "Installation Failed"}
                            </h2>
                            <p className="text-sm text-white/50 mt-2 px-4">
                                {setupState === 'downloading' && 'Downloading optimized TinySD model for local generation.'}
                                {setupState === 'checking' && 'Configuring your environment.'}
                                {setupState === 'error' && errorMessage}
                            </p>
                        </div>

                        {setupState === 'downloading' && (
                            <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                                <div
                                    className="bg-blue-500 h-full transition-all duration-300 ease-out"
                                    style={{ width: `${downloadProgress}%` }}
                                />
                            </div>
                        )}

                        {setupState === 'error' && (
                            <Button
                                onClick={startAutoDownload} // Retry flow
                                className="w-full h-12 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all"
                            >
                                <RefreshCcw className="mr-2 w-4 h-4" />
                                Retry Installation
                            </Button>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
