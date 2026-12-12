import { Clapperboard, Plus, Video } from 'lucide-react';
import { useState } from 'react';
import { ExerciseDemo } from '@/components/retos/exercise-demo';
import { SearchInput } from '@/components/search-input';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { demoFor } from '@/lib/demos/library';
import type { EjercicioEditable } from '@/types/editor';

export type EjercicioCatalogo = Omit<EjercicioEditable, 'usos'>;

/** Elegir un ejercicio del catálogo para un paso de la sesión. */
export function EjercicioPicker({
    open,
    onOpenChange,
    ejercicios,
    onPick,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    ejercicios: EjercicioCatalogo[];
    onPick: (ejercicio: EjercicioCatalogo) => void;
}) {
    const [query, setQuery] = useState('');
    const q = query.trim().toLowerCase();
    const visibles = ejercicios.filter(
        (e) =>
            !q ||
            e.name.toLowerCase().includes(q) ||
            e.instructions.toLowerCase().includes(q),
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex max-h-[90vh] flex-col sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Agregar ejercicio</DialogTitle>
                </DialogHeader>
                <SearchInput
                    value={query}
                    onChange={setQuery}
                    label="Buscar ejercicio"
                    placeholder="Buscar ejercicio…"
                />
                <ul className="-mx-1 grid min-h-0 flex-1 gap-2 overflow-y-auto px-1 py-1 sm:grid-cols-2">
                    {visibles.map((e) => {
                        const demo = demoFor(e.demo);

                        return (
                            <li key={e.id}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        onPick(e);
                                        onOpenChange(false);
                                    }}
                                    className="flex w-full cursor-pointer items-center gap-3 panel p-2 text-left transition-colors hover:border-primary/60"
                                >
                                    <span className="flex h-14 w-20 shrink-0 items-center justify-center rounded-md bg-background/40">
                                        {demo ? (
                                            <ExerciseDemo
                                                demo={demo}
                                                frame={Math.min(
                                                    demo.still ?? 1,
                                                    demo.frames.length - 1,
                                                )}
                                                className="h-full w-auto"
                                            />
                                        ) : (
                                            <Clapperboard
                                                aria-hidden="true"
                                                className="h-5 w-5 text-muted-foreground"
                                            />
                                        )}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-center gap-1.5 font-medium">
                                            {e.name}
                                            {e.video_url && (
                                                <Video
                                                    aria-label="Con video"
                                                    className="h-3.5 w-3.5 text-primary"
                                                />
                                            )}
                                        </span>
                                        <span className="line-clamp-2 text-xs text-muted-foreground">
                                            {e.instructions}
                                        </span>
                                    </span>
                                    <Plus
                                        aria-hidden="true"
                                        className="h-4 w-4 shrink-0 text-muted-foreground"
                                    />
                                </button>
                            </li>
                        );
                    })}
                    {visibles.length === 0 && (
                        <li className="col-span-full py-8 text-center text-sm text-muted-foreground">
                            Ningún ejercicio coincide. Si falta, créalo en
                            Ejercicios.
                        </li>
                    )}
                </ul>
            </DialogContent>
        </Dialog>
    );
}
