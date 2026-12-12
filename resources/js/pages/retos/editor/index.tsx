import { Link, router } from '@inertiajs/react';
import {
    Archive,
    ArchiveRestore,
    ChevronDown,
    ChevronUp,
    LayoutList,
    Pencil,
    Plus,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { useConfirm } from '@/components/confirm-dialog';
import { EmptyState } from '@/components/empty-state';
import { FlashMessage } from '@/components/flash-message';
import { IconButton } from '@/components/icon-button';
import { EditorNav } from '@/components/retos/editor/editor-nav';
import { GrupoFormDialog } from '@/components/retos/editor/grupo-form-dialog';
import { IconBadge } from '@/components/retos/reto-icon';
import { RetosLayout } from '@/components/retos/retos-layout';
import { Button } from '@/components/ui/button';
import { categoryIcon } from '@/lib/icons';
import { categoryLabel, formatMinutes } from '@/lib/retos';
import { cn } from '@/lib/utils';
import type { GrupoEditable } from '@/types/editor';

type Grupo = GrupoEditable & {
    sesiones: { published: number; draft: number; archived: number };
    minutes: number;
};

interface Props {
    grupos: Grupo[];
    pending_reviews: number;
}

/** Editor de Entrenar: los grupos (permiso `retos.editar`). */
export default function EditorPage({ grupos, pending_reviews }: Props) {
    const { confirm } = useConfirm();
    const [formOpen, setFormOpen] = useState(false);
    const [formKey, setFormKey] = useState(0);
    const [editing, setEditing] = useState<GrupoEditable | null>(null);

    const openForm = (grupo: GrupoEditable | null) => {
        setEditing(grupo);
        setFormKey((k) => k + 1);
        setFormOpen(true);
    };

    const post = (url: string, data: Record<string, string> = {}) =>
        router.post(url, data, { preserveScroll: true });

    const archive = async (grupo: Grupo) => {
        const ok = await confirm({
            title: `¿Archivar «${grupo.title}»?`,
            description:
                'Deja de ofrecerse en Entrenar. Quien lo tenga en curso puede terminar su semana, y las medallas ganadas se conservan. Se puede volver a ofrecer cuando quieras.',
            confirmLabel: 'Archivar',
        });

        if (ok) {
            post(`/retos/editor/grupos/${grupo.id}/archivar`);
        }
    };

    const destroy = async (grupo: Grupo) => {
        const ok = await confirm({
            title: `¿Eliminar «${grupo.title}»?`,
            description:
                'Se borran el grupo y todas sus sesiones. Esta acción no se puede deshacer.',
            confirmLabel: 'Eliminar',
            destructive: true,
        });

        if (ok) {
            router.delete(`/retos/editor/grupos/${grupo.id}`, {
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
            <FlashMessage />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                    Cada grupo es un reto semanal. Cada día toca una de sus
                    sesiones publicadas, al azar.
                </p>
                <Button className="gap-2" onClick={() => openForm(null)}>
                    <Plus className="h-4 w-4" />
                    Nuevo grupo
                </Button>
            </div>

            {grupos.length === 0 ? (
                <EmptyState icon={LayoutList}>
                    Todavía no hay grupos.
                </EmptyState>
            ) : (
                <ul className="space-y-3">
                    {grupos.map((g, i) => (
                        <li
                            key={g.id}
                            className={cn(
                                'flex flex-col gap-3 panel p-4 sm:flex-row sm:items-center',
                                g.archived && 'opacity-70',
                            )}
                        >
                            <Link
                                href={`/retos/editor/grupos/${g.id}`}
                                className="flex min-w-0 flex-1 items-center gap-4"
                            >
                                <IconBadge
                                    icon={categoryIcon(g.category, g.icon)}
                                />
                                <div className="min-w-0">
                                    <p className="text-xs font-medium tracking-wide text-primary uppercase">
                                        {categoryLabel(g.category)}
                                        {g.archived && ' · Archivado'}
                                    </p>
                                    <h3 className="font-serif text-lg font-semibold text-foreground hover:underline">
                                        {g.title}
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        {sesionesTexto(g)}
                                        {g.minutes > 0 &&
                                            ` · unos ${formatMinutes(g.minutes)}`}
                                    </p>
                                </div>
                            </Link>
                            <div className="flex shrink-0 flex-wrap items-center gap-1">
                                <IconButton
                                    icon={ChevronUp}
                                    label="Subir"
                                    disabled={i === 0}
                                    onClick={() =>
                                        post(
                                            `/retos/editor/grupos/${g.id}/mover`,
                                            { direction: 'up' },
                                        )
                                    }
                                />
                                <IconButton
                                    icon={ChevronDown}
                                    label="Bajar"
                                    disabled={i === grupos.length - 1}
                                    onClick={() =>
                                        post(
                                            `/retos/editor/grupos/${g.id}/mover`,
                                            { direction: 'down' },
                                        )
                                    }
                                />
                                <IconButton
                                    icon={Pencil}
                                    label="Editar grupo"
                                    onClick={() => openForm(g)}
                                />
                                {g.archived ? (
                                    <IconButton
                                        icon={ArchiveRestore}
                                        label="Volver a ofrecer"
                                        onClick={() =>
                                            post(
                                                `/retos/editor/grupos/${g.id}/restaurar`,
                                            )
                                        }
                                    />
                                ) : (
                                    <IconButton
                                        icon={Archive}
                                        label="Archivar"
                                        onClick={() => void archive(g)}
                                    />
                                )}
                                {g.semanas === 0 && (
                                    <IconButton
                                        icon={Trash2}
                                        label="Eliminar"
                                        tone="destructive"
                                        onClick={() => void destroy(g)}
                                    />
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            <GrupoFormDialog
                key={formKey}
                open={formOpen}
                onOpenChange={setFormOpen}
                editing={editing}
            />
        </RetosLayout>
    );
}

function sesionesTexto(g: Grupo): string {
    const { published, draft } = g.sesiones;
    const parts = [
        published === 1
            ? '1 sesión publicada'
            : `${published} sesiones publicadas`,
    ];

    if (draft > 0) {
        parts.push(draft === 1 ? '1 borrador' : `${draft} borradores`);
    }

    if (published === 0 && !g.archived) {
        parts.push('todavía no se ofrece');
    }

    return parts.join(' · ');
}
