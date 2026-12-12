import { router } from '@inertiajs/react';
import {
    Clapperboard,
    Dumbbell,
    Pencil,
    Plus,
    Trash2,
    Video,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useConfirm } from '@/components/confirm-dialog';
import { EmptyState } from '@/components/empty-state';
import { FlashMessage } from '@/components/flash-message';
import { IconButton } from '@/components/icon-button';
import { EditorNav } from '@/components/retos/editor/editor-nav';
import { EjercicioFormDialog } from '@/components/retos/editor/ejercicio-form-dialog';
import { ExerciseDemo } from '@/components/retos/exercise-demo';
import { RetosLayout } from '@/components/retos/retos-layout';
import { SearchInput } from '@/components/search-input';
import { Button } from '@/components/ui/button';
import { demoFor } from '@/lib/demos/library';
import { cn } from '@/lib/utils';
import type { EjercicioEditable } from '@/types/editor';

interface Props {
    ejercicios: EjercicioEditable[];
    pending_reviews: number;
}

type Filtro = 'todos' | 'sin-animacion' | 'con-video' | 'sin-usar';

const FILTROS: { key: Filtro; label: string }[] = [
    { key: 'todos', label: 'Todos' },
    { key: 'sin-animacion', label: 'Sin animación' },
    { key: 'con-video', label: 'Con video' },
    { key: 'sin-usar', label: 'Sin usar' },
];

/** Catálogo de ejercicios de Entrenar (permiso `retos.editar`). */
export default function EjerciciosPage({ ejercicios, pending_reviews }: Props) {
    const { confirm } = useConfirm();
    const [query, setQuery] = useState('');
    const [filtro, setFiltro] = useState<Filtro>('todos');
    const [formOpen, setFormOpen] = useState(false);
    const [formKey, setFormKey] = useState(0);
    const [editing, setEditing] = useState<EjercicioEditable | null>(null);

    // Qué ejercicios usan cada animación (nombres para el selector).
    const demoLabels = useMemo(() => {
        const map = new Map<string, string[]>();

        for (const e of ejercicios) {
            if (e.demo) {
                map.set(e.demo, [...(map.get(e.demo) ?? []), e.name]);
            }
        }

        return map;
    }, [ejercicios]);

    const openForm = (ejercicio: EjercicioEditable | null) => {
        setEditing(ejercicio);
        setFormKey((k) => k + 1);
        setFormOpen(true);
    };

    const handleDelete = async (ejercicio: EjercicioEditable) => {
        const ok = await confirm({
            title: `¿Eliminar «${ejercicio.name}»?`,
            description:
                'Se quita del catálogo. Esta acción no se puede deshacer.',
            confirmLabel: 'Eliminar',
            destructive: true,
        });

        if (ok) {
            router.delete(`/retos/editor/ejercicios/${ejercicio.id}`, {
                preserveScroll: true,
            });
        }
    };

    const q = query.trim().toLowerCase();
    const visibles = ejercicios.filter((e) => {
        if (filtro === 'sin-animacion' && demoFor(e.demo)) return false;
        if (filtro === 'con-video' && !e.video_url) return false;
        if (filtro === 'sin-usar' && e.usos.length > 0) return false;

        return (
            !q ||
            e.name.toLowerCase().includes(q) ||
            e.instructions.toLowerCase().includes(q)
        );
    });

    return (
        <RetosLayout
            title="Editor"
            description="Los grupos, las sesiones y los ejercicios de Entrenar."
            pendingReviews={pending_reviews}
            className="space-y-6"
        >
            <EditorNav />
            <FlashMessage />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <SearchInput
                    value={query}
                    onChange={setQuery}
                    label="Buscar ejercicio"
                    placeholder="Buscar ejercicio…"
                    className="flex-1"
                />
                <Button className="gap-2" onClick={() => openForm(null)}>
                    <Plus className="h-4 w-4" />
                    Nuevo ejercicio
                </Button>
            </div>

            <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="Filtrar ejercicios"
            >
                {FILTROS.map((f) => (
                    <button
                        key={f.key}
                        type="button"
                        onClick={() => setFiltro(f.key)}
                        aria-pressed={filtro === f.key}
                        className={cn(
                            'cursor-pointer rounded-full border px-3 py-1 text-sm transition-colors',
                            filtro === f.key
                                ? 'border-primary bg-primary/15 text-foreground'
                                : 'border-border text-muted-foreground hover:text-foreground',
                        )}
                    >
                        {f.label}
                    </button>
                ))}
                <span className="self-center text-sm text-muted-foreground">
                    {visibles.length} de {ejercicios.length}
                </span>
            </div>

            {visibles.length === 0 ? (
                <EmptyState icon={Dumbbell}>
                    {ejercicios.length === 0
                        ? 'Todavía no hay ejercicios.'
                        : 'Ningún ejercicio coincide con la búsqueda.'}
                </EmptyState>
            ) : (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {visibles.map((e) => (
                        <EjercicioCard
                            key={e.id}
                            ejercicio={e}
                            onEdit={() => openForm(e)}
                            onDelete={() => void handleDelete(e)}
                        />
                    ))}
                </ul>
            )}

            <EjercicioFormDialog
                key={formKey}
                open={formOpen}
                onOpenChange={setFormOpen}
                editing={editing}
                demoLabels={demoLabels}
            />
        </RetosLayout>
    );
}

function EjercicioCard({
    ejercicio,
    onEdit,
    onDelete,
}: {
    ejercicio: EjercicioEditable;
    onEdit: () => void;
    onDelete: () => void;
}) {
    const demo = demoFor(ejercicio.demo);
    const usos = ejercicio.usos.length;

    return (
        <li className="flex overflow-hidden panel">
            <button
                type="button"
                onClick={onEdit}
                className="flex w-28 shrink-0 cursor-pointer items-center justify-center bg-background/40 sm:w-32"
                aria-label={`Editar ${ejercicio.name}`}
            >
                {demo ? (
                    <ExerciseDemo
                        demo={demo}
                        frame={Math.min(
                            demo.still ?? 1,
                            demo.frames.length - 1,
                        )}
                        className="h-24 w-auto"
                    />
                ) : (
                    <Clapperboard
                        aria-hidden="true"
                        className="h-7 w-7 text-muted-foreground"
                    />
                )}
            </button>
            <div className="flex min-w-0 flex-1 flex-col p-3">
                <div className="flex items-start gap-1">
                    <h3 className="min-w-0 flex-1 font-medium">
                        {ejercicio.name}
                    </h3>
                    <IconButton
                        icon={Pencil}
                        label="Editar"
                        size="sm"
                        onClick={onEdit}
                    />
                    <IconButton
                        icon={Trash2}
                        label="Eliminar"
                        size="sm"
                        tone="destructive"
                        onClick={onDelete}
                    />
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {ejercicio.instructions}
                </p>
                <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 text-xs text-muted-foreground">
                    <span title={ejercicio.usos.join('\n')}>
                        {usos === 0
                            ? 'Sin usar'
                            : usos === 1
                              ? 'En 1 sesión'
                              : `En ${usos} sesiones`}
                    </span>
                    {ejercicio.video_url && (
                        <span className="inline-flex items-center gap-1 text-primary">
                            <Video aria-hidden="true" className="h-3.5 w-3.5" />
                            Video
                        </span>
                    )}
                </div>
            </div>
        </li>
    );
}
