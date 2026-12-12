import { FLOOR, figureFor, figurePoints, mixPoses } from '@/lib/demos/figure';
import type { Figure, Pose, View } from '@/lib/demos/figure';

/**
 * Una demostración = poses clave que se repiten en bucle. Cada cuadro dice
 * cuánto tarda en llegar desde el anterior (`ms`) y cuánto se queda quieto
 * (`hold`). El primero llega desde el último, así el bucle cierra solo.
 */
export interface Frame {
    pose: Pose;
    ms?: number;
    hold?: number;
    /** `linear` para los círculos (velocidad pareja). */
    ease?: 'linear' | 'smooth';
}

/** Accesorios fijos, en el mismo sistema que el muñeco (cadera en x = 0, piso en y = 0). */
export type Prop =
    | { kind: 'wall'; x: number }
    | { kind: 'box'; x: number; w: number; h: number }
    | { kind: 'chair'; x: number; facing?: 1 | -1 }
    | { kind: 'table'; x: number; w: number; h: number };

export interface Demo {
    view?: View;
    frames: Frame[];
    props?: Prop[];
    /** Toalla entre las dos manos. */
    towel?: boolean;
    /** Cuadro que se muestra quieto con "reducir movimiento" (por defecto, el segundo). */
    still?: number;
}

const DEFAULT_MS = 1000;
const DEFAULT_HOLD = 350;

const smooth = (k: number) => 0.5 - Math.cos(Math.PI * k) / 2;

export function cycleLength(demo: Demo): number {
    return demo.frames.reduce(
        (sum, f) => sum + (f.ms ?? DEFAULT_MS) + (f.hold ?? DEFAULT_HOLD),
        0,
    );
}

/** La pose en el instante `ms` del bucle. */
export function poseAt(demo: Demo, ms: number): Pose {
    const frames = demo.frames;

    if (frames.length === 1) {
        return frames[0].pose;
    }

    let t = ms % cycleLength(demo);

    for (let i = 0; i < frames.length; i++) {
        const f = frames[i];
        const travel = f.ms ?? DEFAULT_MS;
        const from = frames[(i - 1 + frames.length) % frames.length].pose;

        if (t < travel) {
            const k = t / travel;

            return mixPoses(from, f.pose, f.ease === 'linear' ? k : smooth(k));
        }

        t -= travel;

        if (t < (f.hold ?? DEFAULT_HOLD)) {
            return f.pose;
        }

        t -= f.hold ?? DEFAULT_HOLD;
    }

    return frames[0].pose;
}

export function figureAt(demo: Demo, ms: number): Figure {
    return figureFor(poseAt(demo, ms), demo.view);
}

export interface Box {
    x: number;
    y: number;
    w: number;
    h: number;
}

const CHAIR = { seat: 46, back: 90, depth: 40 };

/** Encuadre fijo de toda la demostración (muñeco en todo el bucle + accesorios). */
export function frameBox(demo: Demo, aspect = 4 / 3): Box {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    const maxY = FLOOR;
    const total = cycleLength(demo);

    for (let i = 0; i < 48; i++) {
        for (const [[x, y], r] of figurePoints(
            figureAt(demo, (total * i) / 48),
        )) {
            minX = Math.min(minX, x - r);
            maxX = Math.max(maxX, x + r);
            minY = Math.min(minY, y - r);
        }
    }

    for (const p of demo.props ?? []) {
        if (p.kind === 'wall') {
            minX = Math.min(minX, p.x - 6);
            maxX = Math.max(maxX, p.x + 6);
        } else if (p.kind === 'chair') {
            minX = Math.min(minX, p.x - CHAIR.depth / 2 - 4);
            maxX = Math.max(maxX, p.x + CHAIR.depth / 2 + 4);
            minY = Math.min(minY, -CHAIR.back);
        } else {
            minX = Math.min(minX, p.x - 4);
            maxX = Math.max(maxX, p.x + p.w + 4);
            minY = Math.min(minY, -p.h);
        }
    }

    // Margen, al menos la altura de alguien de pie (así todos se ven del
    // mismo tamaño aproximado) y la proporción pedida, centrado.
    const pad = 14;
    let w = maxX - minX + pad * 2;
    let h = Math.max(maxY - minY + pad * 2, 120);

    if (w / h > aspect) {
        h = w / aspect;
    } else {
        w = h * aspect;
    }

    const cx = (minX + maxX) / 2;
    // Pegado al piso: lo que sobra va arriba (el piso queda cerca del borde de abajo).
    return { x: cx - w / 2, y: maxY + pad * 0.8 - h, w, h };
}

export { CHAIR };
