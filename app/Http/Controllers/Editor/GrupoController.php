<?php

namespace App\Http\Controllers\Editor;

use App\Http\Controllers\Controller;
use App\Models\Reto;
use App\Models\RetoSesion;
use App\Support\ArbolView;
use App\Support\Orden;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Grupos de Entrenar (retos sueltos) en el editor (permiso `retos.editar`).
 * Un grupo con semanas hechas no se borra: se archiva (deja de ofrecerse y
 * nadie pierde sus medallas).
 */
class GrupoController extends Controller
{
    public function index(Request $request): Response
    {
        $grupos = Reto::with('todasLasSesiones.pasos')->withCount('semanas')
            ->where('kind', Reto::SUELTO)->orderBy('sort_order')->get();

        return Inertia::render('retos/editor/index', [
            'grupos' => $grupos->map(fn (Reto $g) => [
                ...$this->grupo($g),
                'semanas' => $g->semanas_count,
                'sesiones' => [
                    'published' => $g->todasLasSesiones->where('status', RetoSesion::PUBLISHED)->count(),
                    'draft' => $g->todasLasSesiones->where('status', RetoSesion::DRAFT)->count(),
                    'archived' => $g->todasLasSesiones->where('status', RetoSesion::ARCHIVED)->count(),
                ],
                'minutes' => $this->promedio($g),
            ]),
            'pending_reviews' => ArbolView::pendingReviews($request->user()),
        ]);
    }

    public function show(Request $request, Reto $reto): Response
    {
        $this->ensureGrupo($reto);
        $reto->load('todasLasSesiones.pasos')->loadCount('semanas');
        $entrenadas = RetoSesion::where('reto_id', $reto->id)->withCount(['entrenamientos' => fn ($q) => $q->whereNotNull('completed_at')])
            ->pluck('entrenamientos_count', 'id');

        return Inertia::render('retos/editor/grupo', [
            'grupo' => [...$this->grupo($reto), 'semanas' => $reto->semanas_count],
            'sesiones' => $reto->todasLasSesiones->map(fn (RetoSesion $s) => [
                'id' => $s->id,
                'title' => $s->title,
                'description' => $s->description,
                'status' => $s->status,
                'minutes' => round($s->totalSeconds() / 60, 1),
                'pasos' => $s->pasos->count(),
                'entrenamientos' => (int) ($entrenadas[$s->id] ?? 0),
            ]),
            'pending_reviews' => ArbolView::pendingReviews($request->user()),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);

        $reto = Reto::create([
            'kind' => Reto::SUELTO,
            'category' => $data['tipo'],
            'icon' => $data['icon'],
            'title' => $data['title'],
            'description' => $data['description'],
            // Los pasos están en las sesiones del pool.
            'steps' => [],
            'sort_order' => (int) Reto::where('kind', Reto::SUELTO)->max('sort_order') + 1,
        ]);

        return redirect("/retos/editor/grupos/{$reto->id}")
            ->with('success', 'Grupo creado. Ahora arma sus sesiones: no se ofrece hasta tener al menos una publicada.');
    }

    public function update(Request $request, Reto $reto): RedirectResponse
    {
        $this->ensureGrupo($reto);
        $data = $this->validated($request);

        $reto->update([
            // La categoría vieja (ej. "fuerza-core") se conserva si no cambia el tipo.
            'category' => $reto->tipo() === $data['tipo'] ? $reto->category : $data['tipo'],
            'icon' => $data['icon'],
            'title' => $data['title'],
            'description' => $data['description'],
        ]);

        return back()->with('success', 'Cambios guardados.');
    }

    public function archive(Reto $reto): RedirectResponse
    {
        $this->ensureGrupo($reto);
        $reto->update(['archived_at' => now()]);

        return back()->with('success', "«{$reto->title}» archivado: ya no se ofrece. Quien lo tenga en curso puede terminar su semana.");
    }

    public function restore(Reto $reto): RedirectResponse
    {
        $this->ensureGrupo($reto);
        $reto->update(['archived_at' => null]);

        return back()->with('success', "«{$reto->title}» vuelve a ofrecerse.");
    }

    public function move(Request $request, Reto $reto): RedirectResponse
    {
        $this->ensureGrupo($reto);
        $direction = $request->validate(['direction' => ['required', Rule::in(['up', 'down'])]])['direction'];

        Orden::mover(Reto::where('kind', Reto::SUELTO)->orderBy('sort_order')->orderBy('title')->get(), $reto, $direction);

        return back();
    }

    public function destroy(Reto $reto): RedirectResponse
    {
        $this->ensureGrupo($reto);

        if ($reto->semanas()->exists()) {
            return back()->with('error', 'Este grupo ya tiene semanas hechas (y medallas): archívalo en lugar de eliminarlo.');
        }

        $reto->delete();

        return redirect('/retos/editor')->with('success', 'Grupo eliminado.');
    }

    private function ensureGrupo(Reto $reto): void
    {
        abort_unless($reto->kind === Reto::SUELTO, 404);
    }

    /** @return array<string, mixed> */
    private function grupo(Reto $g): array
    {
        return [
            'id' => $g->id,
            'title' => $g->title,
            'description' => $g->description,
            'category' => $g->category,
            'tipo' => $g->tipo(),
            'icon' => $g->icon,
            'archived' => $g->archived_at !== null,
        ];
    }

    /** Duración promedio de las sesiones publicadas, en minutos. */
    private function promedio(Reto $g): int
    {
        $publicadas = $g->todasLasSesiones->where('status', RetoSesion::PUBLISHED);

        return $publicadas->isEmpty() ? 0 : (int) round($publicadas->avg(fn (RetoSesion $s) => $s->totalSeconds()) / 60);
    }

    /** @return array{title: string, description: string|null, tipo: string, icon: string|null} */
    private function validated(Request $request): array
    {
        /** @var array{title: string, description: string|null, tipo: string, icon: string|null} */
        return $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:1000'],
            'tipo' => ['required', Rule::in(Reto::TIPOS)],
            // Nombre de SKILL_ICONS (resources/js/lib/icons.ts).
            'icon' => ['nullable', 'string', 'max:40', 'regex:/^[a-z0-9-]+$/'],
        ]);
    }
}
