import { cn } from '@/lib/utils';
import { STATUS_LABELS } from '@/types/editor';
import type { SesionStatus } from '@/types/editor';

/** Estado de una sesión: publicada, borrador o archivada. */
export function StatusBadge({ status }: { status: SesionStatus }) {
    return (
        <span
            className={cn(
                'rounded-full border px-2 py-0.5 text-xs',
                status === 'published' &&
                    'border-primary/50 bg-primary/15 text-primary',
                status === 'draft' && 'border-border text-muted-foreground',
                status === 'archived' &&
                    'border-border bg-secondary text-muted-foreground',
            )}
        >
            {STATUS_LABELS[status]}
        </span>
    );
}
