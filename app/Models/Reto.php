<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * Reto con su entrenamiento guiado (`steps`):
 *  - práctica: de una habilidad, se hace por semanas y da medallas;
 *  - secreto: uno por habilidad, aparece tras `secret_weeks` semanas
 *    válidas; se repite libremente y lleva a pedir revisión;
 *  - suelto (en la pantalla, "Entrenar"): sin habilidad (movilidad y
 *    fortalecimiento), por semanas y con medallas, sin efecto en el árbol.
 *    No tiene pasos propios: cada día toca una sesión de su pool
 *    (`sesiones`, App\Support\SesionDelDia).
 *
 * @property string $id
 * @property string|null $habilidad_id
 * @property string $kind
 * @property string|null $category
 * @property string|null $icon
 * @property string $title
 * @property string|null $description
 * @property list<array{title: string, detail: string, seconds: int, demo?: string|null}> $steps
 * @property int $sort_order
 * @property Carbon|null $archived_at
 * @property Carbon $created_at
 * @property Carbon $updated_at
 * @property-read Habilidad|null $habilidad
 * @property-read Collection<int, RetoSesion> $sesiones
 * @property-read Collection<int, RetoSesion> $todasLasSesiones
 */
class Reto extends Model
{
    use HasUuids;

    public const PRACTICA = 'practica';

    public const SECRETO = 'secreto';

    public const SUELTO = 'suelto';

    public const KINDS = [self::PRACTICA, self::SECRETO, self::SUELTO];

    /** Tipos de grupo de Entrenar que se eligen en el editor (la categoría empieza con el tipo). */
    public const TIPOS = ['movilidad', 'fuerza', 'otro'];

    /** Grupos de Entrenar (retos sueltos). */
    public const CATEGORIES = [
        'movilidad-general', 'movilidad-superior', 'movilidad-inferior',
        'fuerza-core', 'fuerza-superior', 'fuerza-inferior',
    ];

    protected $table = 'retos';

    protected $fillable = ['habilidad_id', 'kind', 'category', 'icon', 'title', 'description', 'steps', 'sort_order', 'archived_at'];

    protected function casts(): array
    {
        return [
            'steps' => 'array',
            'archived_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<Habilidad, $this> */
    public function habilidad(): BelongsTo
    {
        return $this->belongsTo(Habilidad::class);
    }

    /**
     * El pool de Entrenar: solo las sesiones publicadas, con sus pasos.
     *
     * @return HasMany<RetoSesion, $this>
     */
    public function sesiones(): HasMany
    {
        return $this->hasMany(RetoSesion::class)
            ->where('status', RetoSesion::PUBLISHED)
            ->orderBy('sort_order')
            ->with('pasos.ejercicio');
    }

    /**
     * Todas las sesiones del grupo, también borradores y archivadas (editor).
     *
     * @return HasMany<RetoSesion, $this>
     */
    public function todasLasSesiones(): HasMany
    {
        return $this->hasMany(RetoSesion::class)->orderBy('sort_order');
    }

    /** @return HasMany<RetoSemana, $this> */
    public function semanas(): HasMany
    {
        return $this->hasMany(RetoSemana::class);
    }

    /** Tipo del grupo de Entrenar (movilidad, fuerza u otro), según su categoría. */
    public function tipo(): string
    {
        $tipo = explode('-', (string) $this->category)[0];

        return in_array($tipo, self::TIPOS, true) ? $tipo : 'otro';
    }

    /** Se hace por semanas (práctica y sueltos); el secreto, no. */
    public function isWeekly(): bool
    {
        return $this->kind !== self::SECRETO;
    }

    /**
     * Duración total del entrenamiento guiado, en segundos. En Entrenar, el
     * promedio de las sesiones del pool (cada día dura un poco distinto).
     */
    public function totalSeconds(): int
    {
        if ($this->kind === self::SUELTO) {
            $sesiones = $this->sesiones;

            return $sesiones->isEmpty() ? 0 : (int) round($sesiones->avg(fn (RetoSesion $s) => $s->totalSeconds()));
        }

        return (int) array_sum(array_column($this->steps, 'seconds'));
    }
}
