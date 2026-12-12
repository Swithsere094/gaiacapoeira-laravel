import { router } from '@inertiajs/react';
import { Clapperboard, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { FormActions } from '@/components/form-actions';
import { FormError } from '@/components/form-error';
import {
    DemoPicker,
    demoSlugLabel,
} from '@/components/retos/editor/demo-picker';
import { ExerciseDemo } from '@/components/retos/exercise-demo';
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
import { demoFor } from '@/lib/demos/library';
import { toEmbedUrl } from '@/lib/video-url';
import type { EjercicioEditable } from '@/types/editor';

function formFrom(ejercicio: EjercicioEditable | null) {
    return {
        name: ejercicio?.name ?? '',
        instructions: ejercicio?.instructions ?? '',
        easier: ejercicio?.easier ?? '',
        harder: ejercicio?.harder ?? '',
        demo: ejercicio?.demo ?? null,
        video_url: ejercicio?.video_url ?? '',
    };
}

/**
 * Crear o editar un ejercicio del catálogo. Arranca con los datos del
 * ejercicio (o vacío): quien lo usa le cambia el `key` en cada apertura.
 */
export function EjercicioFormDialog({
    open,
    onOpenChange,
    editing,
    demoLabels,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editing: EjercicioEditable | null;
    /** Qué ejercicios usan cada animación (para el selector). */
    demoLabels: Map<string, string[]>;
}) {
    const [form, setForm] = useState(() => formFrom(editing));
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');
    const [picking, setPicking] = useState(false);
    const demo = demoFor(form.demo);
    const embed = form.video_url.trim()
        ? toEmbedUrl(form.video_url.trim())
        : '';

    const set = (field: keyof ReturnType<typeof formFrom>, value: string) =>
        setForm((f) => ({ ...f, [field]: value }));

    const handleSave = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setFormError('');
        setSaving(true);

        const payload = {
            ...form,
            easier: form.easier.trim() || null,
            harder: form.harder.trim() || null,
            video_url: form.video_url.trim() || null,
        };
        const options = {
            preserveScroll: true,
            onSuccess: () => onOpenChange(false),
            onError: (errors: Record<string, string>) =>
                setFormError(Object.values(errors)[0] ?? 'Error al guardar'),
            onFinish: () => setSaving(false),
        };

        if (editing) {
            router.put(
                `/retos/editor/ejercicios/${editing.id}`,
                payload,
                options,
            );
        } else {
            router.post('/retos/editor/ejercicios', payload, options);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>
                        {editing ? 'Editar ejercicio' : 'Nuevo ejercicio'}
                    </DialogTitle>
                </DialogHeader>

                {editing && editing.usos.length > 1 && (
                    <p className="rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm">
                        Se usa en {editing.usos.length} sesiones: los cambios se
                        ven en todas.
                    </p>
                )}

                <form onSubmit={handleSave} className="mt-2 space-y-5">
                    <div className="space-y-2">
                        <Label htmlFor="ej-name">Nombre *</Label>
                        <Input
                            id="ej-name"
                            value={form.name}
                            onChange={(e) => set('name', e.target.value)}
                            required
                            maxLength={120}
                            disabled={saving}
                            placeholder="Ej.: Sentadilla"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Animación (opcional)</Label>
                        <div className="flex items-center gap-4">
                            <div className="flex h-28 w-36 shrink-0 items-center justify-center overflow-hidden panel bg-background/40">
                                {demo ? (
                                    <ExerciseDemo
                                        demo={demo}
                                        className="h-full w-auto"
                                        label={form.name}
                                    />
                                ) : (
                                    <Clapperboard
                                        aria-hidden="true"
                                        className="h-8 w-8 text-muted-foreground"
                                    />
                                )}
                            </div>
                            <div className="min-w-0 space-y-2">
                                <p className="text-sm text-muted-foreground">
                                    {form.demo
                                        ? (demoLabels.get(form.demo)?.[0] ??
                                          demoSlugLabel(form.demo))
                                        : 'Sin animación: se muestra el ícono del grupo.'}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPicking(true)}
                                        disabled={saving}
                                    >
                                        {form.demo
                                            ? 'Cambiar'
                                            : 'Elegir animación'}
                                    </Button>
                                    {form.demo && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="gap-1"
                                            onClick={() =>
                                                setForm((f) => ({
                                                    ...f,
                                                    demo: null,
                                                }))
                                            }
                                            disabled={saving}
                                        >
                                            <X className="h-4 w-4" />
                                            Quitar
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="ej-instructions">Instrucciones *</Label>
                        <Textarea
                            id="ej-instructions"
                            value={form.instructions}
                            onChange={(e) =>
                                set('instructions', e.target.value)
                            }
                            required
                            rows={4}
                            maxLength={2000}
                            disabled={saving}
                            placeholder="Ej.: Pies al ancho de los hombros, baja como si te sentaras…"
                        />
                        <p className="text-xs text-muted-foreground">
                            Cómo se hace. Las repeticiones o el tiempo de cada
                            sesión se pueden escribir en el paso.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="ej-easier">
                                Más fácil (opcional)
                            </Label>
                            <Textarea
                                id="ej-easier"
                                value={form.easier}
                                onChange={(e) => set('easier', e.target.value)}
                                rows={2}
                                maxLength={500}
                                disabled={saving}
                                placeholder="Ej.: con las rodillas apoyadas."
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="ej-harder">
                                Más difícil (opcional)
                            </Label>
                            <Textarea
                                id="ej-harder"
                                value={form.harder}
                                onChange={(e) => set('harder', e.target.value)}
                                rows={2}
                                maxLength={500}
                                disabled={saving}
                                placeholder="Ej.: 3 s de pausa abajo."
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="ej-video">
                            Video de YouTube o Vimeo (opcional)
                        </Label>
                        <Input
                            id="ej-video"
                            type="url"
                            value={form.video_url}
                            onChange={(e) => set('video_url', e.target.value)}
                            maxLength={500}
                            disabled={saving}
                            placeholder="Ej.: https://youtu.be/…"
                        />
                        {form.video_url.trim() && !embed && (
                            <p className="text-xs text-destructive">
                                No se reconoce como un video de YouTube o Vimeo.
                            </p>
                        )}
                        {embed && (
                            <div className="aspect-video overflow-hidden rounded-lg border border-border">
                                <iframe
                                    src={embed}
                                    title={`Video: ${form.name}`}
                                    className="h-full w-full"
                                    allow="encrypted-media; picture-in-picture"
                                    allowFullScreen
                                    loading="lazy"
                                />
                            </div>
                        )}
                    </div>

                    <FormError message={formError} />

                    <FormActions
                        onCancel={() => onOpenChange(false)}
                        processing={saving}
                    >
                        {editing ? 'Guardar cambios' : 'Crear ejercicio'}
                    </FormActions>
                </form>

                <DemoPicker
                    open={picking}
                    onOpenChange={setPicking}
                    value={form.demo}
                    onChange={(name) => setForm((f) => ({ ...f, demo: name }))}
                    labels={demoLabels}
                />
            </DialogContent>
        </Dialog>
    );
}
