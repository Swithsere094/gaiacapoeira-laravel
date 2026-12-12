/**
 * Muñeco articulado de las demostraciones de Entrenar (dibujo propio, sin
 * imágenes de terceros). Estilo pictograma: segmentos gruesos con puntas
 * redondas y la cabeza separada.
 *
 * Una pose son direcciones ABSOLUTAS en grados de cada segmento:
 *   0 = hacia abajo · 90 = hacia adelante (adonde mira el muñeco, a la
 *   derecha) · 180 = hacia arriba · -90 = hacia atrás.
 * Así una pose se lee igual esté de pie o acostado, y los ángulos se
 * interpolan en línea recta (360 da una vuelta completa, para los círculos).
 *
 * El muñeco se apoya solo en el suelo: en cada cuadro se baja hasta que su
 * punto más bajo toca el piso (salvo `y`, que lo levanta: saltos, silla).
 */

export interface Pose {
    /** Columna: [lumbar, dorsal] (de la cadera al pecho). */
    t: [number, number];
    /** Cabeza (por defecto, la dirección de la dorsal). */
    h?: number;
    /** Brazo cercano: [brazo, antebrazo]. */
    an: [number, number];
    /** Brazo lejano. */
    af: [number, number];
    /** Pierna cercana: [muslo, pierna, pie]. */
    ln: [number, number, number];
    /** Pierna lejana. */
    lf: [number, number, number];
    /** Levantar el muñeco sobre el suelo (saltos, apoyado en una silla). */
    y?: number;
    /** Correrlo de costado (desplazamientos). */
    x?: number;
}

export type View = 'side' | 'front';

export type Point = [number, number];

export const LENGTHS = {
    spine: 23,
    neck: 6,
    head: 10,
    upperArm: 27,
    foreArm: 25,
    thigh: 40,
    shin: 38,
    foot: 10,
};

/**
 * Radio del cuerpo en cada articulación: los segmentos se dibujan afinándose
 * de una a otra (muslo grueso, tobillo fino), como una silueta.
 */
export const RADII = {
    /** Columna: cadera, cintura, pecho. */
    torso: [10, 8.5, 11],
    neck: 4.5,
    /** Hombro, codo, muñeca. */
    arm: [6.2, 4.9, 3.8],
    hand: 4.9,
    /** Cadera, rodilla, tobillo, punta del pie. */
    leg: [8.4, 6.2, 4.3, 3.2],
};

/** Media distancia entre hombros y entre caderas en la vista de frente. */
const FRONT = { shoulder: 13, hip: 7 };

export const FLOOR = 0;

export interface Limb {
    points: Point[];
    /** Radio en cada punto. */
    radii: number[];
}

export interface Figure {
    view: View;
    torso: Point[];
    head: Point;
    /** Brazo y pierna lejanos (detrás, más oscuros en la vista de costado). */
    farArm: Limb;
    farLeg: Limb;
    nearArm: Limb;
    nearLeg: Limb;
}

const rad = (deg: number) => (deg * Math.PI) / 180;

function step([x, y]: Point, angle: number, length: number): Point {
    return [
        x + Math.sin(rad(angle)) * length,
        y + Math.cos(rad(angle)) * length,
    ];
}

function chain(start: Point, angles: number[], lengths: number[]): Point[] {
    const points: Point[] = [start];

    angles.forEach((a, i) => points.push(step(points[i], a, lengths[i])));

    return points;
}

