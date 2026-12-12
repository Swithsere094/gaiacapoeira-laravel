import { router } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { FormActions } from '@/components/form-actions';
import { FormError } from '@/components/form-error';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { SKILL_ICONS, categoryIcon } from '@/lib/icons';
import { GROUP_TYPES } from '@/lib/retos';
import { cn } from '@/lib/utils';
import type { GrupoEditable, GrupoTipo } from '@/types/editor';

function formFrom(grupo: GrupoEditable | null) {
    return {
        title: grupo?.title ?? '',
        tipo: grupo?.tipo ?? ('movilidad' as GrupoTipo),
        // Sin ícono propio: el que se ve hoy por su categoría.
        icon: grupo?.icon ?? null,
        description: grupo?.description ?? '',
    };
}

/**
 * Crear o editar un grupo de Entrenar. Arranca con los datos del grupo (o
 * vacío): quien lo usa le cambia el `key` en cada apertura.
 */
export function GrupoFormDialog({
    open,
    onOpenChange,
    editing,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editing: GrupoEditable | null;
}) {
    const [form, setForm] = useState(() => formFrom(editing));
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');
    const Current = categoryIcon(editing?.category, form.icon);

    const handleSave = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setFormError('');
        setSaving(true);

        const payload = {
            ...form,
            description: form.description.trim() || null,
        };
        const options = {
            preserveScroll: true,
            onSuccess: () => onOpenChange(false),
            onError: (errors: Record<string, string>) =>
                setFormError(Object.values(errors)[0] ?? 'Error al guardar'),
            onFinish: () => setSaving(false),
        };

        if (editing) {
            router.put(`/retos/editor/grupos/${editing.id}`, payload, options);
        } else {
            router.post('/retos/editor/grupos', payload, options);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>
                        {editing ? 'Editar grupo' : 'Nuevo grupo'}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSave} className="mt-2 space-y-5">
                    <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
                        <div className="space-y-2">
                            <Label htmlFor="grupo-title">Nombre *</Label>
                            <Input
                                id="grupo-title"
                                value={form.title}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        title: e.target.value,
                                    }))
                                }
                                required
                                maxLength={120}
                                disabled={saving}
                                placeholder="Ej.: Resistencia para la roda"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="grupo-tipo">Tipo *</Label>
                            <Select
                                value={form.tipo}
                                onValueChange={(v) =>
                                    setForm((f) => ({
                                        ...f,
                                        tipo: v as GrupoTipo,
                                    }))
                                }
                                disabled={saving}
                            >
                                <SelectTrigger id="grupo-tipo">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.entries(GROUP_TYPES).map(
                                        ([key, label]) => (
                                            <SelectItem key={key} value={key}>
                                                {key === 'otro'
                                                    ? 'Otro'
                                                    : label}
                                            </SelectItem>
                                        ),
                                    )}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <fieldset className="space-y-2">
                        <legend className="text-sm font-medium">Ícono</legend>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-primary/40 bg-primary/10">
                                <Current className="h-5 w-5 text-primary" />
                            </span>
                            Así se ve en las tarjetas y en las medallas.
                        </div>
                        <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10">
                            {Object.entries(SKILL_ICONS).map(([name, Icon]) => (
                                <button
                                    key={name}
                                    type="button"
                                    title={name}
                                    aria-label={`Ícono ${name}`}
                                    aria-pressed={form.icon === name}
                                    onClick={() =>
                                        setForm((f) => ({ ...f, icon: name }))
                                    }
                                    disabled={saving}
                                    className={cn(
                                        'flex aspect-square cursor-pointer items-center justify-center rounded-md border transition-colors',
                                        form.icon === name
                                            ? 'border-primary bg-primary/15 text-primary'
                                            : 'border-border text-muted-foreground hover:text-foreground',
                                    )}
                                >
                                    <Icon className="h-4 w-4" />
                                </button>
                            ))}
                        </div>
                    </fieldset>

                    <div className="space-y-2">
                        <Label htmlFor="grupo-description">
                            Descripción (opcional)
                        </Label>
                        <Textarea
                            id="grupo-description"
                            value={form.description}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    description: e.target.value,
                                }))
                            }
                            rows={3}
                            maxLength={1000}
                            disabled={saving}
                            placeholder="Ej.: Aguantar el ritmo de una roda larga sin perder la técnica."
                        />
                    </div>

                    <FormError message={formError} />

                    <FormActions
                        onCancel={() => onOpenChange(false)}
                        processing={saving}
                    >
                        {editing ? 'Guardar cambios' : 'Crear grupo'}
                    </FormActions>
                </form>
            </DialogContent>
        </Dialog>
    );
}
