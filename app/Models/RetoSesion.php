<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * Una sesión del pool de un reto de Entrenar. Cada día se hace una sola,
 * elegida al azar (App\Support\SesionDelDia); la persona no ve el resto
 * del pool.
 *
 * @property string $id
 * @property string $reto_id
 * @property string $title
 * @property string|null $description
 * @property string $status
 * @property int $sort_order
 * @property Carbon $created_at
 * @property Carbon $updated_at
 * @property-read Reto $reto
 * @property-read Collection<int, RetoSesionPaso> $pasos
 * @property-read list<array{title: string, detail: string, seconds: int, demo: string|null, easier: string|null, harder: string|null, video_url: string|null}> $steps
 */
class RetoSesion extends Model
{
    use HasUuids;

    protected $table = 'reto_sesiones';

    /** En preparación: no entra al sorteo diario. */
    public const DRAFT = 'draft';

    public const PUBLISHED = 'published';

    public const ARCHIVED = 'archived';

    protected $fillable = ['reto_id', 'title', 'description', 'status', 'sort_order'];

    /** @return HasMany<Entrenamiento, $this> */
    public function entrenamientos(): HasMany
    {
        return $this->hasMany(Entrenamiento::class, 'reto_sesion_id');
    }

    /** @return HasMany<RetoSesionPaso, $this> */
    public function pasos(): HasMany
    {
        return $this->hasMany(RetoSesionPaso::class)->orderBy('sort_order');
    }

    /**
     * Los pasos como los ve quien entrena.
     *
     * @return Attribute<list<array{title: string, detail: string, seconds: int, demo: string|null, easier: string|null, harder: string|null, video_url: string|null}>, never>
     */
    protected function steps(): Attribute
    {
        return Attribute::get(fn () => array_values($this->pasos->map(fn (RetoSesionPaso $p) => $p->toStep())->all()));
    }

    /** @return BelongsTo<Reto, $this> */
    public function reto(): BelongsTo
    {
        return $this->belongsTo(Reto::class);
    }

    /** Duración total, en segundos. */
    public function totalSeconds(): int
    {
        return (int) $this->pasos->sum('seconds');
    }
}
