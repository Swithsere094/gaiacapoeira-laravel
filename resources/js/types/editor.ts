/** Ejercicio del catálogo de Entrenar, como lo ve el editor. */
export interface EjercicioEditable {
    id: string;
    name: string;
    instructions: string;
    easier: string | null;
    harder: string | null;
    /** Demostración animada (nombre en lib/demos/library.ts). */
    demo: string | null;
    video_url: string | null;
    /** Dónde se usa: "Grupo · Sesión". */
    usos: string[];
}

export type SesionStatus = 'draft' | 'published' | 'archived';

export type GrupoTipo = 'movilidad' | 'fuerza' | 'otro';

/** Grupo de Entrenar en el editor. */
export interface GrupoEditable {
    id: string;
    title: string;
    description: string | null;
    category: string | null;
    tipo: GrupoTipo;
    icon: string | null;
    archived: boolean;
    /** Semanas hechas (con alguna, no se puede eliminar: se archiva). */
    semanas: number;
}

/** Un paso mientras se arma la sesión (`key` es solo del navegador). */
export interface PasoEditable {
    key: string;
    ejercicio_id: string | null;
    /** Solo pasos libres. */
    title: string | null;
    /** Libres: su texto. Con ejercicio: indicaciones propias (reemplazan las del ejercicio). */
    detail: string | null;
    /** Solo pasos libres. */
    demo: string | null;
    seconds: number;
}

export const STATUS_LABELS: Record<SesionStatus, string> = {
    draft: 'Borrador',
    published: 'Publicada',
    archived: 'Archivada',
};

/** Duración recomendada de una sesión, en minutos. */
export const SESION_MINUTOS = { min: 10, max: 20 };
