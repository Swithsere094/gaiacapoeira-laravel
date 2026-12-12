<?php

namespace App\Http\Controllers\Editor;

use App\Http\Controllers\Controller;
use App\Models\Ejercicio;
use App\Models\Reto;
use App\Models\RetoSesion;
use App\Models\RetoSesionPaso;
use App\Support\ArbolView;
use App\Support\Orden;
use App\Support\RetosView;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Sesiones de un grupo de Entrenar en el editor (permiso `retos.editar`).
 * Una sesión nueva empieza en borrador (no entra al sorteo diario) hasta
 * que se publica; una ya entrenada no se borra, se archiva.
 */
class SesionController extends Controller
{
    /** Máximo de pasos por sesión. */
    public const MAX_PASOS = 40;

    public function store(Request $request, Reto $reto): RedirectResponse
    {
        abort_unless($reto->kind === Reto::SUELTO, 404);
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $sesion = RetoSesion::create([
            ...$data,
            'reto_id' => $reto->id,
            'status' => RetoSesion::DRAFT,
            'sort_order' => (int) $reto->todasLasSesiones()->max('sort_order') + 1,
        ]);

        return redirect("/retos/editor/sesiones/{$sesion->id}")
            ->with('success', 'Sesión creada como borrador: agrega sus pasos y publícala cuando esté lista.');
    }

    public function edit(Request $request, RetoSesion $sesion): Response
    {
        $sesion->load(['reto', 'pasos']);

        return Inertia::render('retos/editor/sesion', [
            'sesion' => [
                'id' => $sesion->id,
                'title' => $sesion->title,
                'description' => $sesion->description,
                'status' => $sesion->status,
                'grupo' => [
                    'id' => $sesion->reto->id,
                    'title' => $sesion->reto->title,
                    'category' => $sesion->reto->category,
                    'icon' => $sesion->reto->icon,
                ],
                'entrenamientos' => $sesion->entrenamientos()->whereNotNull('completed_at')->count(),
            ],
            'pasos' => $sesion->pasos->map(fn (RetoSesionPaso $p) => [
                'id' => $p->id,
                'ejercicio_id' => $p->ejercicio_id,
                'title' => $p->title,
                'detail' => $p->detail,
                'demo' => $p->demo,
                'seconds' => $p->seconds,
            ]),
            'ejercicios' => Ejercicio::orderBy('name')->get(['id', 'name', 'instructions', 'easier', 'harder', 'demo', 'video_url']),
            'pending_reviews' => ArbolView::pendingReviews($request->user()),
        ]);
    }

