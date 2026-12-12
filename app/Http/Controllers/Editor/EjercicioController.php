<?php

namespace App\Http\Controllers\Editor;

use App\Http\Controllers\Controller;
use App\Models\Ejercicio;
use App\Models\RetoSesion;
use App\Models\RetoSesionPaso;
use App\Rules\VideoUrl;
use App\Support\ArbolView;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Catálogo de ejercicios de Entrenar (permiso `retos.editar`). Cambiar un
 * ejercicio cambia todas las sesiones que lo usan; uno en uso no se borra.
 */
class EjercicioController extends Controller
{
    public function index(Request $request): Response
    {
        $ejercicios = Ejercicio::with('pasos.sesion.reto:id,title')->orderBy('name')->get();

        return Inertia::render('retos/editor/ejercicios', [
            'ejercicios' => $ejercicios->map(fn (Ejercicio $e) => [
                'id' => $e->id,
                'name' => $e->name,
                'instructions' => $e->instructions,
                'easier' => $e->easier,
                'harder' => $e->harder,
                'demo' => $e->demo,
                'video_url' => $e->video_url,
                // Dónde se usa: "Grupo · Sesión" (sin repetir).
                'usos' => $e->pasos
                    ->map(fn (RetoSesionPaso $p) => $this->donde($p->sesion))
                    ->unique()->sort()->values(),
            ]),
            'pending_reviews' => ArbolView::pendingReviews($request->user()),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $ejercicio = Ejercicio::create($this->validated($request));

        return back()->with('success', "Ejercicio «{$ejercicio->name}» creado.");
    }

    public function update(Request $request, Ejercicio $ejercicio): RedirectResponse
    {
        $ejercicio->update($this->validated($request, $ejercicio));

        return back()->with('success', 'Cambios guardados.');
    }

    public function destroy(Ejercicio $ejercicio): RedirectResponse
    {
        $usos = $ejercicio->pasos()->distinct()->count('reto_sesion_id');

        if ($usos > 0) {
            return back()->with('error', $usos === 1
                ? 'Este ejercicio está en una sesión: quítalo de ella antes de eliminarlo.'
                : "Este ejercicio está en {$usos} sesiones: quítalo de ellas antes de eliminarlo.");
        }

        $ejercicio->delete();

        return back()->with('success', 'Ejercicio eliminado.');
    }

    private function donde(RetoSesion $sesion): string
    {
        $estado = match ($sesion->status) {
            RetoSesion::DRAFT => ' (borrador)',
            RetoSesion::ARCHIVED => ' (archivada)',
            default => '',
        };

        return "{$sesion->reto->title} · {$sesion->title}{$estado}";
    }

    /** @return array{name: string, instructions: string, easier: string|null, harder: string|null, demo: string|null, video_url: string|null} */
    private function validated(Request $request, ?Ejercicio $ejercicio = null): array
    {
        /** @var array{name: string, instructions: string, easier: string|null, harder: string|null, demo: string|null, video_url: string|null} */
        return $request->validate([
            'name' => ['required', 'string', 'max:120', Rule::unique('ejercicios', 'name')->ignore($ejercicio)],
            'instructions' => ['required', 'string', 'max:2000'],
            'easier' => ['nullable', 'string', 'max:500'],
            'harder' => ['nullable', 'string', 'max:500'],
            // Nombre de resources/js/lib/demos/library.ts (el navegador solo
            // ofrece esos; uno desconocido muestra el ícono del grupo).
            'demo' => ['nullable', 'string', 'max:60', 'regex:/^[a-z0-9-]+$/'],
            'video_url' => ['nullable', 'string', 'max:500', new VideoUrl],
        ], [
            'name.unique' => 'Ya hay un ejercicio con ese nombre.',
        ]);
    }
}
