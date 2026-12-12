import { Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    Archive,
    ArchiveRestore,
    ArrowLeft,
    ChevronDown,
    ChevronUp,
    Copy,
    FileText,
    Pencil,
    Play,
    Plus,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useConfirm } from '@/components/confirm-dialog';
import { EmptyState } from '@/components/empty-state';
import { FlashMessage } from '@/components/flash-message';
import { FormActions } from '@/components/form-actions';
import { FormError } from '@/components/form-error';
import { SectionTitle } from '@/components/headings';
import { IconButton } from '@/components/icon-button';
import { EditorNav } from '@/components/retos/editor/editor-nav';
import { GrupoFormDialog } from '@/components/retos/editor/grupo-form-dialog';
import { StatusBadge } from '@/components/retos/editor/status-badge';
import { IconBadge } from '@/components/retos/reto-icon';
import { RetosLayout } from '@/components/retos/retos-layout';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { categoryIcon } from '@/lib/icons';
import { categoryLabel } from '@/lib/retos';
import { cn } from '@/lib/utils';
import { SESION_MINUTOS } from '@/types/editor';
import type { GrupoEditable, SesionStatus } from '@/types/editor';

interface SesionResumen {
    id: string;
    title: string;
    description: string | null;
    status: SesionStatus;
    minutes: number;
    pasos: number;
    /** Entrenamientos completados (con alguno no se elimina: se archiva). */
    entrenamientos: number;
}

interface Props {
    grupo: GrupoEditable;
    sesiones: SesionResumen[];
    pending_reviews: number;
}

