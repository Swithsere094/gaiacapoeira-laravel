/**
 * Íconos de las habilidades y de las categorías de retos sueltos, para
 * reconocerlos de un vistazo.
 *
 * Las habilidades guardan el nombre del ícono en `habilidades.icon` (lo
 * asigna la migración add_icon_to_habilidades; más adelante, el editor de
 * contenido). Solo valen los nombres de esta lista: uno desconocido o vacío
 * usa el genérico. tests/Unit/IconsTest.php verifica que los íconos de la
 * migración existan acá.
 */
import {
    Activity,
    ArrowDownToLine,
    AudioLines,
    Bell,
    BicepsFlexed,
    BookOpen,
    Brush,
    Compass,
    Crown,
    Disc3,
    Drill,
    Drum,
    Dumbbell,
    Feather,
    Flame,
    Footprints,
    Hand,
    HeartPulse,
    LayoutGrid,
    ListMusic,
    Megaphone,
    Mic,
    MicVocal,
    Moon,
    Mountain,
    MoveHorizontal,
    Music2,
    Music3,
    Music4,
    PawPrint,
    PersonStanding,
    Redo2,
    RefreshCcw,
    RotateCcw,
    RotateCw,
    Scale,
    Shield,
    ShieldHalf,
    Shuffle,
    Target,
    Timer,
    Tornado,
    Users,
    Wind,
    Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export const SKILL_ICONS: Record<string, LucideIcon> = {
    'arrow-down-to-line': ArrowDownToLine,
    activity: Activity,
    'audio-lines': AudioLines,
    bell: Bell,
    'biceps-flexed': BicepsFlexed,
    'book-open': BookOpen,
    brush: Brush,
    compass: Compass,
    crown: Crown,
    'disc-3': Disc3,
    drill: Drill,
    drum: Drum,
    dumbbell: Dumbbell,
    feather: Feather,
    flame: Flame,
    footprints: Footprints,
    hand: Hand,
    'heart-pulse': HeartPulse,
    'layout-grid': LayoutGrid,
    'list-music': ListMusic,
    megaphone: Megaphone,
    mic: Mic,
    'mic-vocal': MicVocal,
    moon: Moon,
    mountain: Mountain,
    'move-horizontal': MoveHorizontal,
    'music-2': Music2,
    'music-3': Music3,
    'music-4': Music4,
    'paw-print': PawPrint,
    'person-standing': PersonStanding,
    'redo-2': Redo2,
    'refresh-ccw': RefreshCcw,
    'rotate-ccw': RotateCcw,
    'rotate-cw': RotateCw,
    scale: Scale,
    shield: Shield,
    'shield-half': ShieldHalf,
    shuffle: Shuffle,
    timer: Timer,
    tornado: Tornado,
    users: Users,
    wind: Wind,
    zap: Zap,
};

/** Íconos de los grupos de Entrenar (App\Models\Reto::CATEGORIES). */
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
    'movilidad-general': PersonStanding,
    'movilidad-superior': Hand,
    'movilidad-inferior': Footprints,
    'fuerza-core': Shield,
    'fuerza-superior': BicepsFlexed,
    'fuerza-inferior': Dumbbell,
};

/** Ícono de una habilidad (el genérico si no tiene o no se reconoce). */
export function skillIcon(name: string | null | undefined): LucideIcon {
    return (name && SKILL_ICONS[name]) || Target;
}

/**
 * Ícono de un grupo de Entrenar: el elegido en el editor (`icon`) o, si no
 * tiene, el de su categoría.
 */
export function categoryIcon(
    category: string | null | undefined,
    icon?: string | null,
): LucideIcon {
    return (
        (icon && SKILL_ICONS[icon]) ||
        (category && CATEGORY_ICONS[category]) ||
        Target
    );
}
