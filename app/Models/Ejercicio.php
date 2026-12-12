<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * Ejercicio del catálogo de Entrenar: se escribe una vez y lo usan todas las
 * sesiones que lo necesiten (`reto_sesion_pasos`). `demo` es un nombre de
 * resources/js/lib/demos/library.ts; `video_url`, un video de YouTube o Vimeo.
 *
 * @property string $id
 * @property string $name
 * @property string $instructions
 * @property string|null $easier
 * @property string|null $harder
 * @property string|null $demo
 * @property string|null $video_url
 * @property Carbon $created_at
 * @property Carbon $updated_at
 */
class Ejercicio extends Model
{
    use HasUuids;

    protected $fillable = ['name', 'instructions', 'easier', 'harder', 'demo', 'video_url'];

    /** @return HasMany<RetoSesionPaso, $this> */
    public function pasos(): HasMany
    {
        return $this->hasMany(RetoSesionPaso::class);
    }
}
