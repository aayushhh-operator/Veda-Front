import type { QuestionConfig, QuestionType, DifficultyLevel } from '@vedaai/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface QuestionConfigRowProps {
  config: QuestionConfig;
  index: number;
  onChange: (index: number, updated: Partial<QuestionConfig>) => void;
  onDelete: (index: number) => void;
  isOnlyRow: boolean;
}

export default function QuestionConfigRow({
  config,
  index,
  onChange,
  onDelete,
  isOnlyRow,
}: QuestionConfigRowProps) {
  const handleTypeChange = (value: any) => {
    if (value) {
      onChange(index, { type: value as QuestionType });
    }
  };

  const handleDifficultyChange = (value: any) => {
    if (value) {
      onChange(index, { difficulty: value as DifficultyLevel });
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3 items-end sm:items-center bg-card/30 p-3 rounded-lg border border-border/40 hover:border-border/80 transition-colors animate-fade-in">
      <div className="flex-1 w-full">
        <label className="text-xs font-semibold text-muted-foreground mb-1 block">Question Type</label>
        <Select value={config.type} onValueChange={handleTypeChange}>
          <SelectTrigger className="w-full h-10 border-border/60">
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="mcq">Multiple Choice (MCQ)</SelectItem>
            <SelectItem value="short_answer">Short Answer</SelectItem>
            <SelectItem value="long_answer">Long Answer</SelectItem>
            <SelectItem value="true_false">True / False</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="w-full sm:w-24">
        <label className="text-xs font-semibold text-muted-foreground mb-1 block">Count</label>
        <Input
          type="number"
          min={1}
          value={config.count || ''}
          onChange={(e) => onChange(index, { count: parseInt(e.target.value) || 0 })}
          className="h-10 border-border/60"
        />
      </div>

      <div className="w-full sm:w-28">
        <label className="text-xs font-semibold text-muted-foreground mb-1 block">Marks per Q</label>
        <Input
          type="number"
          min={1}
          value={config.marksPerQuestion || ''}
          onChange={(e) => onChange(index, { marksPerQuestion: parseInt(e.target.value) || 0 })}
          className="h-10 border-border/60"
        />
      </div>

      <div className="flex-1 w-full">
        <label className="text-xs font-semibold text-muted-foreground mb-1 block">Difficulty</label>
        <Select value={config.difficulty} onValueChange={handleDifficultyChange}>
          <SelectTrigger className="w-full h-10 border-border/60">
            <SelectValue placeholder="Select difficulty" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="easy">Easy</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="hard">Hard</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {!isOnlyRow && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onDelete(index)}
          className="text-destructive hover:text-destructive hover:bg-destructive/10 h-10 w-10 shrink-0 self-end sm:self-center"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
