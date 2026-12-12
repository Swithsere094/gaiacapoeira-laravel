import { Check } from 'lucide-react';
import { useState } from 'react';
import { ExerciseDemo } from '@/components/retos/exercise-demo';
import { SearchInput } from '@/components/search-input';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { DEMOS } from '@/lib/demos/library';
import { cn } from '@/lib/utils';

/** Nombre legible de una demostración ("perro-boca-abajo" → "Perro boca abajo"). */
export function demoSlugLabel(name: string): string {
    const text = name.replace(/-/g, ' ');

    return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Elegir la demostración animada de un ejercicio entre las de la biblioteca.
 * `labels` da a cada una el nombre de los ejercicios que ya la usan (más
 * claro que el nombre interno).
 */
export function DemoPicker({
    open,
    onOpenChange,
    value,
    onChange,
    labels,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    value: string | null;
    onChange: (demo: string) => void;
    labels: Map<string, string[]>;
}) {
    const [query, setQuery] = useState('');
    const q = query.trim().toLowerCase();
    const names = Object.keys(DEMOS).filter(
        (name) =>
            !q ||
            name.replace(/-/g, ' ').includes(q) ||
            (labels.get(name) ?? []).some((l) => l.toLowerCase().includes(q)),
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex max-h-[90vh] flex-col sm:max-w-4xl">
                <DialogHeader>
                    <DialogTitle>Elegir animación</DialogTitle>
                </DialogHeader>
                <SearchInput
                    value={query}
                    onChange={setQuery}
                    label="Buscar animación"
                    placeholder="Buscar animación…"
                />
                <div className="-mx-1 grid min-h-0 flex-1 grid-cols-2 gap-3 overflow-y-auto px-1 py-1 sm:grid-cols-3 md:grid-cols-4">
                    {names.map((name) => {
                        const used = labels.get(name) ?? [];
                        const selected = name === value;

                        return (
                            <button
                                key={name}
                                type="button"
                                onClick={() => {
                                    onChange(name);
                                    onOpenChange(false);
                                }}
                                aria-pressed={selected}
                                className={cn(
                                    'relative cursor-pointer overflow-hidden panel text-left transition-colors hover:border-primary/60',
                                    selected &&
                                        'border-primary ring-1 ring-primary',
                                )}
                            >
                                {selected && (
                                    <Check
                                        aria-hidden="true"
                                        className="absolute top-2 right-2 h-4 w-4 text-primary"
                                    />
                                )}
                                <div className="bg-background/40">
                                    <ExerciseDemo
                                        demo={DEMOS[name]}
                                        className="mx-auto h-24 w-auto"
                                    />
                                </div>
                                <div className="p-2">
                                    <p className="line-clamp-2 text-sm font-medium">
                                        {used[0] ?? demoSlugLabel(name)}
                                    </p>
                                    {used.length > 1 && (
                                        <p className="text-xs text-muted-foreground">
                                            y {used.length - 1} más
                                        </p>
                                    )}
                                </div>
                            </button>
                        );
                    })}
                    {names.length === 0 && (
                        <p className="col-span-full py-8 text-center text-sm text-muted-foreground">
                            Ninguna animación coincide con la búsqueda.
                        </p>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