/** Un grupo de Entrenar y su pool de sesiones (permiso `retos.editar`). */
export default function GrupoPage({ grupo, sesiones, pending_reviews }: Props) {
    const { confirm } = useConfirm();
    const [editOpen, setEditOpen] = useState(false);
    const [editKey, setEditKey] = useState(0);
    const [newOpen, setNewOpen] = useState(false);
    const [newKey, setNewKey] = useState(0);
    const publicadas = sesiones.filter((s) => s.status === 'published');

    const post = (url: string, data: Record<string, string> = {}) =>
        router.post(url, data, { preserveScroll: true });

    const setStatus = (s: SesionResumen, status: SesionStatus) =>
        post(`/retos/editor/sesiones/${s.id}/estado`, { status });

    const destroy = async (s: SesionResumen) => {
        const ok = await confirm({
            title: `¿Eliminar «${s.title}»?`,
            description: 'Esta acción no se puede deshacer.',
            confirmLabel: 'Eliminar',
            destructive: true,
        });

        if (ok) {
            router.delete(`/retos/editor/sesiones/${s.id}`, {
                preserveScroll: true,
            });
        }
    };

    return (
        <RetosLayout
            title="Editor"
            description="Los grupos, las sesiones y los ejercicios de Entrenar."
            pendingReviews={pending_reviews}
            className="space-y-6"
        >
            <EditorNav />

            <Link
                href="/retos/editor"
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="h-4 w-4" />
                Todos los grupos
            </Link>

            <FlashMessage />

            <div className="flex flex-col gap-4 panel p-5 sm:flex-row sm:items-start">
                <IconBadge icon={categoryIcon(grupo.category, grupo.icon)} />
                <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium tracking-wide text-primary uppercase">
                        {categoryLabel(grupo.category)}
                        {grupo.archived && ' · Archivado'}
                    </p>
                    <h2 className="font-serif text-2xl font-bold text-foreground">
                        {grupo.title}
                    </h2>
                    {grupo.description && (
                        <p className="mt-1 text-muted-foreground">
                            {grupo.description}
                        </p>
                    )}
                </div>
                <Button
                    variant="outline"
                    className="gap-2"
                    onClick={() => {
                        setEditKey((k) => k + 1);
                        setEditOpen(true);
                    }}
                >
                    <Pencil className="h-4 w-4" />
                    Editar grupo
                </Button>
            </div>

            <section className="space-y-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <SectionTitle className="mb-0">Sesiones</SectionTitle>
                        <p className="text-sm text-muted-foreground">
                            Cada día toca una de las publicadas, al azar.
                            {publicadas.length === 0 &&
                                ' Sin ninguna publicada, el grupo no se ofrece.'}
                            {publicadas.length === 1 &&
                                ' Con una sola, toca siempre la misma.'}
                        </p>
                    </div>
                    <Button
                        className="gap-2"
                        onClick={() => {
                            setNewKey((k) => k + 1);
                            setNewOpen(true);
                        }}
                    >
                        <Plus className="h-4 w-4" />
                        Nueva sesión
                    </Button>
                </div>

                {sesiones.length === 0 ? (
                    <EmptyState icon={FileText}>
                        Este grupo todavía no tiene sesiones.
                    </EmptyState>
                ) : (
                    <ul className="space-y-3">
                        {sesiones.map((s, i) => (
                            <li
                                key={s.id}
                                className={cn(
                                    'flex flex-col gap-3 panel p-4 lg:flex-row lg:items-center',
                                    s.status === 'archived' && 'opacity-70',
                                )}
                            >
                                <Link
                                    href={`/retos/editor/sesiones/${s.id}`}
                                    className="min-w-0 flex-1"
                                >
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="font-medium text-foreground hover:underline">
                                            {s.title}
                                        </h3>
                                        <StatusBadge status={s.status} />
                                    </div>
                                    <p className="mt-0.5 flex flex-wrap items-center gap-x-1 text-sm text-muted-foreground">
                                        {s.pasos}{' '}
                                        {s.pasos === 1 ? 'paso' : 'pasos'} ·{' '}
                                        {formatDuracion(s.minutes)}
                                        {s.pasos > 0 &&
                                            (s.minutes < SESION_MINUTOS.min ||
                                                s.minutes >
                                                    SESION_MINUTOS.max) && (
                                                <span className="inline-flex items-center gap-1 text-amber-400">
                                                    <AlertTriangle className="h-3.5 w-3.5" />
                                                    fuera de{' '}
                                                    {SESION_MINUTOS.min} a{' '}
                                                    {SESION_MINUTOS.max} min
                                                </span>
                                            )}
                                        {s.entrenamientos > 0 &&
                                            ` · entrenada ${s.entrenamientos} ${s.entrenamientos === 1 ? 'vez' : 'veces'}`}
                                    </p>
                                </Link>
                                <div className="flex shrink-0 flex-wrap items-center gap-1">
                                    {s.status !== 'published' && (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            disabled={s.pasos === 0}
                                            title={
                                                s.pasos === 0
                                                    ? 'Agrega al menos un paso'
                                                    : undefined
                                            }
                                            onClick={() =>
                                                setStatus(s, 'published')
                                            }
                                        >
                                            Publicar
                                        </Button>
                                    )}
                                    {s.status === 'published' && (
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() =>
                                                setStatus(s, 'draft')
                                            }
                                        >
                                            Pasar a borrador
                                        </Button>
                                    )}
                                    <IconButton
                                        icon={Pencil}
                                        label="Editar sesión"
                                        onClick={() =>
                                            router.visit(
                                                `/retos/editor/sesiones/${s.id}`,
                                            )
                                        }
                                    />
                                    <IconButton
                                        icon={Play}
                                        label="Probar"
                                        disabled={s.pasos === 0}
                                        onClick={() =>
                                            router.visit(
                                                `/retos/editor/sesiones/${s.id}/probar`,
                                            )
                                        }
                                    />
                                    <IconButton
                                        icon={Copy}
                                        label="Duplicar"
                                        onClick={() =>
                                            post(
                                                `/retos/editor/sesiones/${s.id}/duplicar`,
                                            )
                                        }
                                    />
                                    <IconButton
                                        icon={ChevronUp}
                                        label="Subir"
                                        disabled={i === 0}
                                        onClick={() =>
                                            post(
                                                `/retos/editor/sesiones/${s.id}/mover`,
                                                { direction: 'up' },
                                            )
                                        }
                                    />
                                    <IconButton
                                        icon={ChevronDown}
                                        label="Bajar"
                                        disabled={i === sesiones.length - 1}
                                        onClick={() =>
                                            post(
                                                `/retos/editor/sesiones/${s.id}/mover`,
                                                { direction: 'down' },
                                            )
                                        }
                                    />
                                    {s.status === 'archived' ? (
                                        <IconButton
                                            icon={ArchiveRestore}
                                            label="Sacar del archivo (queda en borrador)"
                                            onClick={() =>
                                                setStatus(s, 'draft')
                                            }
                                        />
                                    ) : (
                                        <IconButton
                                            icon={Archive}
                                            label="Archivar"
                                            onClick={() =>
                                                setStatus(s, 'archived')
                                            }
                                        />
                                    )}
                                    {s.entrenamientos === 0 && (
                                        <IconButton
                                            icon={Trash2}
                                            label="Eliminar"
                                            tone="destructive"
                                            onClick={() => void destroy(s)}
                                        />
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <GrupoFormDialog
                key={`grupo-${editKey}`}
                open={editOpen}
                onOpenChange={setEditOpen}
                editing={grupo}
            />
            <NuevaSesionDialog
                key={`nueva-${newKey}`}
                open={newOpen}
                onOpenChange={setNewOpen}
                grupoId={grupo.id}
            />
        </RetosLayout>
    );
}

function formatDuracion(minutes: number): string {
    if (minutes === 0) {
        return 'sin duración';
    }

    return `${Number.isInteger(minutes) ? minutes : minutes.toFixed(1).replace('.', ',')} min`;
}

/** Crear una sesión: nombre y descripción; los pasos se arman después. */
function NuevaSesionDialog({
    open,
    onOpenChange,
    grupoId,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    grupoId: string;
}) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');

    const handleSave = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSaving(true);
        router.post(
            `/retos/editor/grupos/${grupoId}/sesiones`,
            { title, description: description.trim() || null },
            {
                onError: (errors: Record<string, string>) =>
                    setFormError(
                        Object.values(errors)[0] ?? 'Error al guardar',
                    ),
                onFinish: () => setSaving(false),
            },
        );
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>Nueva sesión</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSave} className="mt-2 space-y-5">
                    <div className="space-y-2">
                        <Label htmlFor="sesion-title">Nombre *</Label>
                        <Input
                            id="sesion-title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            maxLength={255}
                            disabled={saving}
                            placeholder="Ej.: Caderas para la ginga"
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
                            rows={3}
                            maxLength={1000}
                            disabled={saving}
                            placeholder="Ej.: Caderas sueltas y fuertes, con el cuerpo apoyado."
                        />
                    </div>
                    <p className="text-sm text-muted-foreground">
                        Se crea como borrador: no toca en el sorteo hasta que la
                        publiques.
                    </p>
                    <FormError message={formError} />
                    <FormActions
                        onCancel={() => onOpenChange(false)}
                        processing={saving}
                    >
                        Crear sesión
                    </FormActions>
                </form>
            </DialogContent>
        </Dialog>
    );
}
