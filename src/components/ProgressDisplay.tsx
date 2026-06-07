import { Sparkles, Brain, Loader2 } from 'lucide-react';
import { Progress, ProgressLabel, ProgressValue } from '@/components/ui/progress';

interface ProgressDisplayProps {
  progress: number;
  message: string;
}

export default function ProgressDisplay({ progress, message }: ProgressDisplayProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 max-w-md mx-auto w-full glass-card rounded-2xl animate-fade-in my-12">
      <div className="relative mb-6">
        <div className="h-16 w-16 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center animate-pulse-glow">
          <Brain className="h-8 w-8 text-primary animate-float" />
        </div>
        <div className="absolute -top-1 -right-1 bg-amber-500/20 p-1 rounded-full border border-amber-500/30">
          <Sparkles className="h-3 w-3 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
        </div>
      </div>
      
      <h3 className="text-lg font-bold text-foreground mb-1">Creating Your Paper</h3>
      <p className="text-sm text-muted-foreground text-center mb-6 h-5 flex items-center justify-center gap-1.5">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
        {message || 'Analyzing configurations...'}
      </p>

      <div className="w-full">
        <Progress value={progress} className="w-full">
          <ProgressLabel className="text-xs text-muted-foreground">Generation Progress</ProgressLabel>
          <ProgressValue className="text-xs font-semibold text-primary" />
        </Progress>
      </div>

      <div className="mt-6 text-[11px] text-muted-foreground text-center bg-muted/30 px-3 py-1.5 rounded-lg border border-border/20">
        AI is formulating unique questions, options, and section configurations based on your inputs.
      </div>
    </div>
  );
}
