import type { Demo, Frame } from '@/lib/demos/animation';
import { pose } from '@/lib/demos/figure';
import type { Pose } from '@/lib/demos/figure';

/**
 * Biblioteca de demostraciones de Entrenar. Cada paso de una sesión lleva el
 * nombre de una de estas (`steps[].demo`, ver database/data/entrenar-demos.php).
 * Ángulos absolutos: 0 abajo, 90 adelante (derecha), 180 arriba, -90 atrás.
 * En la vista de frente, 90 es hacia el costado (afuera) en las dos mitades.
 */

const f = (
    p: Pose,
    ms?: number,
    hold?: number,
    ease?: Frame['ease'],
): Frame => ({ pose: p, ms, hold, ease });

/** Gira todo el cuerpo `d` grados (para acostar o inclinar una pose entera). */
function rotate(p: Pose, d: number): Pose {
    const add = <T extends number[]>(list: T) => list.map((a) => a + d) as T;

    return {
        ...p,
        t: add(p.t),
        h: (p.h ?? p.t[1]) + d,
        an: add(p.an),
        af: add(p.af),
        ln: add(p.ln),
        lf: add(p.lf),
    };
}

/** Intercambia las extremidades cercanas y lejanas (el otro lado). */
const swap = (p: Pose): Pose => ({
    ...p,
    an: p.af,
    af: p.an,
    ln: p.lf,
    lf: p.ln,
});

// ── Poses base (de costado, mirando a la derecha) ───────────────────────

const STAND: Pose = {
    t: [180, 180],
    h: 180,
    an: [6, 12],
    af: [-6, 0],
    ln: [0, 0, 90],
    lf: [0, 0, 90],
};
const SQUAT: Pose = {
    t: [140, 150],
    h: 160,
    an: [95, 95],
    af: [90, 90],
    ln: [82, -24, 90],
    lf: [82, -24, 90],
};
/** Cocorinha: cuclillas profundas, talones abajo. */
const DEEP: Pose = {
    t: [150, 165],
    h: 170,
    an: [40, 70],
    af: [35, 65],
    ln: [120, -35, 90],
    lf: [120, -35, 90],
};
const QUAD: Pose = {
    t: [103, 103],
    h: 110,
    an: [0, 0],
    af: [0, 0],
    ln: [0, -90, -90],
    lf: [0, -90, -90],
};
const PLANK: Pose = {
    t: [115, 115],
    h: 118,
    an: [0, 0],
    af: [0, 0],
    ln: [-65, -65, -8],
    lf: [-65, -65, -8],
};
const FOREARM_PLANK: Pose = {
    t: [102, 102],
    h: 105,
    an: [0, 90],
    af: [0, 90],
    ln: [-77, -77, -10],
    lf: [-77, -77, -10],
};
/** Oso: cuatro apoyos con las rodillas despegadas. */
const BEAR: Pose = {
    t: [96, 96],
    h: 105,
    an: [0, 0],
    af: [0, 0],
    ln: [25, -60, -10],
    lf: [25, -60, -10],
};
/** Boca arriba, cabeza a la izquierda, rodillas dobladas y pies apoyados. */
const SUPINE_KNEES: Pose = {
    t: [-90, -90],
    h: -90,
    an: [90, 90],
    af: [90, 90],
    ln: [140, 0, 90],
    lf: [140, 0, 90],
};
const SUPINE: Pose = {
    t: [-90, -90],
    h: -90,
    an: [90, 90],
    af: [90, 90],
    ln: [90, 90, 180],
    lf: [90, 90, 180],
};
/** Boca abajo, cabeza a la derecha. */
const PRONE: Pose = {
    t: [90, 90],
    h: 95,
    an: [-90, -90],
    af: [-90, -90],
    ln: [-90, -90, -90],
    lf: [-90, -90, -90],
};
const SIT_LONG: Pose = {
    t: [180, 180],
    h: 180,
    an: [0, 0],
    af: [0, 0],
    ln: [90, 90, 180],
    lf: [90, 90, 180],
};
const SIT_KNEES: Pose = {
    t: [180, 180],
    h: 180,
    an: [-10, -10],
    af: [-10, -10],
    ln: [135, 15, 90],
    lf: [135, 15, 90],
};
const KNEEL: Pose = {
    t: [180, 180],
    h: 180,
    an: [5, 10],
    af: [-5, 0],
    ln: [0, -90, -90],
    lf: [0, -90, -90],
};
/** Zancada baja: rodilla de atrás en el suelo. */
const LUNGE: Pose = {
    t: [180, 180],
    h: 180,
    an: [10, 20],
    af: [-10, 0],
    ln: [85, 0, 90],
    lf: [-15, -90, -90],
};
/** Postura del niño. */
const CHILD: Pose = {
    t: [55, 85],
    h: 75,
    an: [90, 90],
    af: [90, 90],
    ln: [30, -90, -90],
    lf: [30, -90, -90],
};
/** Cangrejo: sentado, manos atrás y cadera arriba. */
const CRAB: Pose = {
    t: [-120, -125],
    h: -100,
    an: [-20, -20],
    af: [-20, -20],
    ln: [100, 10, 90],
    lf: [100, 10, 90],
};

// ── Vista de frente ─────────────────────────────────────────────────────

const FRONT: Pose = {
    t: [180, 180],
    h: 180,
    an: [10, 5],
    af: [10, 5],
    ln: [3, 0, 30],
    lf: [3, 0, 30],
};
const FRONT_WIDE: Pose = { ...FRONT, ln: [25, 25, 60], lf: [25, 25, 60] };
const FRONT_SIT: Pose = {
    t: [180, 180],
    h: 180,
    an: [20, 10],
    af: [20, 10],
    ln: [75, -40, 30],
    lf: [75, -40, 30],
};

// ── Demostraciones ──────────────────────────────────────────────────────

