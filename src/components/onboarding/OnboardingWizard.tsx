import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Key, Wand2, ChevronRight, ChevronLeft, Rocket, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface OnboardingWizardProps {
    onComplete: () => void;
}

const STEPS = [
    {
        id: 'welcome',
        title: 'Welcome to IconGen',
        subtitle: 'Create stunning app icons with AI in seconds',
        icon: Sparkles,
        color: 'from-purple-500 to-pink-500',
    },
    {
        id: 'model',
        title: 'Choose Your AI Engine',
        subtitle: 'Select how you want to generate icons',
        icon: Key,
        color: 'from-blue-500 to-cyan-500',
    },
    {
        id: 'ready',
        title: "You're All Set!",
        subtitle: 'Start creating beautiful icons',
        icon: Rocket,
        color: 'from-green-500 to-emerald-500',
    },
];

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
    const [step, setStep] = React.useState(0);
    const [selectedOption, setSelectedOption] = React.useState<string | null>(null);

    const currentStep = STEPS[step];
    const isLastStep = step === STEPS.length - 1;
    const canProceed = step === 0 || step === 2 || selectedOption !== null;

    const handleNext = () => {
        if (isLastStep) {
            localStorage.setItem('icongen_onboarded', 'true');
            onComplete();
        } else {
            setStep((s) => s + 1);
        }
    };

    const handleBack = () => {
        setStep((s) => Math.max(0, s - 1));
    };

    const modelOptions = [
        {
            id: 'local',
            name: 'Local AI (Free)',
            description: 'Use your own ONNX model - runs offline',
            recommended: true,
        },
        {
            id: 'openai',
            name: 'OpenAI DALL-E 3',
            description: 'Best quality - requires API key',
            recommended: false,
        },
        {
            id: 'stability',
            name: 'Stability AI',
            description: 'Fast generation - requires API key',
            recommended: false,
        },
    ];

    return (
        <div className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-xl flex items-center justify-center">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-lg mx-4"
            >
                {/* Progress */}
                <div className="flex justify-center gap-2 mb-8">
                    {STEPS.map((s, i) => (
                        <div
                            key={s.id}
                            className={cn(
                                'h-1.5 rounded-full transition-all duration-300',
                                i === step ? 'w-8 bg-white' : 'w-2 bg-white/20'
                            )}
                        />
                    ))}
                </div>

                {/* Card */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                        className="bg-ios-surface/90 backdrop-blur-xl rounded-3xl border border-white/10 overflow-hidden shadow-2xl"
                    >
                        {/* Header */}
                        <div className={cn('p-8 pb-6 bg-gradient-to-br', currentStep.color)}>
                            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4">
                                <currentStep.icon className="w-8 h-8 text-white" />
                            </div>
                            <h2 className="text-2xl font-bold text-white">{currentStep.title}</h2>
                            <p className="text-white/80 mt-1">{currentStep.subtitle}</p>
                        </div>

                        {/* Content */}
                        <div className="p-6">
                            {step === 0 && (
                                <div className="space-y-4 text-ios-text-secondary">
                                    <div className="flex items-start gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                                            <Wand2 className="w-4 h-4 text-purple-400" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-ios-text-primary">AI-Powered Generation</p>
                                            <p className="text-sm">Create professional icons from text descriptions</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                                            <Sparkles className="w-4 h-4 text-blue-400" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-ios-text-primary">Multiple Styles</p>
                                            <p className="text-sm">Choose from Apple-style, 3D, Neon, and more</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center flex-shrink-0">
                                            <Rocket className="w-4 h-4 text-green-400" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-ios-text-primary">Export Ready</p>
                                            <p className="text-sm">Generate all sizes for iOS, Android, and Web</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {step === 1 && (
                                <div className="space-y-3">
                                    {modelOptions.map((option) => (
                                        <button
                                            key={option.id}
                                            onClick={() => setSelectedOption(option.id)}
                                            className={cn(
                                                'w-full p-4 rounded-xl border text-left transition-all',
                                                selectedOption === option.id
                                                    ? 'border-ios-primary bg-ios-primary/10'
                                                    : 'border-ios-separator/20 hover:border-ios-separator/40'
                                            )}
                                        >
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-medium">{option.name}</span>
                                                        {option.recommended && (
                                                            <span className="text-[10px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full">
                                                                Recommended
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-ios-text-secondary mt-0.5">
                                                        {option.description}
                                                    </p>
                                                </div>
                                                <div className={cn(
                                                    'w-5 h-5 rounded-full border-2 flex items-center justify-center',
                                                    selectedOption === option.id
                                                        ? 'border-ios-primary bg-ios-primary'
                                                        : 'border-ios-separator'
                                                )}>
                                                    {selectedOption === option.id && (
                                                        <Check className="w-3 h-3 text-white" />
                                                    )}
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                    <p className="text-xs text-ios-text-tertiary text-center mt-4">
                                        You can change this anytime in Settings
                                    </p>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="text-center py-4">
                                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-green-500/10 flex items-center justify-center">
                                        <Check className="w-10 h-10 text-green-500" />
                                    </div>
                                    <p className="text-ios-text-secondary">
                                        Head to the <strong>Generate</strong> tab and describe your first icon!
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="p-6 pt-0 flex gap-3">
                            {step > 0 && (
                                <Button variant="ghost" onClick={handleBack} className="flex-1">
                                    <ChevronLeft className="w-4 h-4 mr-1" />
                                    Back
                                </Button>
                            )}
                            <Button
                                onClick={handleNext}
                                disabled={!canProceed}
                                className={cn('flex-1', step === 0 && 'w-full')}
                            >
                                {isLastStep ? 'Get Started' : 'Continue'}
                                {!isLastStep && <ChevronRight className="w-4 h-4 ml-1" />}
                            </Button>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </motion.div>
        </div>
    );
}
