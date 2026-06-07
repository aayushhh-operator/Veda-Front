import type { JobStatus } from '@vedaai/shared';
import { Badge } from '@/components/ui/badge';
import { getStatusColor } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface StatusBadgeProps {
  status: JobStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const colorClass = getStatusColor(status);
  
  const label = status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <Badge variant="outline" className={`${colorClass} px-2.5 py-1 text-xs font-semibold gap-1.5 flex items-center w-fit capitalize`}>
      {status === 'processing' && (
        <Loader2 className="h-3 w-3 animate-spin" />
      )}
      {label}
    </Badge>
  );
}