export const DEMOS: Record<string, Demo> = {
    // Generales
    respirar: {
        frames: [
            f(STAND, 1800, 300),
            f(
                pose(STAND, {
                    t: [181, 176],
                    h: 172,
                    an: [14, 30],
                    af: [-14, -6],
                }),
                1800,
                500,
            ),
        ],
    },
    'respirar-acostado': {
        frames: [
            f(pose(SUPINE_KNEES, { an: [150, 40], af: [90, 90] }), 1800, 300),
            f(
                pose(SUPINE_KNEES, {
                    t: [-88, -92],
                    an: [148, 44],
                    af: [90, 90],
                }),
                1800,
                500,
            ),
        ],
    },
    trote: {
        frames: [
            f(
                pose(STAND, {
                    t: [175, 172],
                    an: [50, 130],
                    af: [-40, 40],
                    ln: [60, -40, 80],
                    lf: [-5, -15, 80],
                    y: 4,
                }),
                300,
                0,
            ),
            f(
                pose(STAND, {
                    t: [175, 172],
                    an: [-40, 40],
                    af: [50, 130],
                    ln: [-5, -15, 80],
                    lf: [60, -40, 80],
                    y: 4,
                }),
                300,
                0,
            ),
        ],
    },
    sacudir: {
        view: 'front',
        frames: [
            f(
                pose(FRONT, {
                    an: [25, 15],
                    af: [10, 0],
                    ln: [3, 0, 30],
                    lf: [12, -10, 30],
                }),
                180,
                0,
            ),
            f(
                pose(FRONT, {
                    an: [10, 0],
                    af: [25, 15],
                    ln: [12, -10, 30],
                    lf: [3, 0, 30],
                }),
                180,
                0,
            ),
        ],
    },
    cuello: {
        view: 'front',
        frames: [
            f(pose(FRONT, { h: 150 }), 1500, 400),
            f(pose(FRONT, { h: 210 }), 1500, 400),
        ],
    },
    'circulos-hombro': {
        frames: [
            f(pose(STAND, { an: [0, 0] }), 0, 0),
            f(pose(STAND, { an: [90, 90] }), 1300, 0, 'linear'),
            f(pose(STAND, { an: [180, 180] }), 1300, 0, 'linear'),
            f(pose(STAND, { an: [270, 270] }), 1300, 0, 'linear'),
            f(pose(STAND, { an: [360, 360] }), 1300, 0, 'linear'),
        ],
    },
    'circulos-brazos': {
        frames: [
            f(pose(STAND, { an: [0, 0], af: [0, 0] }), 0, 0),
            f(pose(STAND, { an: [90, 90], af: [90, 90] }), 450, 0, 'linear'),
            f(
                pose(STAND, { an: [180, 180], af: [180, 180] }),
                450,
                0,
                'linear',
            ),
            f(
                pose(STAND, { an: [270, 270], af: [270, 270] }),
                450,
                0,
                'linear',
            ),
            f(
                pose(STAND, { an: [360, 360], af: [360, 360] }),
                450,
                0,
                'linear',
            ),
        ],
    },
    munecas: {
        frames: [
            f(pose(STAND, { an: [80, 70], af: [78, 68] }), 600, 100),
            f(pose(STAND, { an: [80, 110], af: [78, 108] }), 600, 100),
        ],
    },
    'columna-de-pie': {
        frames: [
            f(
                pose(STAND, {
                    t: [160, 110],
                    h: 40,
                    an: [30, 30],
                    af: [30, 30],
                    ln: [20, -10, 90],
                    lf: [20, -10, 90],
                }),
                1500,
                300,
            ),
            f(
                pose(STAND, {
                    t: [145, 160],
                    h: 170,
                    an: [10, 20],
                    af: [10, 20],
                    ln: [20, -10, 90],
                    lf: [20, -10, 90],
                }),
                1500,
                300,
            ),
        ],
    },
    'circulo-cadera': {
        props: [{ kind: 'wall', x: -38 }],
        frames: [
            f(pose(STAND, { af: [-60, -30] }), 900, 100),
            f(pose(STAND, { af: [-60, -30], ln: [95, 0, 90] }), 900, 300),
            f(pose(STAND, { af: [-60, -30], ln: [-35, -70, -20] }), 1200, 300),
        ],
    },
    'circulo-cadera-libre': {
        frames: [
            f(pose(STAND, { an: [40, 50], af: [35, 45] }), 900, 100),
            f(
                pose(STAND, { an: [40, 50], af: [35, 45], ln: [95, 0, 90] }),
                900,
                300,
            ),
            f(
                pose(STAND, {
                    t: [175, 172],
                    an: [50, 60],
                    af: [45, 55],
                    ln: [-35, -70, -20],
                }),
                1200,
                300,
            ),
        ],
    },
    rodillas: {
        frames: [
            f(
                pose(STAND, {
                    t: [150, 145],
                    h: 130,
                    an: [40, 40],
                    af: [40, 40],
                    ln: [35, -20, 90],
                    lf: [35, -20, 90],
                }),
                700,
                0,
            ),
            f(
                pose(STAND, {
                    t: [148, 143],
                    h: 130,
                    an: [45, 45],
                    af: [45, 45],
                    ln: [50, -30, 90],
                    lf: [50, -30, 90],
                }),
                700,
                0,
            ),
        ],
    },
    'circulos-tobillo': {
        frames: [
            f(
                pose(SIT_LONG, {
                    an: [-20, -20],
                    af: [-20, -20],
                    ln: [90, 90, 150],
                }),
                500,
                0,
            ),
            f(
                pose(SIT_LONG, {
                    an: [-20, -20],
                    af: [-20, -20],
                    ln: [90, 90, 200],
                }),
                500,
                0,
            ),
        ],
    },

    // Suelo y columna
    'gato-vaca': {
        frames: [
            f(pose(QUAD, { t: [125, 80], h: 25 }), 1600, 400),
            f(pose(QUAD, { t: [85, 120], h: 150 }), 1600, 400),
        ],
    },
    'rotacion-toracica': {
        frames: [
            f(
                pose(QUAD, {
                    t: [110, 100],
                    ln: [40, -90, -90],
                    lf: [40, -90, -90],
                    an: [10, 170],
                }),
                1200,
                200,
            ),
            f(
                pose(QUAD, {
                    t: [110, 100],
                    ln: [40, -90, -90],
                    lf: [40, -90, -90],
                    an: [175, 330],
                    h: 160,
                }),
                1300,
                500,
            ),
        ],
    },
    'libro-abierto': {
        // Acostado con caderas y rodillas a 90°: el brazo de arriba abre hacia el otro lado.
        frames: [
            f(
                {
                    t: [-90, -90],
                    h: -90,
                    an: [175, 175],
                    af: [175, 175],
                    ln: [180, 90, 180],
                    lf: [180, 90, 180],
                },
                1300,
                500,
            ),
            f(
                {
                    t: [-90, -90],
                    h: -115,
                    an: [265, 265],
                    af: [175, 175],
                    ln: [180, 90, 180],
                    lf: [180, 90, 180],
                },
                1600,
                900,
            ),
        ],
    },
    'noventa-noventa': {
        view: 'front',
        frames: [
            f(
                pose(FRONT_SIT, {
                    t: [184, 182],
                    an: [-20, -10],
                    af: [-20, -10],
                    ln: [72, -90, -90],
                    lf: [80, 150, 180],
                }),
                1500,
                500,
            ),
            f(
                pose(FRONT_SIT, {
                    t: [176, 178],
                    an: [-20, -10],
                    af: [-20, -10],
                    ln: [80, 150, 180],
                    lf: [72, -90, -90],
                }),
                1500,
                500,
            ),
        ],
    },
    'noventa-noventa-inclinado': {
        view: 'front',
        frames: [
            f(
                pose(FRONT_SIT, {
                    t: [184, 182],
                    an: [-20, -10],
                    af: [-20, -10],
                    ln: [72, -90, -90],
                    lf: [80, 150, 180],
                }),
                1200,
                300,
            ),
            f(
                pose(FRONT_SIT, {
                    t: [150, 140],
                    h: 140,
                    an: [10, 20],
                    af: [-10, 0],
                    ln: [72, -90, -90],
                    lf: [80, 150, 180],
                }),
                1600,
                1200,
            ),
        ],
    },
    'zancada-giro': {
        frames: [
            f(
                pose(LUNGE, {
                    t: [130, 120],
                    h: 120,
                    an: [0, 0],
                    af: [0, 0],
                    ln: [80, -5, 90],
                    lf: [-40, -90, -90],
                }),
                1200,
                300,
            ),
            f(
                pose(LUNGE, {
                    t: [130, 120],
                    h: 170,
                    an: [0, 0],
                    af: [180, 180],
                    ln: [80, -5, 90],
                    lf: [-40, -90, -90],
                }),
                1200,
                700,
            ),
        ],
    },
    'postura-nino': {
        frames: [
            f(CHILD, 1800, 300),
            f(pose(CHILD, { t: [73, 98] }), 1800, 500),
        ],
    },
    oso: {
        frames: [
            f(BEAR, 700, 300),
            f(
                pose(BEAR, {
                    an: [20, 10],
                    af: [-5, -5],
                    ln: [15, -65, -10],
                    lf: [40, -50, -10],
                }),
                500,
                100,
            ),
            f(BEAR, 500, 100),
            f(
                pose(BEAR, {
                    an: [-5, -5],
                    af: [20, 10],
                    ln: [40, -50, -10],
                    lf: [15, -65, -10],
                }),
                500,
                100,
            ),
        ],
    },
    cangrejo: {
        frames: [
            f(CRAB, 600, 200),
            f(
                pose(CRAB, {
                    an: [-35, -30],
                    af: [-10, -10],
                    ln: [110, 15, 90],
                    lf: [90, 0, 90],
                }),
                500,
                100,
            ),
            f(CRAB, 500, 100),
            f(
                pose(CRAB, {
                    an: [-10, -10],
                    af: [-35, -30],
                    ln: [90, 0, 90],
                    lf: [110, 15, 90],
                }),
                500,
                100,
            ),
        ],
    },
    'cocorinha-pinza': {
        frames: [
            f(
                pose(DEEP, {
                    t: [125, 115],
                    h: 100,
                    an: [10, 10],
                    af: [10, 10],
                }),
                1400,
                400,
            ),
            f(
                pose(STAND, {
                    t: [50, 20],
                    h: 10,
                    an: [0, 0],
                    af: [0, 0],
                    ln: [-8, -8, 80],
                    lf: [-8, -8, 80],
                }),
                1600,
                800,
            ),
        ],
    },
    'oso-cangrejo': {
        frames: [
            f(BEAR, 1000, 600),
            f(
                pose(SIT_KNEES, {
                    t: [170, 175],
                    h: 175,
                    an: [-15, -15],
                    af: [180, 180],
                    ln: [120, 10, 90],
                    lf: [120, 10, 90],
                }),
                1000,
                200,
            ),
            f(pose(CRAB, { t: [240, 235], h: 260 }), 900, 700),
            f(
                pose(SIT_KNEES, {
                    t: [170, 175],
                    h: 175,
                    an: [-15, -15],
                    af: [180, 180],
                    ln: [120, 10, 90],
                    lf: [120, 10, 90],
                }),
                900,
                200,
            ),
        ],
    },
    cocorinha: {
        frames: [
            f(DEEP, 1800, 300),
            f(pose(DEEP, { t: [152, 168] }), 1800, 500),
        ],
    },
    'cocorinha-balanceo': {
        frames: [
            f(pose(DEEP, { x: -4, t: [145, 160] }), 1000, 200),
            f(
                pose(DEEP, {
                    x: 4,
                    t: [158, 172],
                    ln: [115, -45, 90],
                    lf: [115, -45, 90],
                }),
                1000,
                200,
            ),
        ],
    },
    'cocorinha-giro': {
        frames: [
            f(pose(DEEP, { t: [135, 140], an: [0, 0], af: [0, 0] }), 1100, 200),
            f(
                pose(DEEP, {
                    t: [135, 150],
                    h: 175,
                    an: [0, 0],
                    af: [175, 175],
                }),
                1100,
                600,
            ),
            f(pose(DEEP, { t: [135, 140], an: [0, 0], af: [0, 0] }), 1100, 200),
            f(
                pose(DEEP, {
                    t: [135, 150],
                    h: 175,
                    an: [175, 175],
                    af: [0, 0],
                }),
                1100,
                600,
            ),
        ],
    },
    'mesa-invertida': {
        frames: [
            f(
                pose(SIT_KNEES, {
                    t: [-160, -165],
                    h: -170,
                    an: [-25, -25],
                    af: [-25, -25],
                }),
                1200,
                200,
            ),
            f(
                pose(CRAB, {
                    t: [-95, -95],
                    h: -140,
                    an: [-5, -5],
                    af: [-5, -5],
                    ln: [92, 5, 90],
                    lf: [92, 5, 90],
                }),
                1200,
                1000,
            ),
        ],
    },
    'rodar-espalda': {
        frames: [
            f(
                pose(SIT_KNEES, {
                    t: [-170, -165],
                    h: 155,
                    an: [130, 30],
                    af: [130, 30],
                    ln: [150, 10, 90],
                    lf: [150, 10, 90],
                }),
                900,
                100,
            ),
            f(
                rotate(
                    pose(SIT_KNEES, {
                        t: [-170, -165],
                        h: 155,
                        an: [130, 30],
                        af: [130, 30],
                        ln: [150, 10, 90],
                        lf: [150, 10, 90],
                    }),
                    -55,
                ),
                900,
                100,
            ),
        ],
    },

    // Estiramientos de pie y en el suelo
    'pecho-pared': {
        props: [{ kind: 'wall', x: 38 }],
        frames: [
            f(pose(STAND, { an: [90, 180], ln: [10, 0, 90] }), 1200, 1500),
            f(
                pose(STAND, { an: [85, 175], t: [175, 172], ln: [12, 0, 90] }),
                1200,
                1500,
            ),
        ],
    },
    'dorsales-mesa': {
        props: [{ kind: 'table', x: 40, w: 60, h: 72 }],
        frames: [
            f(
                pose(STAND, {
                    t: [150, 145],
                    h: 140,
                    an: [70, 70],
                    af: [70, 70],
                }),
                1300,
                200,
            ),
            f(
                pose(STAND, {
                    t: [95, 85],
                    h: 85,
                    an: [110, 110],
                    af: [110, 110],
                    ln: [-5, -5, 90],
                    lf: [-5, -5, 90],
                }),
                1500,
                1200,
            ),
        ],
    },
    'inclinacion-lateral': {
        view: 'front',
        frames: [
            f(pose(FRONT, { an: [150, 160], af: [10, 5] }), 1200, 200),
            f(
                pose(FRONT, {
                    t: [195, 210],
                    h: 210,
                    an: [190, 220],
                    af: [10, 5],
                }),
                1400,
                900,
            ),
        ],
    },
    'isquios-silla': {
        props: [{ kind: 'chair', x: 70, facing: -1 }],
        frames: [
            f(
                pose(STAND, { ln: [80, 80, 170], an: [40, 60], af: [40, 60] }),
                1200,
                300,
            ),
            f(
                pose(STAND, {
                    t: [125, 115],
                    h: 110,
                    ln: [80, 80, 170],
                    an: [60, 70],
                    af: [60, 70],
                }),
                1500,
                1200,
            ),
        ],
    },
    'flexor-cadera': {
        frames: [
            f(pose(LUNGE, { an: [60, 80], af: [-20, -5] }), 1300, 300),
            f(
                pose(LUNGE, {
                    x: 6,
                    ln: [72, -10, 90],
                    lf: [-30, -90, -90],
                    an: [60, 80],
                    af: [-20, -5],
                    t: [182, 184],
                }),
                1500,
                1200,
            ),
        ],
    },
    'cuadriceps-acostado': {
        frames: [
            f(
                pose(SUPINE, {
                    t: [90, 90],
                    h: 90,
                    an: [175, 175],
                    af: [-90, -90],
                    ln: [-90, -90, -90],
                    lf: [-90, -90, -90],
                }),
                1200,
                200,
            ),
            f(
                pose(SUPINE, {
                    t: [90, 90],
                    h: 90,
                    an: [175, 175],
                    af: [-120, -160],
                    ln: [-90, -90, -90],
                    lf: [-90, 90, 120],
                }),
                1300,
                1400,
            ),
        ],
        still: 1,
    },
    esfinge: {
        frames: [
            f(
                pose(PRONE, { an: [0, 90], af: [0, 90], t: [95, 140], h: 160 }),
                1600,
                1200,
            ),
            f(
                pose(PRONE, {
                    an: [10, 10],
                    af: [10, 10],
                    t: [100, 155],
                    h: 170,
                }),
                1600,
                1200,
            ),
        ],
    },
    'esfinge-nino': {
        frames: [
            f(
                pose(PRONE, { an: [0, 90], af: [0, 90], t: [95, 140], h: 160 }),
                1500,
                1500,
            ),
            f(CHILD, 1500, 1500),
        ],
    },
    'bisagra-un-pie': {
        frames: [
            f(
                pose(STAND, { an: [10, 20], af: [-10, 0], lf: [0, 0, 90] }),
                1300,
                200,
            ),
            f(
                pose(STAND, {
                    t: [95, 95],
                    h: 100,
                    an: [0, 0],
                    af: [0, 0],
                    ln: [5, 5, 90],
                    lf: [-85, -85, -10],
                }),
                1500,
                900,
            ),
        ],
    },
    'balanceo-pierna': {
        props: [{ kind: 'wall', x: -38 }],
        frames: [
            f(pose(STAND, { af: [-60, -30], ln: [70, 70, 160] }), 650, 0),
            f(
                pose(STAND, {
                    af: [-60, -30],
                    ln: [-40, -40, 40],
                    t: [178, 176],
                }),
                650,
                0,
            ),
        ],
    },
    'pinza-sentado': {
        frames: [
            f(pose(SIT_LONG, { an: [80, 80], af: [80, 80] }), 1300, 200),
            f(
                pose(SIT_LONG, {
                    t: [115, 110],
                    h: 105,
                    an: [100, 100],
                    af: [100, 100],
                }),
                1600,
                1200,
            ),
        ],
    },
    rana: {
        frames: [
            f(
                pose(QUAD, {
                    an: [0, 90],
                    af: [0, 90],
                    t: [95, 95],
                    ln: [0, 90, 90],
                    lf: [0, 90, 90],
                }),
                1500,
                300,
            ),
            f(
                pose(QUAD, {
                    an: [-20, 90],
                    af: [-20, 90],
                    t: [80, 95],
                    ln: [30, 120, 90],
                    lf: [30, 120, 90],
                }),
                1700,
                1000,
            ),
        ],
    },
    'apertura-sentado': {
        view: 'front',
        frames: [
            f(
                pose(FRONT_SIT, {
                    an: [30, 20],
                    af: [30, 20],
                    ln: [65, 65, 120],
                    lf: [65, 65, 120],
                }),
                1300,
                300,
            ),
            f(
                pose(FRONT_SIT, {
                    an: [40, 50],
                    af: [-10, -10],
                    t: [150, 120],
                    h: 120,
                    ln: [65, 65, 120],
                    lf: [65, 65, 120],
                }),
                1500,
                1000,
            ),
            f(
                pose(FRONT_SIT, {
                    an: [30, 20],
                    af: [30, 20],
                    ln: [65, 65, 120],
                    lf: [65, 65, 120],
                }),
                1300,
                300,
            ),
            f(
                pose(FRONT_SIT, {
                    af: [40, 50],
                    an: [-10, -10],
                    t: [210, 240],
                    h: 240,
                    ln: [65, 65, 120],
                    lf: [65, 65, 120],
                }),
                1500,
                1000,
            ),
        ],
    },
    cosaco: {
        view: 'front',
        frames: [
            f(
                pose(FRONT_WIDE, {
                    ln: [40, 40, 60],
                    lf: [40, 40, 60],
                    an: [20, 60],
                    af: [20, 60],
                }),
                1200,
                200,
            ),
            f(
                pose(FRONT_WIDE, {
                    t: [170, 175],
                    ln: [80, -20, 40],
                    lf: [70, 70, 160],
                    an: [20, 70],
                    af: [20, 70],
                }),
                1400,
                600,
            ),
            f(
                pose(FRONT_WIDE, {
                    ln: [40, 40, 60],
                    lf: [40, 40, 60],
                    an: [20, 60],
                    af: [20, 60],
                }),
                1200,
                200,
            ),
            f(
                pose(FRONT_WIDE, {
                    t: [190, 185],
                    lf: [80, -20, 40],
                    ln: [70, 70, 160],
                    an: [20, 70],
                    af: [20, 70],
                }),
                1400,
                600,
            ),
        ],
    },
    'isquios-acostado': {
        frames: [
            f(
                pose(SUPINE, {
                    an: [160, 160],
                    af: [160, 160],
                    ln: [150, 150, 230],
                }),
                1300,
                300,
            ),
            f(
                pose(SUPINE, {
                    an: [175, 175],
                    af: [175, 175],
                    ln: [178, 178, 260],
                }),
                1500,
                1200,
            ),
        ],
    },
    mariposa: {
        view: 'front',
        frames: [
            f(
                pose(FRONT_SIT, {
                    an: [30, 10],
                    af: [30, 10],
                    ln: [70, -70, -30],
                    lf: [70, -70, -30],
                }),
                1000,
                200,
            ),
            f(
                pose(FRONT_SIT, {
                    an: [30, 10],
                    af: [30, 10],
                    ln: [82, -80, -30],
                    lf: [82, -80, -30],
                }),
                1000,
                200,
            ),
        ],
    },
    paloma: {
        frames: [
            f(
                pose(LUNGE, {
                    t: [175, 175],
                    an: [0, 0],
                    af: [0, 0],
                    ln: [90, -90, -90],
                    lf: [-90, -90, -90],
                }),
                1300,
                300,
            ),
            f(
                pose(LUNGE, {
                    t: [110, 100],
                    h: 95,
                    an: [70, 90],
                    af: [70, 90],
                    ln: [90, -90, -90],
                    lf: [-90, -90, -90],
                }),
                1600,
                1200,
            ),
        ],
    },
    'rodilla-pared': {
        props: [{ kind: 'wall', x: 62 }],
        frames: [
            f(
                pose(LUNGE, {
                    an: [90, 90],
                    af: [90, 90],
                    ln: [70, 10, 90],
                    lf: [-20, -90, -90],
                }),
                1000,
                200,
            ),
            f(
                pose(LUNGE, {
                    x: 4,
                    an: [90, 90],
                    af: [90, 90],
                    ln: [85, -40, 90],
                    lf: [-30, -90, -90],
                }),
                1000,
                500,
            ),
        ],
    },
    'gemelos-pared': {
        props: [{ kind: 'wall', x: 60 }],
        frames: [
            f(
                pose(STAND, {
                    t: [160, 160],
                    h: 160,
                    an: [95, 95],
                    af: [95, 95],
                    ln: [20, 0, 90],
                    lf: [-25, -25, 90],
                }),
                1300,
                1200,
            ),
            f(
                pose(STAND, {
                    t: [160, 160],
                    h: 160,
                    an: [100, 100],
                    af: [100, 100],
                    ln: [30, -10, 90],
                    lf: [-15, -35, 90],
                }),
                1300,
                1200,
            ),
        ],
    },
    'sentado-talones': {
        frames: [
            f(
                pose(KNEEL, {
                    ln: [100, -90, -90],
                    lf: [100, -90, -90],
                    an: [40, 90],
                    af: [40, 90],
                }),
                1800,
                300,
            ),
            f(
                pose(KNEEL, {
                    ln: [100, -90, -90],
                    lf: [100, -90, -90],
                    t: [181, 177],
                    an: [42, 92],
                    af: [42, 92],
                }),
                1800,
                500,
            ),
        ],
    },
    'caminar-puntas': {
        frames: [
            f(
                pose(STAND, {
                    y: 8,
                    ln: [0, 0, 20],
                    lf: [10, -10, 20],
                    an: [20, 30],
                    af: [-15, 0],
                }),
                400,
                0,
            ),
            f(
                pose(STAND, {
                    y: 8,
                    ln: [10, -10, 20],
                    lf: [0, 0, 20],
                    an: [-15, 0],
                    af: [20, 30],
                }),
                400,
                0,
            ),
        ],
    },
    'rodillas-arriba': {
        frames: [
            f(
                pose(STAND, { an: [-40, 30], af: [40, 120], ln: [95, 0, 90] }),
                500,
                0,
            ),
            f(STAND, 400, 0),
            f(
                pose(STAND, { an: [40, 120], af: [-40, 30], lf: [95, 0, 90] }),
                500,
                0,
            ),
            f(STAND, 400, 0),
        ],
    },
    'cuadriceps-pared': {
        props: [{ kind: 'wall', x: -62 }],
        frames: [
            f(
                pose(LUNGE, {
                    t: [165, 165],
                    an: [20, 30],
                    af: [20, 30],
                    ln: [80, 0, 90],
                    lf: [-5, 175, 175],
                }),
                1400,
                1200,
            ),
            f(
                pose(LUNGE, {
                    t: [180, 182],
                    an: [40, 60],
                    af: [40, 60],
                    ln: [80, 0, 90],
                    lf: [-5, 175, 175],
                }),
                1400,
                1200,
            ),
        ],
    },
    'media-separacion': {
        frames: [
            f(
                pose(LUNGE, {
                    ln: [60, 60, 160],
                    lf: [-5, -90, -90],
                    an: [0, 0],
                    af: [0, 0],
                    t: [150, 150],
                }),
                1300,
                300,
            ),
            f(
                pose(LUNGE, {
                    ln: [60, 60, 160],
                    lf: [-5, -90, -90],
                    an: [10, 10],
                    af: [10, 10],
                    t: [110, 105],
                    h: 100,
                }),
                1500,
                1200,
            ),
        ],
    },
    'separacion-frontal': {
        frames: [
            f(
                pose(LUNGE, {
                    ln: [70, 70, 160],
                    lf: [-40, -90, -90],
                    an: [0, 0],
                    af: [0, 0],
                    t: [170, 170],
                }),
                1500,
                400,
            ),
            f(
                pose(LUNGE, {
                    ln: [88, 88, 170],
                    lf: [-88, -88, -90],
                    an: [0, 0],
                    af: [0, 0],
                    t: [175, 175],
                }),
                1800,
                1200,
            ),
        ],
    },
    'separacion-lateral': {
        view: 'front',
        frames: [
            f(
                pose(FRONT_WIDE, {
                    t: [180, 180],
                    ln: [30, 30, 60],
                    lf: [30, 30, 60],
                }),
                1300,
                300,
            ),
            f(
                pose(FRONT_WIDE, {
                    t: [180, 180],
                    ln: [62, 62, 110],
                    lf: [62, 62, 110],
                    an: [-15, 0],
                    af: [-15, 0],
                }),
                1600,
                1200,
            ),
        ],
    },
    'pierna-recta': {
        frames: [
            f(pose(SIT_LONG, { an: [-15, -15], af: [-15, -15] }), 900, 200),
            f(
                pose(SIT_LONG, {
                    an: [-15, -15],
                    af: [-15, -15],
                    ln: [105, 105, 195],
                }),
                900,
                1500,
            ),
        ],
    },
    'giro-acostado': {
        frames: [
            f(
                pose(SUPINE_KNEES, { an: [-90, -90], af: [-90, -90] }),
                1400,
                400,
            ),
            f(
                pose(SUPINE_KNEES, {
                    h: -60,
                    an: [-90, -90],
                    af: [-90, -90],
                    ln: [115, 25, 90],
                    lf: [120, 30, 90],
                }),
                1400,
                1400,
            ),
        ],
    },

    // Muñecas, hombros y espalda alta
    'balanceo-palmas': {
        frames: [
            f(
                pose(QUAD, { an: [-15, -15], af: [-15, -15], t: [100, 100] }),
                1200,
                200,
            ),
            f(
                pose(QUAD, { an: [20, 20], af: [20, 20], t: [110, 110], x: 6 }),
                1200,
                200,
            ),
        ],
    },
    'dedos-rodillas': {
        frames: [
            f(pose(QUAD, { an: [0, 0], af: [0, 0] }), 1300, 200),
            f(
                pose(QUAD, {
                    an: [30, 30],
                    af: [30, 30],
                    t: [130, 120],
                    ln: [60, -90, -90],
                    lf: [60, -90, -90],
                }),
                1500,
                1200,
            ),
        ],
    },
    'plancha-alta': {
        frames: [
            f(PLANK, 1500, 300),
            f(pose(PLANK, { t: [116, 114] }), 1500, 300),
        ],
    },
    'plancha-balanceo': {
        frames: [
            f(PLANK, 1200, 200),
            f(
                pose(PLANK, {
                    an: [25, 25],
                    af: [25, 25],
                    t: [108, 108],
                    x: 12,
                    ln: [-70, -70, -25],
                    lf: [-70, -70, -25],
                }),
                1200,
                300,
            ),
        ],
    },
    'deslizamientos-pared': {
        view: 'front',
        frames: [
            f(pose(FRONT, { an: [90, 180], af: [90, 180] }), 1400, 300),
            f(pose(FRONT, { an: [160, 180], af: [160, 180] }), 1400, 300),
        ],
    },
    'pasar-toalla': {
        towel: true,
        frames: [
            f(pose(STAND, { an: [70, 70], af: [70, 70] }), 1200, 200),
            f(pose(STAND, { an: [180, 180], af: [180, 180] }), 1200, 200),
            f(pose(STAND, { an: [250, 250], af: [250, 250] }), 1200, 300),
            f(pose(STAND, { an: [180, 180], af: [180, 180] }), 1200, 200),
        ],
    },
    'hilo-aguja': {
        frames: [
            f(pose(QUAD, { an: [0, 0], af: [170, 170], h: 140 }), 1300, 500),
            f(
                pose(QUAD, { t: [100, 80], h: 60, an: [0, 0], af: [-80, -80] }),
                1400,
                900,
            ),
        ],
    },
    'extension-silla': {
        props: [{ kind: 'chair', x: 74, facing: -1 }],
        frames: [
            f(
                pose(KNEEL, {
                    t: [140, 135],
                    h: 135,
                    an: [150, -30],
                    af: [150, -30],
                }),
                1400,
                300,
            ),
            f(
                pose(KNEEL, {
                    t: [100, 85],
                    h: 75,
                    an: [100, -80],
                    af: [100, -80],
                }),
                1600,
                1200,
            ),
        ],
    },
    'puente-manos': {
        frames: [
            f(
                pose(SUPINE_KNEES, { an: [-90, -90], af: [-90, -90] }),
                1000,
                400,
            ),
            f(
                pose(SUPINE_KNEES, {
                    t: [-50, -55],
                    h: -70,
                    an: [-80, -80],
                    af: [-80, -80],
                    ln: [95, 0, 90],
                    lf: [95, 0, 90],
                }),
                1200,
                1400,
            ),
        ],
    },
    escapulas: {
        frames: [
            f(pose(QUAD, { t: [98, 106], h: 110 }), 900, 200),
            f(pose(QUAD, { t: [108, 100], h: 108 }), 900, 200),
        ],
    },
    'perro-boca-abajo': {
        frames: [
            f(
                {
                    t: [50, 45],
                    h: 30,
                    an: [40, 40],
                    af: [40, 40],
                    ln: [-35, -35, 60],
                    lf: [-35, -35, 60],
                },
                900,
                300,
            ),
            f(
                {
                    t: [50, 45],
                    h: 30,
                    an: [40, 40],
                    af: [40, 40],
                    ln: [-15, -65, 30],
                    lf: [-35, -35, 60],
                },
                700,
                200,
            ),
            f(
                {
                    t: [50, 45],
                    h: 30,
                    an: [40, 40],
                    af: [40, 40],
                    ln: [-35, -35, 60],
                    lf: [-15, -65, 30],
                },
                700,
                200,
            ),
        ],
    },
    'cangrejo-apertura': {
        frames: [
            f(CRAB, 1200, 300),
            f(
                pose(CRAB, {
                    t: [-105, -100],
                    h: -60,
                    af: [-20, -20],
                    an: [-200, -210],
                }),
                1400,
                900,
            ),
        ],
    },
    antebrazos: {
        frames: [
            f(pose(STAND, { an: [90, 90], af: [60, 120] }), 1500, 1200),
            f(pose(STAND, { an: [90, 90], af: [60, 115] }), 1500, 1200),
        ],
    },
    trapecio: {
        view: 'front',
        frames: [
            f(pose(FRONT, { af: [-30, 60] }), 1500, 300),
            f(
                pose(FRONT, { af: [-30, 60], an: [150, 230], h: 145 }),
                1500,
                1400,
            ),
        ],
    },

    // Core
    'abdominal-corto': {
        frames: [
            f(
                pose(SUPINE, { an: [90, 90], af: [90, 90], lf: [140, 0, 90] }),
                1000,
                300,
            ),
            f(
                pose(SUPINE, {
                    t: [-90, -78],
                    h: -70,
                    an: [90, 90],
                    af: [90, 90],
                    lf: [140, 0, 90],
                }),
                900,
                1600,
            ),
        ],
    },
    'plancha-lateral': {
        view: 'front',
        frames: [
            f(
                {
                    t: [96, 96],
                    h: 96,
                    an: [0, 90],
                    af: [10, 0],
                    ln: [-84, -84, -90],
                    lf: [84, 84, 90],
                },
                1000,
                400,
            ),
            f(
                {
                    t: [107, 107],
                    h: 107,
                    an: [0, 90],
                    af: [-5, -15],
                    ln: [-73, -73, -90],
                    lf: [73, 73, 90],
                },
                900,
                1800,
            ),
        ],
    },
    'plancha-lateral-rodillas': {
        view: 'front',
        frames: [
            f(
                {
                    t: [100, 100],
                    h: 100,
                    an: [0, 90],
                    af: [10, 0],
                    ln: [-80, -170, -90],
                    lf: [80, 170, 90],
                },
                1000,
                400,
            ),
            f(
                {
                    t: [115, 115],
                    h: 115,
                    an: [0, 90],
                    af: [-5, -15],
                    ln: [-65, -160, -90],
                    lf: [65, 160, 90],
                },
                900,
                1800,
            ),
        ],
    },
    'plancha-lateral-elevaciones': {
        view: 'front',
        frames: [
            f(
                {
                    t: [107, 107],
                    h: 107,
                    an: [0, 90],
                    af: [180, 180],
                    ln: [-73, -73, -90],
                    lf: [73, 73, 90],
                },
                800,
                200,
            ),
            f(
                {
                    t: [94, 102],
                    h: 102,
                    an: [0, 90],
                    af: [180, 180],
                    ln: [-86, -86, -90],
                    lf: [86, 86, 90],
                },
                800,
                200,
            ),
        ],
    },
    'hilo-plancha-lateral': {
        view: 'front',
        frames: [
            f(
                {
                    t: [107, 107],
                    h: 107,
                    an: [0, 90],
                    af: [180, 180],
                    ln: [-73, -73, -90],
                    lf: [73, 73, 90],
                },
                1000,
                300,
            ),
            f(
                {
                    t: [112, 112],
                    h: 60,
                    an: [0, 90],
                    af: [-90, -60],
                    ln: [-68, -68, -90],
                    lf: [68, 68, 90],
                },
                1100,
                400,
            ),
        ],
    },
    'perro-caza': {
        frames: [
            f(QUAD, 1000, 200),
            f(pose(QUAD, { an: [100, 100], lf: [-90, -90, -60] }), 1100, 1300),
            f(QUAD, 1000, 200),
            f(pose(QUAD, { af: [100, 100], ln: [-90, -90, -60] }), 1100, 1300),
        ],
    },
    'bicho-muerto': {
        frames: [
            f(
                pose(SUPINE, {
                    an: [180, 180],
                    af: [180, 180],
                    ln: [180, 90, 150],
                    lf: [180, 90, 150],
                }),
                900,
                200,
            ),
            f(
                pose(SUPINE, {
                    an: [-90, -90],
                    af: [180, 180],
                    ln: [180, 90, 150],
                    lf: [100, 100, 170],
                }),
                1200,
                400,
            ),
            f(
                pose(SUPINE, {
                    an: [180, 180],
                    af: [180, 180],
                    ln: [180, 90, 150],
                    lf: [180, 90, 150],
                }),
                900,
                200,
            ),
            f(
                pose(SUPINE, {
                    af: [-90, -90],
                    an: [180, 180],
                    lf: [180, 90, 150],
                    ln: [100, 100, 170],
                }),
                1200,
                400,
            ),
        ],
    },
    hueco: {
        frames: [
            f(
                pose(SUPINE, {
                    t: [-90, -75],
                    h: -70,
                    an: [-110, -110],
                    af: [-110, -110],
                    ln: [105, 105, 160],
                    lf: [105, 105, 160],
                }),
                1500,
                1500,
            ),
            f(
                pose(SUPINE, {
                    t: [-90, -77],
                    h: -72,
                    an: [-112, -112],
                    af: [-112, -112],
                    ln: [103, 103, 160],
                    lf: [103, 103, 160],
                }),
                1500,
                1500,
            ),
        ],
    },
    'balanceo-hueco': {
        frames: [
            f(
                rotate(
                    pose(SUPINE, {
                        t: [-90, -75],
                        h: -70,
                        an: [-110, -110],
                        af: [-110, -110],
                        ln: [105, 105, 160],
                        lf: [105, 105, 160],
                    }),
                    -12,
                ),
                700,
                0,
            ),
            f(
                rotate(
                    pose(SUPINE, {
                        t: [-90, -75],
                        h: -70,
                        an: [-110, -110],
                        af: [-110, -110],
                        ln: [105, 105, 160],
                        lf: [105, 105, 160],
                    }),
                    12,
                ),
                700,
                0,
            ),
        ],
    },
    arco: {
        frames: [
            f(pose(PRONE, { an: [90, 90], af: [90, 90] }), 1000, 300),
            f(
                pose(PRONE, {
                    t: [90, 105],
                    h: 105,
                    an: [105, 105],
                    af: [105, 105],
                    ln: [-105, -105, -100],
                    lf: [-105, -105, -100],
                }),
                1000,
                1600,
            ),
        ],
    },
    'hueco-arco': {
        frames: [
            f(
                pose(SUPINE, {
                    t: [-90, -75],
                    h: -70,
                    an: [-110, -110],
                    af: [-110, -110],
                    ln: [105, 105, 160],
                    lf: [105, 105, 160],
                }),
                1200,
                900,
            ),
            f(
                rotate(
                    pose(PRONE, {
                        t: [90, 105],
                        h: 105,
                        an: [105, 105],
                        af: [105, 105],
                        ln: [-105, -105, -100],
                        lf: [-105, -105, -100],
                    }),
                    180,
                ),
                1400,
                900,
            ),
        ],
    },
    'plancha-antebrazos': {
        frames: [
            f(FOREARM_PLANK, 1500, 300),
            f(pose(FOREARM_PLANK, { t: [103, 101] }), 1500, 300),
        ],
    },
    'toques-hombro': {
        frames: [
            f(pose(PLANK, { lf: [-60, -60, -8] }), 600, 300),
            f(pose(PLANK, { an: [150, 260], lf: [-60, -60, -8] }), 600, 300),
            f(pose(PLANK, { lf: [-60, -60, -8] }), 600, 300),
            f(pose(PLANK, { af: [150, 260], lf: [-60, -60, -8] }), 600, 300),
        ],
    },
    'plancha-arriba-abajo': {
        frames: [
            f(FOREARM_PLANK, 700, 300),
            f(
                pose(FOREARM_PLANK, {
                    an: [0, 0],
                    t: [108, 108],
                    ln: [-71, -71, -10],
                    lf: [-71, -71, -10],
                }),
                700,
                100,
            ),
            f(PLANK, 700, 300),
            f(
                pose(FOREARM_PLANK, {
                    af: [0, 0],
                    t: [108, 108],
                    ln: [-71, -71, -10],
                    lf: [-71, -71, -10],
                }),
                700,
                100,
            ),
        ],
    },
    'oso-elevaciones': {
        frames: [
            f(BEAR, 700, 300),
            f(pose(BEAR, { an: [90, 90] }), 700, 700),
            f(BEAR, 700, 300),
            f(pose(BEAR, { lf: [-30, -70, -10] }), 700, 700),
        ],
    },
    copenhague: {
        // De frente: antebrazo en el suelo y la pierna de arriba sobre una silla.
        view: 'front',
        props: [{ kind: 'box', x: -96, w: 40, h: 44 }],
        frames: [
            f(
                {
                    t: [100, 100],
                    h: 100,
                    an: [0, 90],
                    af: [20, 0],
                    ln: [-80, -110, -90],
                    lf: [100, 100, 90],
                },
                1100,
                300,
            ),
            f(
                {
                    t: [90, 90],
                    h: 92,
                    an: [0, 90],
                    af: [-5, -15],
                    ln: [-90, -110, -90],
                    lf: [90, 90, 90],
                },
                900,
                1600,
            ),
        ],
    },
    'giros-sentado': {
        view: 'front',
        frames: [
            f(
                pose(FRONT_SIT, {
                    t: [180, 172],
                    h: 172,
                    an: [50, 120],
                    af: [-10, 40],
                    ln: [130, 20, 60],
                    lf: [130, 20, 60],
                }),
                800,
                100,
            ),
            f(
                pose(FRONT_SIT, {
                    t: [180, 188],
                    h: 188,
                    af: [50, 120],
                    an: [-10, 40],
                    ln: [130, 20, 60],
                    lf: [130, 20, 60],
                }),
                800,
                100,
            ),
        ],
    },
    'elevacion-piernas': {
        frames: [
            f(
                pose(SUPINE, {
                    an: [80, 80],
                    af: [80, 80],
                    ln: [180, 180, 270],
                    lf: [180, 180, 270],
                }),
                600,
                300,
            ),
            f(
                pose(SUPINE, {
                    an: [80, 80],
                    af: [80, 80],
                    ln: [100, 100, 190],
                    lf: [100, 100, 190],
                }),
                1800,
                200,
            ),
        ],
    },
    escaladores: {
        frames: [
            f(pose(PLANK, { ln: [60, -40, -8] }), 700, 200),
            f(PLANK, 700, 100),
            f(pose(PLANK, { lf: [60, -40, -8] }), 700, 200),
            f(PLANK, 700, 100),
        ],
    },

    // Tren superior
    flexion: {
        frames: [
            f(PLANK, 1000, 200),
            f(
                pose(PLANK, {
                    t: [99, 99],
                    h: 102,
                    an: [-50, 50],
                    af: [-50, 50],
                    ln: [-81, -81, -8],
                    lf: [-81, -81, -8],
                }),
                1200,
                150,
            ),
        ],
    },
    'flexion-escapulas': {
        frames: [
            f(pose(PLANK, { t: [113, 117] }), 800, 200),
            f(pose(PLANK, { t: [116, 112] }), 800, 200),
        ],
    },
    'flexion-giro': {
        frames: [
            f(PLANK, 900, 100),
            f(
                pose(PLANK, {
                    t: [99, 99],
                    h: 102,
                    an: [-50, 50],
                    af: [-50, 50],
                    ln: [-81, -81, -8],
                    lf: [-81, -81, -8],
                }),
                1000,
                100,
            ),
            f(PLANK, 900, 100),
            f(pose(PLANK, { af: [175, 175], h: 150 }), 900, 800),
        ],
    },
    ytw: {
        frames: [
            f(pose(PRONE, { an: [100, 100], af: [100, 100] }), 800, 100),
            f(
                pose(PRONE, { an: [112, 112], af: [112, 112], t: [90, 97] }),
                700,
                600,
            ),
            f(pose(PRONE, { an: [-30, 60], af: [-30, 60] }), 900, 100),
            f(
                pose(PRONE, { an: [-45, 75], af: [-45, 75], t: [90, 97] }),
                700,
                600,
            ),
        ],
    },
    'jalon-boca-abajo': {
        frames: [
            f(
                pose(PRONE, { an: [100, 100], af: [100, 100], t: [90, 96] }),
                1000,
                200,
            ),
            f(
                pose(PRONE, { an: [-60, 70], af: [-60, 70], t: [90, 100] }),
                1000,
                700,
            ),
        ],
    },
    'flexion-pica': {
        frames: [
            f(
                {
                    t: [50, 45],
                    h: 30,
                    an: [40, 40],
                    af: [40, 40],
                    ln: [-35, -35, 60],
                    lf: [-35, -35, 60],
                },
                900,
                200,
            ),
            f(
                {
                    t: [35, 25],
                    h: 15,
                    an: [-45, 55],
                    af: [-45, 55],
                    ln: [-35, -35, 60],
                    lf: [-35, -35, 60],
                },
                1100,
                200,
            ),
        ],
    },
    'caminar-pared': {
        props: [{ kind: 'wall', x: -79 }],
        frames: [
            f(PLANK, 1300, 400),
            f(
                {
                    t: [15, 10],
                    h: 5,
                    an: [0, 0],
                    af: [0, 0],
                    ln: [-115, -115, -30],
                    lf: [-115, -115, -30],
                },
                2000,
                1600,
            ),
        ],
        still: 1,
    },
    'fondos-silla': {
        props: [{ kind: 'box', x: -44, w: 36, h: 32 }],
        frames: [
            f(
                pose(SIT_KNEES, {
                    t: [180, 180],
                    h: 180,
                    an: [-10, -10],
                    af: [-10, -10],
                    ln: [90, 0, 90],
                    lf: [90, 0, 90],
                }),
                1000,
                300,
            ),
            f(
                pose(SIT_KNEES, {
                    t: [175, 175],
                    h: 175,
                    an: [-75, 25],
                    af: [-75, 25],
                    ln: [110, 0, 90],
                    lf: [110, 0, 90],
                    x: 2,
                }),
                1000,
                200,
            ),
        ],
    },
    'remo-mesa': {
        props: [{ kind: 'table', x: -50, w: 100, h: 64 }],
        frames: [
            f(pose(SUPINE, { an: [178, 178], af: [178, 178] }), 1100, 200),
            f(
                pose(SUPINE, {
                    t: [-108, -108],
                    h: -112,
                    an: [140, 230],
                    af: [140, 230],
                    ln: [72, 72, 162],
                    lf: [72, 72, 162],
                }),
                1000,
                600,
            ),
        ],
    },
    'equilibrio-manos': {
        frames: [
            f(
                pose(DEEP, { t: [110, 120], h: 120, an: [5, 0], af: [5, 0] }),
                1200,
                300,
            ),
            f(
                {
                    t: [85, 95],
                    h: 100,
                    an: [-10, -10],
                    af: [-10, -10],
                    ln: [150, -60, -30],
                    lf: [150, -60, -30],
                },
                1200,
                1400,
            ),
        ],
    },

    // Tren inferior
    sentadilla: {
        frames: [
            f(pose(STAND, { an: [40, 60], af: [36, 56] }), 1000, 300),
            f(SQUAT, 1600, 300),
        ],
    },
    'sentadilla-salto': {
        frames: [
            f(SQUAT, 500, 100),
            f(
                pose(STAND, {
                    an: [-20, -10],
                    af: [-25, -15],
                    ln: [0, 0, 30],
                    lf: [0, 0, 30],
                    y: 26,
                }),
                350,
                0,
            ),
            f(pose(STAND, { an: [10, 20], af: [5, 15], y: 0 }), 300, 50),
        ],
    },
    'zancada-atras': {
        frames: [
            f(pose(STAND, { an: [0, 0], af: [0, 0] }), 1000, 200),
            f(
                pose(LUNGE, {
                    an: [0, 0],
                    af: [0, 0],
                    ln: [80, 0, 90],
                    lf: [-25, -95, -10],
                }),
                1200,
                300,
            ),
        ],
    },
    'zancadas-alternas': {
        frames: [
            f(STAND, 800, 100),
            f(
                pose(LUNGE, {
                    an: [0, 0],
                    af: [0, 0],
                    ln: [80, 0, 90],
                    lf: [-25, -95, -10],
                }),
                900,
                200,
            ),
            f(STAND, 800, 100),
            f(
                swap(
                    pose(LUNGE, {
                        an: [0, 0],
                        af: [0, 0],
                        ln: [80, 0, 90],
                        lf: [-25, -95, -10],
                    }),
                ),
                900,
                200,
            ),
        ],
    },
    'puente-cadera': {
        frames: [
            f(SUPINE_KNEES, 1000, 400),
            f(
                pose(SUPINE_KNEES, {
                    t: [-50, -55],
                    h: -70,
                    an: [80, 80],
                    af: [80, 80],
                    ln: [95, 0, 90],
                    lf: [95, 0, 90],
                }),
                1200,
                900,
            ),
        ],
    },
    'puente-una-pierna': {
        frames: [
            f(pose(SUPINE_KNEES, { ln: [160, 160, 250] }), 1000, 400),
            f(
                pose(SUPINE_KNEES, {
                    t: [-50, -55],
                    h: -70,
                    an: [80, 80],
                    af: [80, 80],
                    ln: [125, 125, 215],
                    lf: [95, 0, 90],
                }),
                1200,
                900,
            ),
        ],
    },
    'marcha-puente': {
        frames: [
            f(
                pose(SUPINE_KNEES, {
                    t: [-50, -55],
                    h: -70,
                    an: [80, 80],
                    af: [80, 80],
                    ln: [95, 0, 90],
                    lf: [95, 0, 90],
                }),
                800,
                200,
            ),
            f(
                pose(SUPINE_KNEES, {
                    t: [-50, -55],
                    h: -70,
                    an: [80, 80],
                    af: [80, 80],
                    ln: [160, 50, 130],
                    lf: [95, 0, 90],
                }),
                800,
                400,
            ),
            f(
                pose(SUPINE_KNEES, {
                    t: [-50, -55],
                    h: -70,
                    an: [80, 80],
                    af: [80, 80],
                    ln: [95, 0, 90],
                    lf: [95, 0, 90],
                }),
                800,
                200,
            ),
            f(
                pose(SUPINE_KNEES, {
                    t: [-50, -55],
                    h: -70,
                    an: [80, 80],
                    af: [80, 80],
                    lf: [160, 50, 130],
                    ln: [95, 0, 90],
                }),
                800,
                400,
            ),
        ],
    },
    'elevacion-talones': {
        frames: [
            f(STAND, 900, 200),
            f(pose(STAND, { y: 9, ln: [0, 0, 20], lf: [0, 0, 20] }), 900, 600),
        ],
    },
    'talones-una-pierna': {
        props: [{ kind: 'wall', x: 34 }],
        frames: [
            f(pose(STAND, { an: [80, 90], lf: [-20, -100, -10] }), 900, 200),
            f(
                pose(STAND, {
                    an: [75, 85],
                    ln: [0, 0, 20],
                    lf: [-20, -100, -10],
                    y: 9,
                }),
                900,
                600,
            ),
        ],
    },
    'equilibrio-un-pie': {
        frames: [
            f(
                pose(STAND, {
                    an: [30, 40],
                    af: [-30, -20],
                    ln: [5, -5, 90],
                    lf: [80, -10, 70],
                }),
                1300,
                1000,
            ),
            f(
                pose(STAND, {
                    an: [30, 40],
                    af: [-30, -20],
                    ln: [5, -5, 90],
                    lf: [-30, -40, 0],
                }),
                1300,
                1000,
            ),
        ],
    },
    'sentadilla-bulgara': {
        props: [{ kind: 'chair', x: -66, facing: 1 }],
        frames: [
            f(
                pose(STAND, {
                    an: [20, 40],
                    af: [-10, 20],
                    ln: [25, -5, 90],
                    lf: [-20, -105, -90],
                }),
                1100,
                200,
            ),
            f(
                pose(STAND, {
                    t: [172, 172],
                    an: [30, 60],
                    af: [-10, 30],
                    ln: [80, -10, 90],
                    lf: [-30, -164, -90],
                    x: -19,
                }),
                1300,
                300,
            ),
        ],
    },
    nordico: {
        frames: [
            f(pose(KNEEL, { an: [40, 90], af: [40, 90] }), 900, 300),
            f(
                pose(KNEEL, {
                    t: [130, 130],
                    h: 130,
                    an: [70, 100],
                    af: [70, 100],
                    ln: [-50, -90, -90],
                    lf: [-50, -90, -90],
                    x: 31,
                }),
                2600,
                200,
            ),
            f(
                pose(PRONE, { t: [95, 95], an: [20, 20], af: [20, 20], x: 40 }),
                900,
                300,
            ),
        ],
    },
    'sentadilla-pared': {
        props: [{ kind: 'wall', x: -22 }],
        frames: [
            f(
                pose(STAND, {
                    an: [90, 90],
                    af: [90, 90],
                    ln: [90, 0, 90],
                    lf: [90, 0, 90],
                }),
                1500,
                1500,
            ),
            f(
                pose(STAND, {
                    an: [88, 88],
                    af: [88, 88],
                    ln: [90, 0, 90],
                    lf: [90, 0, 90],
                    t: [180, 179],
                }),
                1500,
                1500,
            ),
        ],
    },
    'patada-atras': {
        frames: [
            f(pose(PRONE, { an: [0, 90], af: [0, 90] }), 900, 200),
            f(
                pose(PRONE, {
                    an: [0, 90],
                    af: [0, 90],
                    ln: [-110, -110, -100],
                }),
                900,
                600,
            ),
        ],
    },
    'elevacion-lateral': {
        view: 'front',
        frames: [
            f(pose(FRONT, { af: [60, 90] }), 1100, 200),
            f(
                pose(FRONT, { af: [60, 90], t: [180, 176], ln: [50, 50, 100] }),
                1100,
                900,
            ),
        ],
    },
    'patada-lenta': {
        frames: [
            f(pose(STAND, { an: [40, 90], af: [40, 90] }), 1000, 200),
            f(
                pose(STAND, { an: [40, 90], af: [40, 90], ln: [95, 0, 90] }),
                1000,
                200,
            ),
            f(
                pose(STAND, { an: [40, 90], af: [40, 90], ln: [95, 95, 170] }),
                1300,
                700,
            ),
            f(
                pose(STAND, { an: [40, 90], af: [40, 90], ln: [95, 0, 90] }),
                1000,
                200,
            ),
        ],
    },
    'aductores-lado': {
        // De frente, acostado de lado: sube la pierna de abajo (la otra, doblada y apoyada adelante).
        view: 'front',
        frames: [
            f(
                {
                    t: [-90, -90],
                    h: -95,
                    an: [10, 0],
                    af: [90, 90],
                    ln: [125, 15, 90],
                    lf: [-90, -90, -90],
                },
                900,
                200,
            ),
            f(
                {
                    t: [-90, -90],
                    h: -95,
                    an: [10, 0],
                    af: [90, 90],
                    ln: [125, 15, 90],
                    lf: [-72, -72, -80],
                },
                900,
                700,
            ),
        ],
    },
    'saltos-patinador': {
        view: 'front',
        frames: [
            f(
                pose(FRONT, {
                    x: -40,
                    t: [170, 170],
                    an: [-40, -30],
                    af: [60, 60],
                    ln: [10, 0, 30],
                    lf: [-30, 30, 40],
                }),
                500,
                200,
            ),
            f(
                pose(FRONT, {
                    x: 0,
                    y: 18,
                    an: [20, 10],
                    af: [20, 10],
                    ln: [10, 0, 30],
                    lf: [10, 0, 30],
                }),
                300,
                0,
            ),
            f(
                pose(FRONT, {
                    x: 40,
                    t: [190, 190],
                    af: [-40, -30],
                    an: [60, 60],
                    lf: [10, 0, 30],
                    ln: [-30, 30, 40],
                }),
                300,
                200,
            ),
            f(
                pose(FRONT, {
                    x: 0,
                    y: 18,
                    an: [20, 10],
                    af: [20, 10],
                    ln: [10, 0, 30],
                    lf: [10, 0, 30],
                }),
                500,
                0,
            ),
        ],
    },
};

export function demoFor(name: string | null | undefined): Demo | null {
    return name ? (DEMOS[name] ?? null) : null;
}
