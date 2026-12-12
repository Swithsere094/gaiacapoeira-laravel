import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { formatClock } from '@/lib/retos';
import { cn } from '@/lib/utils';

/** "1:30", "90" o "1m30" → segundos (null si no se entiende). */
export function parseDuration(text: string): number | null {
    const t = text.trim().toLowerCase().replace(/\s+/g, '');
    const clock = t.match(/^(\d+):([0-5]?\d)$/);

    if (clock) {
        return Number(clock[1]) * 60 + Number(clock[2]);
    }

    const units = t.match(/^(?:(\d+)m(?:in)?)?(?:(\d+)s?)?$/);

    if (units && (units[1] || units[2])) {
        return Number(units[1] ?? 0) * 60 + Number(units[2] ?? 0);
    }

    return null;
}

/**
 * Duración de un paso en minutos y segundos ("1:30"). Se escribe libre y se
 * corrige al salir del campo; lo inválido queda marcado.
 */
export function DurationInput({
    id,
    value,
    onChange,
    className,
}: {
    id?: string;
    value: number;
    onChange: (seconds: number) => void;
    className?: string;
}) {
    const [text, setText] = useState(() => formatClock(value));
    const parsed = parseDuration(text);
    const invalid = parsed === null || parsed < 5 || parsed > 3600;

    return (
        <Input
            id={id}
            value={text}
            inputMode="numeric"
            aria-invalid={invalid}
            title="Minutos y segundos, ej. 1:30"
            onChange={(e) => {
                setText(e.target.value);
                const s = parseDuration(e.target.value);

                if (s !== null && s >= 5 && s <= 3600) {
                    onChange(s);
                }
            }}
            onBlur={() => {
                if (parsed !== null && !invalid) {
                    setText(formatClock(parsed));
                }
            }}
            className={cn(
                'w-20 text-center font-mono tabular-nums',
                invalid && 'border-destructive',
                className,
            )}
        />
    );
}
