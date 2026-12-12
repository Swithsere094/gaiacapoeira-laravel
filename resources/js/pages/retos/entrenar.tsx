import { router } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    Circle,
    FastForward,
    Loader2,
    Pause,
    Play,
    PlayCircle,
    Trophy,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useConfirm } from '@/components/confirm-dialog';
import { FlashMessage } from '@/components/flash-message';
import { PageLayout } from '@/components/page-layout';
import { retoContext } from '@/components/retos/active-week-card';
import { ExerciseDemo } from '@/components/retos/exercise-demo';
import { ProgressRing } from '@/components/retos/progress-ring';
import { VideoDialog } from '@/components/retos/video-dialog';
import { Button } from '@/components/ui/button';
import { demoFor } from '@/lib/demos/library';
import { categoryIcon, skillIcon } from '@/lib/icons';
import { WEEK_DAYS, formatClock, formatMinutes, weekStatus } from '@/lib/retos';
import type {
    Paso,
    RetoResumen,
    RetosDemoState,
    SemanaActiva,
} from '@/lib/retos';
import { cn } from '@/lib/utils';

interface Session {
    id: string;
    started_at: string;
    /** Lo que exige el servidor (más corto con el cronómetro rápido). */
    duration_seconds: number;
}

interface Props {
    reto: RetoResumen & { steps: Paso[] };
    /** En Entrenar, la sesión del día (null en los retos del árbol). */
    sesion: { title: string; description: string | null } | null;
    semana: SemanaActiva | null;
    session: Session | null;
    /** Hora del servidor al armar la página (para no depender del reloj del celular). */
    server_now: string;
    /** Controles de prueba (null si no es admin). */
    demo: RetosDemoState | null;
    /**
     * "Probar" desde el editor: el reloj corre solo en el navegador, no se
     * guarda nada y se pueden saltar pasos.
     */
    preview?: { back: string } | null;
}

/** Pitido corto y vibración al cambiar de paso. */
function signal() {
    try {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 880;
        gain.gain.value = 0.15;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
        osc.onended = () => void ctx.close();
    } catch {
        // Sin audio: no pasa nada.
    }

    navigator.vibrate?.(200);
}

/** Mantiene la pantalla encendida mientras `active` (si el navegador lo permite). */
function useWakeLock(active: boolean) {
    useEffect(() => {
        if (!active || !('wakeLock' in navigator)) {
            return;
        }

        let lock: WakeLockSentinel | null = null;
        let cancelled = false;

        navigator.wakeLock
            .request('screen')
            .then((l) => {
                if (cancelled) {
                    void l.release();
                } else {
                    lock = l;
                }
            })
            .catch(() => {
                // Sin permiso o sin soporte: la pantalla se apaga como siempre.
            });

        return () => {
            cancelled = true;
            void lock?.release();
        };
    }, [active]);
}

/**
 * Reloj de la sesión: segundos transcurridos desde que empezó, descontando
 * las pausas. Al volver a la página, retoma desde la hora del servidor.
 */
function useSessionClock(session: Session | null, serverNow: string) {
    const [start] = useState(() =>
        session
            ? Date.now() -
              Math.max(
                  0,
                  Date.parse(serverNow) - Date.parse(session.started_at),
              )
            : 0,
    );
    const [now, setNow] = useState(() => Date.now());
    const [pausedSince, setPausedSince] = useState<number | null>(null);
    const [pausedTotal, setPausedTotal] = useState(0);

    useEffect(() => {
        if (!session) {
            return;
        }

        const id = window.setInterval(() => setNow(Date.now()), 250);

        return () => window.clearInterval(id);
    }, [session]);

    const elapsed = session
        ? Math.max(0, ((pausedSince ?? now) - start - pausedTotal) / 1000)
        : 0;

    /** Adelantar el reloj (saltar un paso, en el modo prueba). */
    const skip = (seconds: number) => setPausedTotal((t) => t - seconds * 1000);

    const togglePause = () => {
        if (pausedSince === null) {
            setPausedSince(Date.now());
        } else {
            setPausedTotal((t) => t + Date.now() - pausedSince);
            setPausedSince(null);
        }
    };

    return { elapsed, paused: pausedSince !== null, togglePause, skip };
}

