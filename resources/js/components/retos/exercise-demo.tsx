import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { CHAIR, cycleLength, figureAt, frameBox } from '@/lib/demos/animation';
import type { Demo, Prop } from '@/lib/demos/animation';
import type { Figure, Limb, Point } from '@/lib/demos/figure';
import { LENGTHS, RADII, figureFor, figurePoints } from '@/lib/demos/figure';
import { cn } from '@/lib/utils';

const NEAR = 'var(--color-primary)';
const LIGHT = 'color-mix(in oklab, var(--color-primary) 78%, white)';
const FAR = 'color-mix(in oklab, var(--color-primary) 50%, var(--color-card))';
const FLOOR = 'var(--color-border)';
const EDGE = 'color-mix(in oklab, var(--color-primary) 45%, black)';

/**
 * Demostración animada de un ejercicio: el muñeco repite las poses clave en
 * bucle. Se detiene cuando no está a la vista o con `paused`; con "reducir
 * movimiento" muestra una pose quieta y, tenue, la de partida.
 */
export function ExerciseDemo({
    demo,
    paused = false,
    frame,
    className,
    label,
}: {
    demo: Demo;
    paused?: boolean;
    /** Mostrar quieto este cuadro clave (para revisar las poses). */
    frame?: number;
    className?: string;
    /** Texto para lectores de pantalla (el nombre del ejercicio). */
    label?: string;
}) {
    const box = useMemo(() => frameBox(demo), [demo]);
    const ref = useRef<SVGSVGElement>(null);
    const [ms, setMs] = useState(0);
    const [visible, setVisible] = useState(true);
    const reduced = useReducedMotion();
    // Los id de React traen signos que no sirven dentro de url(#…).
    const id = `demo${useId().replace(/[^\w-]/g, '')}`;
    const body = `url(#${id}-body)`;

    useEffect(() => {
        const el = ref.current;

        if (!el || !('IntersectionObserver' in window)) {
            return;
        }

        const io = new IntersectionObserver(([entry]) =>
            setVisible(entry.isIntersecting),
        );
        io.observe(el);

        return () => io.disconnect();
    }, []);

    const running = visible && !paused && !reduced && frame === undefined;

    useEffect(() => {
        if (!running) {
            return;
        }

        let raf = 0;
        let last = performance.now();
        const tick = (now: number) => {
            setMs((t) => (t + now - last) % cycleLength(demo));
            last = now;
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);

        return () => cancelAnimationFrame(raf);
    }, [running, demo]);

    const still =
        demo.frames[Math.min(demo.still ?? 1, demo.frames.length - 1)].pose;
    const figure =
        frame !== undefined
            ? figureFor(demo.frames[frame].pose, demo.view)
            : reduced
              ? figureFor(still, demo.view)
              : figureAt(demo, ms);
    const ghost =
        reduced && frame === undefined && demo.frames.length > 1
            ? figureFor(demo.frames[0].pose, demo.view)
            : null;

    return (
        <svg
            ref={ref}
            viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
            className={cn('block h-auto w-full', className)}
            role="img"
            aria-label={label}
        >
            <defs>
                {/* Luz de arriba: el cuerpo se aclara hacia la cabeza. */}
                <linearGradient
                    id={`${id}-body`}
                    gradientUnits="userSpaceOnUse"
                    x1={0}
                    y1={box.y}
                    x2={0}
                    y2={0}
                >
                    <stop offset="0" stopColor={LIGHT} />
                    <stop offset="1" stopColor={NEAR} />
                </linearGradient>
                {/* Piso que se desvanece hacia los costados. */}
                <linearGradient id={`${id}-floor`} x1={0} x2={1} y1={0} y2={0}>
                    <stop offset="0" stopColor={FLOOR} stopOpacity={0} />
                    <stop offset="0.2" stopColor={FLOOR} />
                    <stop offset="0.8" stopColor={FLOOR} />
                    <stop offset="1" stopColor={FLOOR} stopOpacity={0} />
                </linearGradient>
            </defs>
            <rect
                x={box.x}
                y={0}
                width={box.w}
                height={3}
                fill={`url(#${id}-floor)`}
            />
            <Shadow figure={figure} />
            {(demo.props ?? []).map((p, i) => (
                <PropShape key={i} prop={p} />
            ))}
            {ghost && (
                <g opacity={0.25}>
                    <FigureShape figure={ghost} body={NEAR} />
                </g>
            )}
            <FigureShape figure={figure} towel={demo.towel} body={body} />
        </svg>
    );
}

