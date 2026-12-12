<?php

namespace App\Support;

use App\Models\Entrenamiento;
use App\Models\Reto;
use App\Models\RetoSesion;
use Carbon\CarbonImmutable;

/**
 * Qué sesión del pool le toca hoy a una persona en un reto de Entrenar
 * (decisiones del usuario, 2026-12-12):
 *
 *  - al azar, pero **fija durante el día**: se calcula a partir de la persona,
 *    el reto y la fecha, así recargar la página no la cambia (no hay botón
 *    para cambiarla: "lo que tocó, tocó");
 *  - **sin repetir las últimas**: se descartan las sesiones de los últimos
 *    entrenamientos completados antes de hoy (todas menos dos del pool), así
 *    en una semana se recorre casi todo el pool;
 *  - el pool no viaja al navegador: solo la sesión del día.
 *
 * "Hoy" es el de RetosDemo::today() (puede estar simulado para los admins).
 * No guarda nada: el entrenamiento anota qué sesión se hizo al iniciarlo.
 */
final class SesionDelDia
{
    public static function para(string $userId, Reto $reto, CarbonImmutable $today): ?RetoSesion
    {
        $pool = $reto->sesiones;

        if ($pool->isEmpty()) {
            return null;
        }

        $candidatas = $pool->whereNotIn('id', self::recientes($userId, $reto, $today, self::descartar($pool->count())))->values();

        if ($candidatas->isEmpty()) {
            $candidatas = $pool->values();
        }

        $seed = crc32("{$userId}|{$reto->id}|{$today->toDateString()}");

        return $candidatas[$seed % $candidatas->count()];
    }

    /** Cuántas de las últimas se descartan: todas menos dos (al menos la de la última vez). */
    public static function descartar(int $poolSize): int
    {
        return $poolSize < 2 ? 0 : max(1, $poolSize - 2);
    }

    /**
     * Las últimas sesiones distintas que completó antes de hoy, de la más
     * reciente a la más vieja.
     *
     * @return list<string>
     */
    private static function recientes(string $userId, Reto $reto, CarbonImmutable $today, int $cuantas): array
    {
        if ($cuantas === 0) {
            return [];
        }

        $ids = [];

        $hechas = Entrenamiento::where('user_id', $userId)
            ->where('reto_id', $reto->id)
            ->whereNotNull('completed_at')
            ->whereNotNull('reto_sesion_id')
            ->where('completed_on', '<', $today->toDateString())
            ->orderByDesc('completed_on')
            ->orderByDesc('completed_at')
            ->limit(50)
            ->pluck('reto_sesion_id');

        foreach ($hechas as $id) {
            if (is_string($id) && ! in_array($id, $ids, true)) {
                $ids[] = $id;

                if (count($ids) === $cuantas) {
                    break;
                }
            }
        }

        return $ids;
    }
}