/** Posición de los segmentos para una pose (sin apoyar en el suelo). */
function build(pose: Pose, view: View): Figure {
    const pelvis: Point = [0, 0];
    const mid = step(pelvis, pose.t[0], LENGTHS.spine);
    const chest = step(mid, pose.t[1], LENGTHS.spine);
    const head = step(chest, pose.h ?? pose.t[1], LENGTHS.neck + LENGTHS.head);

    // De frente, hombros y caderas se separan a los costados de la columna;
    // las extremidades lejanas (izquierda del muñeco) se dibujan en espejo.
    const side = (
        origin: Point,
        angle: number,
        half: number,
        sign: number,
    ): Point =>
        view === 'front' ? step(origin, angle + 90 * sign, half) : origin;
    const mirror = (angles: number[], far: boolean) =>
        view === 'front' && far ? angles.map((a) => -a) : angles;

    const arm = (angles: [number, number], far: boolean): Limb => ({
        points: chain(
            side(chest, pose.t[1], FRONT.shoulder, far ? 1 : -1),
            mirror(angles, far),
            [LENGTHS.upperArm, LENGTHS.foreArm],
        ),
        radii: RADII.arm,
    });
    const leg = (angles: [number, number, number], far: boolean): Limb => ({
        points: chain(
            side(pelvis, pose.t[0], FRONT.hip, far ? 1 : -1),
            mirror(angles, far),
            [LENGTHS.thigh, LENGTHS.shin, LENGTHS.foot],
        ),
        radii: RADII.leg,
    });

    return {
        view,
        torso: [pelvis, mid, chest],
        head,
        farArm: arm(pose.af, true),
        farLeg: leg(pose.lf, true),
        nearArm: arm(pose.an, false),
        nearLeg: leg(pose.ln, false),
    };
}

/** Punto más bajo del muñeco, contando el grosor del cuerpo. */
function lowest(figure: Figure): number {
    return Math.max(...figurePoints(figure).map(([[, y], r]) => y + r));
}

function translate(figure: Figure, dx: number, dy: number): Figure {
    const move = ([x, y]: Point): Point => [x + dx, y + dy];
    const limb = (l: Limb): Limb => ({ ...l, points: l.points.map(move) });

    return {
        ...figure,
        torso: figure.torso.map(move),
        head: move(figure.head),
        farArm: limb(figure.farArm),
        farLeg: limb(figure.farLeg),
        nearArm: limb(figure.nearArm),
        nearLeg: limb(figure.nearLeg),
    };
}

/** El muñeco de una pose, apoyado en el suelo (y = FLOOR). */
export function figureFor(pose: Pose, view: View = 'side'): Figure {
    const figure = build(pose, view);

    return translate(
        figure,
        pose.x ?? 0,
        FLOOR - lowest(figure) - (pose.y ?? 0),
    );
}

/** Todos los puntos (para calcular el encuadre). */
export function figurePoints(figure: Figure): Array<[Point, number]> {
    const out: Array<[Point, number]> = [];

    figure.torso.forEach((p, i) => out.push([p, RADII.torso[i]]));
    out.push([figure.head, LENGTHS.head]);
    [figure.farArm, figure.farLeg, figure.nearArm, figure.nearLeg].forEach(
        (limb) => limb.points.forEach((p, i) => out.push([p, limb.radii[i]])),
    );
    // La mano es una bolita un poco más ancha que la muñeca.
    out.push([figure.nearArm.points[2], RADII.hand]);
    out.push([figure.farArm.points[2], RADII.hand]);

    return out;
}

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpList = <T extends number[]>(a: T, b: T, k: number) =>
    a.map((v, i) => lerp(v, b[i], k)) as T;

export function mixPoses(a: Pose, b: Pose, k: number): Pose {
    return {
        t: lerpList(a.t, b.t, k),
        h: lerp(a.h ?? a.t[1], b.h ?? b.t[1], k),
        an: lerpList(a.an, b.an, k),
        af: lerpList(a.af, b.af, k),
        ln: lerpList(a.ln, b.ln, k),
        lf: lerpList(a.lf, b.lf, k),
        y: lerp(a.y ?? 0, b.y ?? 0, k),
        x: lerp(a.x ?? 0, b.x ?? 0, k),
    };
}

/** Pose con cambios (atajo para escribir la biblioteca). */
export function pose(base: Pose, changes: Partial<Pose> = {}): Pose {
    return { ...base, ...changes };
}