/**
 * Un tramo del cuerpo que se afina de un punto a otro: dos círculos unidos
 * por sus tangentes (así las articulaciones quedan redondeadas y sin uniones).
 */
function taper([ax, ay]: Point, r1: number, [bx, by]: Point, r2: number) {
    const dx = bx - ax;
    const dy = by - ay;
    const d = Math.hypot(dx, dy);
    const circle = (x: number, y: number, r: number) =>
        `M${x - r},${y}a${r},${r} 0 1,0 ${r * 2},0a${r},${r} 0 1,0 ${-r * 2},0Z`;

    if (d <= Math.abs(r1 - r2) + 0.01) {
        return circle(ax, ay, Math.max(r1, r2));
    }

    const phi = Math.atan2(dy, dx);
    const alpha = Math.acos((r1 - r2) / d);
    const at = (x: number, y: number, r: number, a: number) =>
        `${x + Math.cos(a) * r},${y + Math.sin(a) * r}`;

    return (
        `M${at(ax, ay, r1, phi + alpha)}` +
        `L${at(bx, by, r2, phi + alpha)}` +
        `L${at(bx, by, r2, phi - alpha)}` +
        `L${at(ax, ay, r1, phi - alpha)}Z` +
        circle(ax, ay, r1) +
        circle(bx, by, r2)
    );
}

function chainPath(points: Point[], radii: number[]) {
    return points
        .slice(1)
        .map((p, i) => taper(points[i], radii[i], p, radii[i + 1]))
        .join('');
}

function LimbShape({
    limb,
    color,
    hand,
    outline,
}: {
    limb: Limb;
    color: string;
    hand?: boolean;
    /** Contorno fino, para que se distinga al pasar por delante del cuerpo. */
    outline?: boolean;
}) {
    const wrist = limb.points[limb.points.length - 1];
    const d =
        chainPath(limb.points, limb.radii) +
        (hand ? taper(wrist, RADII.hand, wrist, RADII.hand) : '');

    // Primero el trazo y encima el relleno: solo queda a la vista el borde
    // de afuera (las uniones internas las tapa el relleno).
    return (
        <g>
            {outline && (
                <path
                    d={d}
                    fill="none"
                    stroke={EDGE}
                    strokeWidth={2.4}
                    strokeLinejoin="round"
                />
            )}
            <path d={d} fill={color} />
        </g>
    );
}

function FigureShape({
    figure,
    towel,
    body,
}: {
    figure: Figure;
    towel?: boolean;
    body: string;
}) {
    const side = figure.view === 'side';
    const far = side ? FAR : body;
    const [, , chest] = figure.torso;
    const hands = [figure.nearArm.points[2], figure.farArm.points[2]];

    // Torso: la columna afinada (cadera, cintura, pecho); de frente, además,
    // el trapecio entre hombros y caderas para que se vea ancho.
    let torso = chainPath(figure.torso, RADII.torso);

    if (!side) {
        const corners = [
            figure.nearLeg.points[0],
            figure.nearArm.points[0],
            figure.farArm.points[0],
            figure.farLeg.points[0],
        ];
        torso +=
            `M${corners.map((p) => p.join(',')).join('L')}Z` +
            chainPath(
                [figure.nearArm.points[0], figure.farArm.points[0]],
                [RADII.arm[0] + 1.5, RADII.arm[0] + 1.5],
            );
    }

    // Cuello hasta la base de la cabeza.
    const dx = figure.head[0] - chest[0];
    const dy = figure.head[1] - chest[1];
    const k = (Math.hypot(dx, dy) - LENGTHS.head * 0.6) / Math.hypot(dx, dy);
    torso += taper(
        chest,
        RADII.neck,
        [chest[0] + dx * k, chest[1] + dy * k],
        RADII.neck - 0.5,
    );

    return (
        <g>
            <LimbShape limb={figure.farArm} color={far} hand outline={!side} />
            <LimbShape limb={figure.farLeg} color={far} outline={!side} />
            <path d={torso} fill={body} />
            <circle
                cx={figure.head[0]}
                cy={figure.head[1]}
                r={LENGTHS.head}
                fill={body}
            />
            <LimbShape limb={figure.nearLeg} color={body} outline />
            <LimbShape limb={figure.nearArm} color={body} hand outline />
            {towel && (
                <line
                    x1={hands[0][0]}
                    y1={hands[0][1]}
                    x2={hands[1][0]}
                    y2={hands[1][1]}
                    stroke="var(--color-muted-foreground)"
                    strokeWidth={4}
                    strokeLinecap="round"
                />
            )}
        </g>
    );
}

