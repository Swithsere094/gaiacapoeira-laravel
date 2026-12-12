import { Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    ChevronDown,
    ChevronUp,
    Clapperboard,
    Coffee,
    Dumbbell,
    ListPlus,
    Play,
    RefreshCw,
    Save,
    Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useConfirm } from '@/components/confirm-dialog';
import { EmptyState } from '@/components/empty-state';
import { FlashMessage } from '@/components/flash-message';
import { FormError } from '@/components/form-error';
import { SectionTitle } from '@/components/headings';
import { IconButton } from '@/components/icon-button';
import {
    DemoPicker,
    demoSlugLabel,
} from '@/components/retos/editor/demo-picker';
import { DurationInput } from '@/components/retos/editor/duration-input';
import { EditorNav } from '@/components/retos/editor/editor-nav';
import { EjercicioPicker } from '@/components/retos/editor/ejercicio-picker';
import type { EjercicioCatalogo } from '@/components/retos/editor/ejercicio-picker';
import { StatusBadge } from '@/components/retos/editor/status-badge';
import { ExerciseDemo } from '@/components/retos/exercise-demo';
import { RetosLayout } from '@/components/retos/retos-layout';
import { SubmitButton } from '@/components/submit-button';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { demoFor } from '@/lib/demos/library';
import { categoryIcon } from '@/lib/icons';
import { formatClock } from '@/lib/retos';
import { cn } from '@/lib/utils';
import { SESION_MINUTOS } from '@/types/editor';
import type { PasoEditable, SesionStatus } from '@/types/editor';

interface Props {
    sesion: {
        id: string;
        title: string;
        description: string | null;
        status: SesionStatus;
        grupo: {
            id: string;
            title: string;
            category: string | null;
            icon: string | null;
        };
        entrenamientos: number;
    };
    pasos: Omit<PasoEditable, 'key'>[];
    ejercicios: EjercicioCatalogo[];
    pending_reviews: number;
}

let nextKey = 0;
const withKey = (p: Omit<PasoEditable, 'key'>): PasoEditable => ({
    ...p,
    key: `paso-${nextKey++}`,
});

/** Lo que se guarda (para saber si hay cambios sin guardar). */
const snapshot = (title: string, description: string, pasos: PasoEditable[]) =>
    JSON.stringify([title, description, pasos.map(({ key: _key, ...p }) => p)]);

