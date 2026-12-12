<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Un paso de una sesión de Entrenar: un ejercicio del catálogo (con
 * indicaciones propias opcionales en `detail`, que reemplazan las del
 * ejercicio) o un paso libre (sin ejercicio: `title`, `detail` y `demo`
 * propios, ej. calentamiento, estiramiento de cierre, descanso).
 *
 * @property string $id
 * @property string $reto_sesion_id
 * @property string|null $ejercicio_id
 * @property string|null $title
 * @property string|null $detail
 * @property string|null $demo
 * @property int $seconds
 * @property int $sort_order
 * @property Carbon $created_at
 * @property Carbon $updated_at
 * @property-read Ejercicio|null $ejercicio
 * @property-read RetoSesion $sesion
 */
class RetoSesionPaso extends Model
{
    use HasUuids;

    protected $table = 'reto_sesion_pasos';

    protected $fillable = ['reto_sesion_id', 'ejercicio_id', 'title', 'detail', 'demo', 'seconds', 'sort_order'];

    protected function casts(): array
    {
        return [
            'seconds' => 'integer',
            'sort_order' => 'integer',
        ];
    }

    /** @return BelongsTo<Ejercicio, $this> */
    public function ejercicio(): BelongsTo
    {
        return $this->belongsTo(Ejercicio::class);
    }

    /** @return BelongsTo<RetoSesion, $this> */
    public function sesion(): BelongsTo
    {
        return $this->belongsTo(RetoSesion::class, 'reto_sesion_id');
    }

    /**
     * Cómo lo ve quien entrena (misma forma que los pasos de los retos del
     * árbol, más las opciones y el video del ejercicio).
     *
     * @return array{title: string, detail: string, seconds: int, demo: string|null, easier: string|null, harder: string|null, video_url: string|null}
     */
    public function toStep(): array
    {
        $ejercicio = $this->ejercicio;

        return [
            'title' => $ejercicio->name ?? (string) $this->title,
            'detail' => $this->detail ?? $ejercicio->instructions ?? '',
            'seconds' => $this->seconds,
            'demo' => $ejercicio ? $ejercicio->demo : $this->demo,
            'easier' => $ejercicio?->easier,
            'harder' => $ejercicio?->harder,
            'video_url' => $ejercicio?->video_url,
        ];
    }
}