/**
 * Sombra en el piso bajo lo que se apoya; se achica y aclara cuando el
 * muñeco salta.
 */
function Shadow({ figure }: { figure: Figure }) {
    const points = figurePoints(figure);
    const near = points.filter(([[, y], r]) => y + r > -12);
    const bottom = Math.max(...points.map(([[, y], r]) => y + r));
    const lift = Math.max(0, -bottom);

    if (lift > 40) {
        return null;
    }

    const source = near.length > 0 ? near : points;
    const xs = source.flatMap(([[x], r]) => [x - r, x + r]);
    const left = Math.min(...xs);
    const right = Math.max(...xs);
    const scale = 1 - lift / 50;

    return (
        <ellipse
            cx={(left + right) / 2}
            cy={1.5}
            rx={((right - left) / 2 + 6) * scale}
            ry={3.5 * scale}
            fill="var(--color-foreground)"
            opacity={0.12 * scale}
        />
    );
}

function PropShape({ prop }: { prop: Prop }) {
    const common = {
        stroke: 'var(--color-muted-foreground)',
        strokeWidth: 3,
        strokeLinecap: 'round' as const,
        strokeLinejoin: 'round' as const,
        fill: 'none',
    };

    if (prop.kind === 'wall') {
        return (
            <g>
                <rect
                    x={prop.x}
                    y={-400}
                    width={400}
                    height={400}
                    fill="var(--color-muted)"
                    opacity={0.6}
                />
                <line x1={prop.x} y1={-400} x2={prop.x} y2={1.5} {...common} />
            </g>
        );
    }

    if (prop.kind === 'chair') {
        const f = prop.facing ?? 1;
        const front = prop.x + (f * CHAIR.depth) / 2;
        const back = prop.x - (f * CHAIR.depth) / 2;

        return (
            <g {...common}>
                <line x1={front} y1={0} x2={front} y2={-CHAIR.seat} />
                <line x1={back} y1={0} x2={back} y2={-CHAIR.back} />
                <line
                    x1={front}
                    y1={-CHAIR.seat}
                    x2={back}
                    y2={-CHAIR.seat}
                    strokeWidth={5}
                />
            </g>
        );
    }

    if (prop.kind === 'table') {
        return (
            <g {...common}>
                <line
                    x1={prop.x}
                    y1={-prop.h}
                    x2={prop.x + prop.w}
                    y2={-prop.h}
                    strokeWidth={5}
                />
                <line x1={prop.x + 4} y1={-prop.h} x2={prop.x + 4} y2={0} />
                <line
                    x1={prop.x + prop.w - 4}
                    y1={-prop.h}
                    x2={prop.x + prop.w - 4}
                    y2={0}
                />
            </g>
        );
    }

    return (
        <rect
            x={prop.x}
            y={-prop.h}
            width={prop.w}
            height={prop.h}
            rx={3}
            {...common}
            fill="var(--color-muted)"
        />
    );
}

function useReducedMotion() {
    const [reduced, setReduced] = useState(
        () =>
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );

    useEffect(() => {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const onChange = () => setReduced(mq.matches);
        mq.addEventListener('change', onChange);

        return () => mq.removeEventListener('change', onChange);
    }, []);

    return reduced;
}