/** Armar una sesión de Entrenar: sus pasos, en orden (permiso `retos.editar`). */
export default function SesionPage({
    sesion,
    pasos: initialPasos,
    ejercicios,
    pending_reviews,
}: Props) {
    const { confirm } = useConfirm();
    const [title, setTitle] = useState(sesion.title);
    const [description, setDescription] = useState(sesion.description ?? '');
    const [pasos, setPasos] = useState(() => initialPasos.map(withKey));
    const [saved, setSaved] = useState(() =>
        snapshot(
            sesion.title,
            sesion.description ?? '',
            initialPasos.map(withKey),
        ),
    );
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');
    // Agregar un ejercicio (`null`) o cambiar el de un paso (su `key`).
    const [picking, setPicking] = useState<{ replace: string | null } | null>(
        null,
    );
    const [pickerKey, setPickerKey] = useState(0);

    const dirty = snapshot(title, description, pasos) !== saved;
    const byId = useMemo(
        () => new Map(ejercicios.map((e) => [e.id, e])),
        [ejercicios],
    );
    const demoLabels = useMemo(() => {
        const map = new Map<string, string[]>();

        for (const e of ejercicios) {
            if (e.demo) {
                map.set(e.demo, [...(map.get(e.demo) ?? []), e.name]);
            }
        }

        return map;
    }, [ejercicios]);
    const total = pasos.reduce((sum, p) => sum + p.seconds, 0);
    const outOfRange =
        pasos.length > 0 &&
        (total < SESION_MINUTOS.min * 60 || total > SESION_MINUTOS.max * 60);

    // Avisar antes de salir con cambios sin guardar.
    const dirtyRef = useRef(dirty);
    dirtyRef.current = dirty;
    const leaving = useRef(false);
    // Mientras se guarda no se avisa: si se publicó una versión nueva del
    // sitio, Inertia recarga la página después de guardar.
    const savingRef = useRef(false);
    useEffect(() => {
        const onUnload = (e: BeforeUnloadEvent) => {
            if (dirtyRef.current && !savingRef.current) {
                e.preventDefault();
            }
        };
        window.addEventListener('beforeunload', onUnload);
        const off = router.on('before', (event) => {
            const visit = event.detail.visit;

            if (
                !dirtyRef.current ||
                leaving.current ||
                visit.method !== 'get'
            ) {
                return;
            }

            void confirm({
                title: '¿Salir sin guardar?',
                description: 'Los cambios de esta sesión se pierden.',
                confirmLabel: 'Salir sin guardar',
                destructive: true,
            }).then((ok) => {
                if (ok) {
                    leaving.current = true;
                    router.visit(visit.url.href);
                }
            });

            return false;
        });

        return () => {
            window.removeEventListener('beforeunload', onUnload);
            off();
        };
    }, [confirm]);

    const update = (key: string, changes: Partial<PasoEditable>) =>
        setPasos((list) =>
            list.map((p) => (p.key === key ? { ...p, ...changes } : p)),
        );

    const move = (index: number, delta: number) =>
        setPasos((list) => {
            const next = [...list];
            [next[index], next[index + delta]] = [
                next[index + delta],
                next[index],
            ];

            return next;
        });

    const openPicker = (replace: string | null) => {
        setPickerKey((k) => k + 1);
        setPicking({ replace });
    };

    const pick = (ejercicio: EjercicioCatalogo) => {
        if (picking?.replace) {
            update(picking.replace, { ejercicio_id: ejercicio.id });
        } else {
            setPasos((list) => [
                ...list,
                withKey({
                    ejercicio_id: ejercicio.id,
                    title: null,
                    detail: null,
                    demo: null,
                    seconds: 60,
                }),
            ]);
        }
    };

    const addFree = (rest = false) =>
        setPasos((list) => [
            ...list,
            withKey(
                rest
                    ? {
                          ejercicio_id: null,
                          title: 'Descanso',
                          detail: 'Respira y suelta el cuerpo.',
                          demo: 'respirar',
                          seconds: 30,
                      }
                    : {
                          ejercicio_id: null,
                          title: '',
                          detail: '',
                          demo: null,
                          seconds: 60,
                      },
            ),
        ]);

    const save = () => {
        setFormError('');
        setSaving(true);
        savingRef.current = true;
        const current = snapshot(title, description, pasos);

        router.put(
            `/retos/editor/sesiones/${sesion.id}`,
            {
                title,
                description: description.trim() || null,
                pasos: pasos.map(({ key: _key, ...p }) => p),
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: (page) => {
                    // Un error de la sesión (ej. publicada sin pasos) llega como flash.
                    if (!(page.props.flash as { error?: string }).error) {
                        setSaved(current);
                    }
                },
                onError: (errors: Record<string, string>) => {
                    const [field, message] = Object.entries(errors)[0] ?? [];
                    const n = field?.match(/^pasos\.(\d+)\./);
                    setFormError(
                        n
                            ? `Paso ${Number(n[1]) + 1}: ${message}`
                            : (message ?? 'Error al guardar'),
                    );
                },
                onFinish: () => {
                    setSaving(false);
                    savingRef.current = false;
                },
            },
        );
    };

    const setStatus = (status: SesionStatus) =>
        router.post(
            `/retos/editor/sesiones/${sesion.id}/estado`,
            { status },
            { preserveScroll: true },
        );

    const removePaso = async (p: PasoEditable) => {
        const name = p.ejercicio_id
            ? byId.get(p.ejercicio_id)?.name
            : p.title || 'este paso';
        const ok = await confirm({
            title: `¿Quitar «${name}» de la sesión?`,
            description: 'El ejercicio sigue en el catálogo.',
            confirmLabel: 'Quitar',
            destructive: true,
        });

        if (ok) {
            setPasos((list) => list.filter((x) => x.key !== p.key));
        }
    };

    const GrupoIcon = categoryIcon(sesion.grupo.category, sesion.grupo.icon);

    return (
        <RetosLayout
            title="Editor"
            description="Los grupos, las sesiones y los ejercicios de Entrenar."
            pendingReviews={pending_reviews}
            className="space-y-6"
        >
            <EditorNav />

            <Link
                href={`/retos/editor/grupos/${sesion.grupo.id}`}
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="h-4 w-4" />
                <GrupoIcon className="h-4 w-4" />
                {sesion.grupo.title}
            </Link>

            <FlashMessage />

            {/* Datos de la sesión y su estado */}
            <div className="space-y-4 panel p-5">
                <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={sesion.status} />
                    <span className="text-sm text-muted-foreground">
                        {sesion.status === 'published'
                            ? 'Toca en el sorteo diario.'
                            : sesion.status === 'draft'
                              ? 'No toca en el sorteo hasta publicarla.'
                              : 'Archivada: no toca en el sorteo.'}
                        {sesion.entrenamientos > 0 &&
                            ` Entrenada ${sesion.entrenamientos} ${sesion.entrenamientos === 1 ? 'vez' : 'veces'}.`}
                    </span>
                    <div className="ml-auto flex flex-wrap gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            className="gap-2"
                            disabled={dirty || pasos.length === 0}
                            title={
                                dirty
                                    ? 'Guarda los cambios antes de probarla'
                                    : undefined
                            }
                            onClick={() =>
                                router.visit(
                                    `/retos/editor/sesiones/${sesion.id}/probar`,
                                )
                            }
                        >
                            <Play className="h-4 w-4" />
                            Probar
                        </Button>
                        {sesion.status === 'published' ? (
                            <Button
                                variant="ghost"
                                size="sm"
                                disabled={dirty}
                                onClick={() => setStatus('draft')}
                            >
                                Pasar a borrador
                            </Button>
                        ) : (
                            <Button
                                size="sm"
                                disabled={dirty || pasos.length === 0}
                                title={
                                    dirty
                                        ? 'Guarda los cambios antes de publicarla'
                                        : undefined
                                }
                                onClick={() => setStatus('published')}
                            >
                                Publicar
                            </Button>
                        )}
                    </div>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="sesion-title">Nombre *</Label>
                    <Input
                        id="sesion-title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        maxLength={255}
                        className="font-serif text-lg"
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="sesion-description">
                        Descripción (opcional)
                    </Label>
                    <Textarea
                        id="sesion-description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={2}
                        maxLength={1000}
                        placeholder="Se muestra antes de empezar."
                    />
                </div>
            </div>

            {/* Pasos */}
            <section className="space-y-3">
                <div className="flex flex-wrap items-end justify-between gap-2">
                    <SectionTitle className="mb-0">Pasos</SectionTitle>
                    <p
                        className={cn(
                            'flex items-center gap-1.5 text-sm',
                            outOfRange
                                ? 'text-amber-400'
                                : 'text-muted-foreground',
                        )}
                    >
                        {outOfRange && <AlertTriangle className="h-4 w-4" />}
                        {pasos.length} {pasos.length === 1 ? 'paso' : 'pasos'} ·{' '}
                        <span className="font-mono tabular-nums">
                            {formatClock(total)}
                        </span>{' '}
                        en total
                        {outOfRange &&
                            ` (lo recomendado: de ${SESION_MINUTOS.min} a ${SESION_MINUTOS.max} min)`}
                    </p>
                </div>

                {pasos.length === 0 ? (
                    <EmptyState icon={ListPlus}>
                        Todavía no tiene pasos. Agrega ejercicios del catálogo o
                        pasos libres (calentamiento, estiramiento de cierre…).
                    </EmptyState>
                ) : (
                    <ol className="space-y-3">
                        {pasos.map((p, i) => (
                            <PasoRow
                                key={p.key}
                                paso={p}
                                index={i}
                                count={pasos.length}
                                ejercicio={
                                    p.ejercicio_id
                                        ? (byId.get(p.ejercicio_id) ?? null)
                                        : null
                                }
                                demoLabels={demoLabels}
                                onChange={(changes) => update(p.key, changes)}
                                onMove={(delta) => move(i, delta)}
                                onRemove={() => void removePaso(p)}
                                onReplace={() => openPicker(p.key)}
                            />
                        ))}
                    </ol>
                )}

                <div className="flex flex-wrap gap-2">
                    <Button className="gap-2" onClick={() => openPicker(null)}>
                        <Dumbbell className="h-4 w-4" />
                        Agregar ejercicio
                    </Button>
                    <Button
                        variant="outline"
                        className="gap-2"
                        onClick={() => addFree()}
                    >
                        <ListPlus className="h-4 w-4" />
                        Agregar paso libre
                    </Button>
                    <Button
                        variant="outline"
                        className="gap-2"
                        onClick={() => addFree(true)}
                    >
                        <Coffee className="h-4 w-4" />
                        Agregar descanso
                    </Button>
                </div>
            </section>

            {/* Guardar: siempre a mano al pie de la pantalla */}
            <div className="sticky bottom-0 z-10 -mx-4 border-t border-border bg-background/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-t-xl sm:border-x">
                <FormError message={formError} className="mb-2" />
                <div className="flex items-center justify-end gap-3">
                    <span
                        className={cn(
                            'mr-auto text-sm',
                            dirty ? 'text-amber-400' : 'text-muted-foreground',
                        )}
                    >
                        {dirty ? 'Cambios sin guardar' : 'Todo guardado'}
                    </span>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            save();
                        }}
                    >
                        <SubmitButton processing={saving} disabled={!dirty}>
                            <Save className="h-4 w-4" />
                            Guardar cambios
                        </SubmitButton>
                    </form>
                </div>
            </div>

            <EjercicioPicker
                key={pickerKey}
                open={picking !== null}
                onOpenChange={(open) => !open && setPicking(null)}
                ejercicios={ejercicios}
                onPick={pick}
            />
        </RetosLayout>
    );
}