/**
 * Inertia reutiliza la página al volver del POST que inicia la sesión: con
 * la `key` se arma de cero (reloj incluido) cada vez que cambia la sesión.
 */
export default function EntrenarPage(props: Props) {
    // En el modo prueba la sesión la arma el navegador al tocar "Iniciar".
    const [trial, setTrial] = useState<Session | null>(null);
    const session = props.preview ? trial : props.session;

    return (
        <Training
            key={session?.id ?? 'sin-sesion'}
            {...props}
            session={session}
            server_now={
                props.preview && trial ? trial.started_at : props.server_now
            }
            onTrialStart={() => {
                const now = new Date().toISOString();
                setTrial({
                    id: `prueba-${now}`,
                    started_at: now,
                    duration_seconds: props.reto.steps.reduce(
                        (sum, s) => sum + s.seconds,
                        0,
                    ),
                });
            }}
        />
    );
}

function Training({
    reto,
    sesion,
    semana,
    session,
    server_now,
    demo,
    preview,
    onTrialStart,
}: Props & { onTrialStart: () => void }) {
    const { confirm } = useConfirm();
    const totalReal = reto.steps.reduce((sum, s) => sum + s.seconds, 0);
    // Con el cronómetro rápido la sesión dura menos: los pasos se acortan
    // en la misma proporción.
    const factor = session ? session.duration_seconds / totalReal : 1;
    const steps = reto.steps.map((s) => ({
        ...s,
        seconds: s.seconds * factor,
    }));
    const total = steps.reduce((sum, s) => sum + s.seconds, 0);

    const { elapsed, paused, togglePause, skip } = useSessionClock(
        session,
        server_now,
    );
    const done = session !== null && elapsed >= total;

    // Paso actual y cuánto le queda.
    let index = steps.length - 1;
    let stepEnd = total;
    for (let i = 0, acc = 0; i < steps.length; i++) {
        acc += steps[i].seconds;
        if (elapsed < acc) {
            index = i;
            stepEnd = acc;
            break;
        }
    }
    const step = steps[index];
    const stepLeft = stepEnd - elapsed;

    // Aviso al pasar de un paso a otro (y al terminar).
    const lastSignal = useRef(index);
    useEffect(() => {
        if (session && (index !== lastSignal.current || done)) {
            lastSignal.current = done ? -1 : index;
            signal();
        }
    }, [index, done, session]);

    useWakeLock(session !== null && !paused && !done);

    // Video del ejercicio: al abrirlo durante el entrenamiento, se pausa.
    const [video, setVideo] = useState<Paso | null>(null);
    const openVideo = (s: Paso) => {
        if (session && !done && !paused) {
            togglePause();
        }

        setVideo(s);
    };

    // Al terminar, se guarda solo (una vez); si falla, queda el botón.
    const [saving, setSaving] = useState(false);
    const submitted = useRef(false);
    const complete = () => {
        if (!session || preview) {
            return;
        }

        setSaving(true);
        router.post(
            `/retos/entrenamientos/${session.id}/completar`,
            {},
            { onFinish: () => setSaving(false) },
        );
    };
    useEffect(() => {
        if (done && !submitted.current) {
            submitted.current = true;
            complete();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [done]);

    const start = () => {
        if (preview) {
            onTrialStart();
            window.scrollTo({ top: 0 });

            return;
        }

        // Sin preserveScroll: la página sube para que se vea el paso actual.
        router.post(`/retos/${reto.id}/entrenar`);
    };

    const back = preview
        ? preview.back
        : reto.kind === 'secreto' && reto.habilidad
          ? `/retos/arbol?arbol=${reto.habilidad.tree}&habilidad=${reto.habilidad.id}`
          : '/retos';

    const leave = async () => {
        if (session && !done && !preview) {
            const ok = await confirm({
                title: '¿Salir del entrenamiento?',
                description:
                    'Si sales ahora, este entrenamiento no cuenta. Puedes volver y retomarlo durante un rato.',
                confirmLabel: 'Salir',
            });

            if (!ok) {
                return;
            }
        }

        router.visit(back);
    };

    return (
        // Vista de concentración: sin franja de encabezado, con su "Volver".
        <PageLayout
            title={`Entrenar: ${reto.title}`}
            width="narrow"
            className="space-y-6"
        >
            <button
                type="button"
                onClick={() => void leave()}
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="h-4 w-4" />
                {preview
                    ? 'Volver al editor'
                    : reto.kind === 'secreto'
                      ? 'Volver al árbol'
                      : 'Volver a retos'}
            </button>

            <div>
                <p className="text-xs font-medium tracking-wide text-primary uppercase">
                    {retoContext(reto)}
                </p>
                <h1 className="mt-1 font-serif text-3xl font-bold text-foreground">
                    {reto.title}
                </h1>
                {sesion && (
                    <p className="mt-1 font-serif text-xl text-foreground">
                        {preview ? 'Sesión' : 'Sesión de hoy'}: {sesion.title}
                    </p>
                )}
                {preview && (
                    <p className="mt-3 rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm">
                        Modo prueba: así la ve quien entrena. No se guarda nada
                        ni cuenta para nadie, y puedes saltar pasos.
                    </p>
                )}
                {semana && (
                    <p className="mt-1 text-sm text-muted-foreground">
                        Semana: día {Math.min(semana.day, WEEK_DAYS)} de{' '}
                        {WEEK_DAYS} · {semana.days_done.length}{' '}
                        {semana.days_done.length === 1
                            ? 'día entrenado'
                            : 'días entrenados'}{' '}
                        · {weekStatus(semana.days_done.length)}
                        {semana.trained_today &&
                            ' · Hoy ya cuenta: entrenar otra vez no suma otro día.'}
                    </p>
                )}
            </div>

            <FlashMessage />

            {!session && (
                <div className="panel p-5">
                    {(sesion?.description ?? reto.description) && (
                        <p className="text-muted-foreground">
                            {sesion?.description ?? reto.description}
                        </p>
                    )}
                    <StepList
                        steps={reto.steps}
                        current={-1}
                        reto={reto}
                        onVideo={openVideo}
                    />
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                        <Button size="lg" className="gap-2" onClick={start}>
                            <Play className="h-5 w-5" />
                            Iniciar entrenamiento ·{' '}
                            {formatMinutes(reto.minutes)}
                        </Button>
                        {demo?.fast && (
                            <span className="flex items-center gap-1.5 text-sm text-primary">
                                <FastForward className="h-4 w-4" />
                                Cronómetro rápido: dura 30 veces menos
                            </span>
                        )}
                    </div>
                </div>
            )}

            {session && !done && (
                <>
                    <div className="overflow-hidden rounded-xl border border-primary/40 bg-card">
                        {/* Un tramo por paso (largo según su duración). */}
                        <div className="flex gap-1 p-3 pb-0" aria-hidden="true">
                            {steps.map((s, i) => (
                                <span
                                    key={i}
                                    className="h-1.5 overflow-hidden rounded-full bg-secondary"
                                    style={{
                                        flexGrow: s.seconds,
                                        flexBasis: 0,
                                    }}
                                >
                                    <span
                                        className="block h-full bg-primary"
                                        style={{
                                            width:
                                                i < index
                                                    ? '100%'
                                                    : i === index
                                                      ? `${(1 - stepLeft / step.seconds) * 100}%`
                                                      : '0%',
                                        }}
                                    />
                                </span>
                            ))}
                        </div>

                        {/* La demostración del ejercicio, grande. */}
                        <div className="relative mx-3 mt-3 rounded-lg bg-background/70">
                            <span className="absolute top-2 left-3 text-xs font-medium text-muted-foreground">
                                Paso {index + 1} de {steps.length}
                            </span>
                            <StepVisual
                                key={index}
                                step={step}
                                reto={reto}
                                paused={paused}
                                className="mx-auto h-48 w-auto max-w-full px-4 pt-6 sm:h-60"
                            />
                        </div>

                        <div className="p-6 pt-4 text-center">
                            <h2 className="font-serif text-2xl font-bold text-foreground">
                                {step.title}
                            </h2>
                            <div className="mt-4 flex justify-center">
                                <ProgressRing
                                    value={1 - stepLeft / step.seconds}
                                    size={168}
                                    stroke={9}
                                >
                                    <span
                                        className={cn(
                                            'font-mono text-4xl font-bold tabular-nums',
                                            paused
                                                ? 'text-muted-foreground'
                                                : 'text-primary',
                                        )}
                                        aria-live="off"
                                    >
                                        {formatClock(stepLeft)}
                                    </span>
                                </ProgressRing>
                            </div>
                            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
                                {step.detail}
                            </p>
                            <StepOptions
                                step={step}
                                className="mx-auto mt-2 max-w-xl"
                            />
                            {step.video_url && (
                                <Button
                                    variant="link"
                                    className="mt-1 gap-1.5"
                                    onClick={() => openVideo(step)}
                                >
                                    <PlayCircle className="h-4 w-4" />
                                    Ver video
                                </Button>
                            )}
                            <div className="mt-6 flex justify-center gap-3">
                                <Button
                                    size="lg"
                                    variant={paused ? 'default' : 'outline'}
                                    className="gap-2"
                                    onClick={togglePause}
                                >
                                    {paused ? (
                                        <>
                                            <Play className="h-5 w-5" />
                                            Reanudar
                                        </>
                                    ) : (
                                        <>
                                            <Pause className="h-5 w-5" />
                                            Pausar
                                        </>
                                    )}
                                </Button>
                                {preview && (
                                    <Button
                                        size="lg"
                                        variant="ghost"
                                        className="gap-2"
                                        onClick={() => skip(stepLeft)}
                                    >
                                        <FastForward className="h-5 w-5" />
                                        Saltar paso
                                    </Button>
                                )}
                            </div>
                            <p className="mt-4 text-xs text-muted-foreground">
                                Faltan {formatClock(total - elapsed)} en total
                            </p>
                        </div>

                        {index + 1 < steps.length && (
                            <div className="flex items-center gap-3 border-t border-border bg-background/40 px-4 py-3">
                                <StepVisual
                                    step={steps[index + 1]}
                                    reto={reto}
                                    still
                                    className="w-20 shrink-0"
                                />
                                <div className="min-w-0 text-left">
                                    <p className="text-xs text-muted-foreground">
                                        Siguiente
                                    </p>
                                    <p className="truncate font-medium text-foreground">
                                        {steps[index + 1].title}
                                    </p>
                                </div>
                                <span className="ml-auto font-mono text-sm text-muted-foreground tabular-nums">
                                    {formatClock(steps[index + 1].seconds)}
                                </span>
                            </div>
                        )}
                    </div>
                    <div className="panel p-5">
                        <StepList
                            steps={steps}
                            current={index}
                            reto={reto}
                            onVideo={openVideo}
                        />
                    </div>
                </>
            )}

            {done && (
                <div className="rounded-xl border border-primary/40 bg-card p-8 text-center">
                    <Trophy className="mx-auto h-12 w-12 text-primary" />
                    <h2 className="mt-3 font-serif text-2xl font-bold text-foreground">
                        ¡Entrenamiento completo!
                    </h2>
                    {preview ? (
                        <div className="mt-4 flex flex-wrap justify-center gap-3">
                            <Button onClick={() => router.visit(preview.back)}>
                                Volver al editor
                            </Button>
                            <Button variant="outline" onClick={onTrialStart}>
                                Probar otra vez
                            </Button>
                        </div>
                    ) : saving ? (
                        <p className="mt-3 flex items-center justify-center gap-2 text-muted-foreground">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Guardando…
                        </p>
                    ) : (
                        <Button className="mt-4" onClick={complete}>
                            Guardar entrenamiento
                        </Button>
                    )}
                </div>
            )}
            {video?.video_url && (
                <VideoDialog
                    open
                    onOpenChange={(open) => !open && setVideo(null)}
                    title={video.title}
                    url={video.video_url}
                />
            )}
        </PageLayout>
    );
}

/**
 * La demostración animada del paso o, si todavía no tiene, el ícono del
 * grupo (o de la habilidad). `still` la muestra quieta (miniaturas).
 */
function StepVisual({
    step,
    reto,
    paused = false,
    still = false,
    className,
}: {
    step: Paso;
    reto: RetoResumen;
    paused?: boolean;
    still?: boolean;
    className?: string;
}) {
    const demo = demoFor(step.demo);

    if (!demo) {
        const Icon = reto.habilidad
            ? skillIcon(reto.habilidad.icon)
            : categoryIcon(reto.category, reto.icon);

        return (
            <div
                className={cn(
                    'flex aspect-[4/3] items-center justify-center',
                    className,
                )}
            >
                <Icon
                    aria-hidden="true"
                    className={cn(
                        'text-primary/40',
                        still ? 'h-7 w-7' : 'h-20 w-20',
                    )}
                />
            </div>
        );
    }

    return (
        <ExerciseDemo
            demo={demo}
            paused={paused}
            frame={
                still
                    ? Math.min(demo.still ?? 1, demo.frames.length - 1)
                    : undefined
            }
            label={step.title}
            className={className}
        />
    );
}

/** Los pasos de la rutina, con los ya hechos tachados y el actual resaltado. */
function StepList({
    steps,
    current,
    reto,
    onVideo,
}: {
    steps: Paso[];
    current: number;
    reto: RetoResumen;
    /** Abrir el video de un ejercicio. */
    onVideo: (step: Paso) => void;
}) {
    return (
        <ol className="mt-4 space-y-3">
            {steps.map((s, i) => {
                const past = current >= 0 && i < current;
                const now = i === current;

                return (
                    <li
                        key={i}
                        className={cn(
                            'flex gap-3',
                            past && 'opacity-50',
                            now && 'text-primary',
                        )}
                    >
                        {current < 0 ? (
                            <StepVisual
                                step={s}
                                reto={reto}
                                still
                                className="w-16 shrink-0 rounded-md bg-background/60 sm:w-20"
                            />
                        ) : past ? (
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                        ) : (
                            <Circle
                                className={cn(
                                    'mt-0.5 h-5 w-5 shrink-0',
                                    now
                                        ? 'text-primary'
                                        : 'text-muted-foreground',
                                )}
                            />
                        )}
                        <div className="min-w-0 flex-1">
                            <p
                                className={cn(
                                    'font-medium',
                                    now ? 'text-primary' : 'text-foreground',
                                )}
                            >
                                {s.title}{' '}
                                <span className="font-normal text-muted-foreground">
                                    · {formatClock(s.seconds)}
                                </span>
                                {s.video_url && (
                                    <button
                                        type="button"
                                        onClick={() => onVideo(s)}
                                        className="ml-2 inline-flex cursor-pointer items-center gap-1 align-middle text-sm font-normal text-primary hover:underline"
                                    >
                                        <PlayCircle className="h-3.5 w-3.5" />
                                        Video
                                    </button>
                                )}
                            </p>
                            {current < 0 && (
                                <>
                                    <p className="text-sm text-muted-foreground">
                                        {s.detail}
                                    </p>
                                    <StepOptions
                                        step={s}
                                        className="mt-1 text-left"
                                    />
                                </>
                            )}
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}

/** Opción más fácil y más difícil del ejercicio, si tiene. */
function StepOptions({ step, className }: { step: Paso; className?: string }) {
    if (!step.easier && !step.harder) {
        return null;
    }

    return (
        <div className={cn('space-y-0.5 text-sm', className)}>
            {step.easier && (
                <p className="text-muted-foreground">
                    <span className="font-medium text-foreground">
                        Más fácil:
                    </span>{' '}
                    {step.easier}
                </p>
            )}
            {step.harder && (
                <p className="text-muted-foreground">
                    <span className="font-medium text-foreground">
                        Más difícil:
                    </span>{' '}
                    {step.harder}
                </p>
            )}
        </div>
    );
}