    public function update(Request $request, RetoSesion $sesion): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'pasos' => ['present', 'array', 'max:'.self::MAX_PASOS],
            'pasos.*.ejercicio_id' => ['nullable', 'string', Rule::exists('ejercicios', 'id')],
            // Pasos libres: título y texto propios.
            'pasos.*.title' => ['nullable', 'required_without:pasos.*.ejercicio_id', 'string', 'max:120'],
            'pasos.*.detail' => ['nullable', 'required_without:pasos.*.ejercicio_id', 'string', 'max:2000'],
            'pasos.*.demo' => ['nullable', 'string', 'max:60', 'regex:/^[a-z0-9-]+$/'],
            'pasos.*.seconds' => ['required', 'integer', 'min:5', 'max:3600'],
        ], [
            'pasos.max' => 'Una sesión puede tener hasta '.self::MAX_PASOS.' pasos.',
            'pasos.*.title.required_without' => 'Cada paso libre necesita un título.',
            'pasos.*.detail.required_without' => 'Cada paso libre necesita su texto.',
            'pasos.*.seconds.min' => 'Cada paso dura al menos 5 segundos.',
            'pasos.*.seconds.max' => 'Un paso dura como mucho una hora.',
        ]);

        /** @var list<array{ejercicio_id?: string|null, title?: string|null, detail?: string|null, demo?: string|null, seconds: int}> $pasos */
        $pasos = $data['pasos'];

        if ($sesion->status === RetoSesion::PUBLISHED && $pasos === []) {
            return back()->with('error', 'Una sesión publicada necesita al menos un paso. Pásala a borrador si quieres vaciarla.');
        }

        DB::transaction(function () use ($sesion, $data, $pasos) {
            $sesion->update(['title' => $data['title'], 'description' => $data['description'] ?? null]);
            $sesion->pasos()->delete();

            foreach ($pasos as $i => $p) {
                $ejercicio = $p['ejercicio_id'] ?? null;

                $sesion->pasos()->create([
                    'ejercicio_id' => $ejercicio,
                    // Con ejercicio, el título y la demostración son los suyos.
                    'title' => $ejercicio ? null : ($p['title'] ?? null),
                    'detail' => filled($p['detail'] ?? null) ? $p['detail'] : null,
                    'demo' => $ejercicio ? null : ($p['demo'] ?? null),
                    'seconds' => $p['seconds'],
                    'sort_order' => $i,
                ]);
            }
        });

        return back()->with('success', 'Sesión guardada.');
    }

    public function status(Request $request, RetoSesion $sesion): RedirectResponse
    {
        $status = $request->validate([
            'status' => ['required', Rule::in([RetoSesion::DRAFT, RetoSesion::PUBLISHED, RetoSesion::ARCHIVED])],
        ])['status'];

        if ($status === RetoSesion::PUBLISHED && ! $sesion->pasos()->exists()) {
            return back()->with('error', 'Agrega al menos un paso antes de publicarla.');
        }

        $sesion->update(['status' => $status]);

        return back()->with('success', match ($status) {
            RetoSesion::PUBLISHED => "«{$sesion->title}» publicada: desde ahora puede tocar en el sorteo diario.",
            RetoSesion::ARCHIVED => "«{$sesion->title}» archivada: ya no toca en el sorteo.",
            default => "«{$sesion->title}» pasó a borrador: no toca en el sorteo hasta publicarla.",
        });
    }

    public function duplicate(RetoSesion $sesion): RedirectResponse
    {
        $copia = DB::transaction(function () use ($sesion) {
            $copia = RetoSesion::create([
                'reto_id' => $sesion->reto_id,
                'title' => "Copia de {$sesion->title}",
                'description' => $sesion->description,
                'status' => RetoSesion::DRAFT,
                'sort_order' => (int) RetoSesion::where('reto_id', $sesion->reto_id)->max('sort_order') + 1,
            ]);

            foreach ($sesion->pasos as $paso) {
                $copia->pasos()->create($paso->only(['ejercicio_id', 'title', 'detail', 'demo', 'seconds', 'sort_order']));
            }

            return $copia;
        });

        return redirect("/retos/editor/sesiones/{$copia->id}")->with('success', 'Copia creada como borrador.');
    }

    public function move(Request $request, RetoSesion $sesion): RedirectResponse
    {
        $direction = $request->validate(['direction' => ['required', Rule::in(['up', 'down'])]])['direction'];

        Orden::mover(RetoSesion::where('reto_id', $sesion->reto_id)->orderBy('sort_order')->orderBy('title')->get(), $sesion, $direction);

        return back();
    }

    public function destroy(RetoSesion $sesion): RedirectResponse
    {
        if ($sesion->entrenamientos()->exists()) {
            return back()->with('error', 'Alguien ya entrenó esta sesión: archívala en lugar de eliminarla.');
        }

        $grupo = $sesion->reto_id;
        $sesion->delete();

        return redirect("/retos/editor/grupos/{$grupo}")->with('success', 'Sesión eliminada.');
    }

    /**
     * Probar la sesión: el mismo entrenamiento guiado, sin guardar nada ni
     * contar para nadie (sirve también para borradores).
     */
    public function preview(RetoSesion $sesion): Response
    {
        $sesion->load(['reto', 'pasos.ejercicio']);

        return Inertia::render('retos/entrenar', [
            'reto' => [
                ...RetosView::reto($sesion->reto),
                'minutes' => (int) round($sesion->totalSeconds() / 60),
                'steps' => $sesion->steps,
            ],
            'sesion' => ['title' => $sesion->title, 'description' => $sesion->description],
            'semana' => null,
            'session' => null,
            'server_now' => now()->toIso8601String(),
            'demo' => null,
            'preview' => ['back' => "/retos/editor/sesiones/{$sesion->id}"],
        ]);
    }
}