/** Un paso de la sesión: ejercicio del catálogo o paso libre. */
function PasoRow({
    paso,
    index,
    count,
    ejercicio,
    demoLabels,
    onChange,
    onMove,
    onRemove,
    onReplace,
}: {
    paso: PasoEditable;
    index: number;
    count: number;
    ejercicio: EjercicioCatalogo | null;
    demoLabels: Map<string, string[]>;
    onChange: (changes: Partial<PasoEditable>) => void;
    onMove: (delta: number) => void;
    onRemove: () => void;
    onReplace: () => void;
}) {
    const free = paso.ejercicio_id === null;
    const [ownText, setOwnText] = useState(!free && !!paso.detail);
    const [pickingDemo, setPickingDemo] = useState(false);
    const demo = demoFor(free ? paso.demo : ejercicio?.demo);
    const id = `paso-${paso.key}`;

    return (
        <li className="panel p-3 sm:p-4">
            <div className="flex gap-3">
                <button
                    type="button"
                    onClick={() => (free ? setPickingDemo(true) : onReplace())}
                    title={free ? 'Elegir animación' : 'Cambiar ejercicio'}
                    className="flex h-16 w-20 shrink-0 cursor-pointer items-center justify-center rounded-md bg-background/40 sm:h-20 sm:w-28"
                >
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
                            className="h-6 w-6 text-muted-foreground"
                        />
                    )}
                </button>

                <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                        {/* En el celular, el nombre va en su línea y abajo la duración. */}
                        <div className="flex w-full items-center gap-2 sm:w-auto sm:min-w-0 sm:flex-1">
                            <span className="text-xs font-medium text-muted-foreground">
                                {index + 1}.
                            </span>
                            {free ? (
                                <Input
                                    aria-label={`Título del paso ${index + 1}`}
                                    value={paso.title ?? ''}
                                    onChange={(e) =>
                                        onChange({ title: e.target.value })
                                    }
                                    maxLength={120}
                                    placeholder="Título, ej.: Calentamiento"
                                    className="h-8 min-w-0 flex-1"
                                />
                            ) : (
                                <span className="min-w-0 flex-1 font-medium">
                                    {ejercicio?.name ?? 'Ejercicio eliminado'}
                                </span>
                            )}
                        </div>
                        <Label htmlFor={`${id}-dur`} className="sr-only">
                            Duración del paso {index + 1}
                        </Label>
                        <DurationInput
                            id={`${id}-dur`}
                            value={paso.seconds}
                            onChange={(seconds) => onChange({ seconds })}
                            className="h-8"
                        />
                        <div className="ml-auto flex items-center sm:ml-0">
                            <IconButton
                                icon={ChevronUp}
                                label="Subir"
                                size="sm"
                                disabled={index === 0}
                                onClick={() => onMove(-1)}
                            />
                            <IconButton
                                icon={ChevronDown}
                                label="Bajar"
                                size="sm"
                                disabled={index === count - 1}
                                onClick={() => onMove(1)}
                            />
                            <IconButton
                                icon={Trash2}
                                label="Quitar de la sesión"
                                size="sm"
                                tone="destructive"
                                onClick={onRemove}
                            />
                        </div>
                    </div>

                    {free ? (
                        <>
                            <Textarea
                                aria-label={`Texto del paso ${index + 1}`}
                                value={paso.detail ?? ''}
                                onChange={(e) =>
                                    onChange({ detail: e.target.value })
                                }
                                rows={2}
                                maxLength={2000}
                                placeholder="Qué se hace, ej.: Trote suave en el puesto y balanceos de brazos."
                            />
                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                <span>
                                    Paso libre ·{' '}
                                    {paso.demo
                                        ? `Animación: ${demoLabels.get(paso.demo)?.[0] ?? demoSlugLabel(paso.demo)}`
                                        : 'Sin animación'}
                                </span>
                                <button
                                    type="button"
                                    className="cursor-pointer text-primary hover:underline"
                                    onClick={() => setPickingDemo(true)}
                                >
                                    {paso.demo ? 'Cambiar' : 'Elegir animación'}
                                </button>
                                {paso.demo && (
                                    <button
                                        type="button"
                                        className="cursor-pointer hover:text-foreground hover:underline"
                                        onClick={() => onChange({ demo: null })}
                                    >
                                        Quitar
                                    </button>
                                )}
                            </div>
                        </>
                    ) : ownText ? (
                        <div className="space-y-1">
                            <Textarea
                                aria-label={`Indicaciones para esta sesión, paso ${index + 1}`}
                                value={paso.detail ?? ''}
                                onChange={(e) =>
                                    onChange({ detail: e.target.value })
                                }
                                rows={2}
                                maxLength={2000}
                                placeholder={ejercicio?.instructions}
                            />
                            <div className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                                <span>
                                    Indicaciones para esta sesión: reemplazan
                                    las del ejercicio.
                                </span>
                                <button
                                    type="button"
                                    className="cursor-pointer text-primary hover:underline"
                                    onClick={() => {
                                        onChange({ detail: null });
                                        setOwnText(false);
                                    }}
                                >
                                    Usar las del ejercicio
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-1">
                            <p className="line-clamp-2 text-sm text-muted-foreground">
                                {ejercicio?.instructions}
                            </p>
                            <div className="flex flex-wrap gap-x-3 text-xs">
                                <button
                                    type="button"
                                    className="cursor-pointer text-primary hover:underline"
                                    onClick={() => {
                                        onChange({
                                            detail:
                                                ejercicio?.instructions ?? '',
                                        });
                                        setOwnText(true);
                                    }}
                                >
                                    Escribir indicaciones para esta sesión
                                </button>
                                <button
                                    type="button"
                                    className="inline-flex cursor-pointer items-center gap-1 text-muted-foreground hover:text-foreground hover:underline"
                                    onClick={onReplace}
                                >
                                    <RefreshCw className="h-3 w-3" />
                                    Cambiar ejercicio
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {free && (
                <DemoPicker
                    open={pickingDemo}
                    onOpenChange={setPickingDemo}
                    value={paso.demo}
                    onChange={(name) => onChange({ demo: name })}
                    labels={demoLabels}
                />
            )}
        </li>
    );
}
