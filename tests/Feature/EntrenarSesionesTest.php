<?php

namespace Tests\Feature;

use App\Models\Ejercicio;
use App\Models\Entrenamiento;
use App\Models\Reto;
use App\Models\RetoSesion;
use App\Support\SesionDelDia;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Entrenar con pool de sesiones: cada día toca una al azar, fija durante el
 * día, sin repetir las últimas, y el resto del pool no viaja al navegador.
 */
class EntrenarSesionesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // 15:00 en Colombia.
        $this->travelTo(CarbonImmutable::parse('2026-11-02 20:00:00', 'UTC'));
    }

    private function grupo(string $category = 'fuerza-core'): Reto
    {
        return Reto::with('sesiones')->where('kind', Reto::SUELTO)->where('category', $category)->firstOrFail();
    }

    /** @return array<string, mixed> */
    private function props(string $url): array
    {
        return $this->get($url)->assertOk()->viewData('page')['props'];
    }

    /** Entrena la sesión de hoy completa y devuelve su id. */
    private function trainToday(Reto $reto): string
    {
        $this->post("/retos/{$reto->id}/entrenar")->assertRedirect("/retos/{$reto->id}/entrenar");
        $session = Entrenamiento::where('reto_id', $reto->id)->whereNull('completed_at')->latest('started_at')->firstOrFail();

        $this->travel($session->duration_seconds)->seconds();
        $this->post("/retos/entrenamientos/{$session->id}/completar")->assertRedirect('/retos');

        return (string) $session->reto_sesion_id;
    }

    public function test_cada_grupo_tiene_un_pool_de_sesiones_de_10_a_20_minutos(): void
    {
        foreach (Reto::with('sesiones')->where('kind', Reto::SUELTO)->get() as $reto) {
            $this->assertCount(5, $reto->sesiones, $reto->title);

            foreach ($reto->sesiones as $sesion) {
                $minutes = $sesion->totalSeconds() / 60;
                $this->assertTrue($minutes >= 10 && $minutes <= 20, "{$sesion->title}: {$minutes} min");
            }
        }
    }

    public function test_la_pagina_muestra_solo_la_sesion_del_dia_y_no_cambia_al_recargar(): void
    {
        $user = $this->actingAsRole('admin');
        $reto = $this->grupo();
        $this->post("/retos/{$reto->id}/semana");

        $props = $this->props("/retos/{$reto->id}/entrenar");
        $hoy = SesionDelDia::para($user->id, $reto, CarbonImmutable::parse('2026-11-02'));
        $this->assertNotNull($hoy);
        $this->assertSame($hoy->title, $props['sesion']['title']);
        $this->assertSame($hoy->steps, $props['reto']['steps']);
        $this->assertSame((int) round($hoy->totalSeconds() / 60), $props['reto']['minutes']);

        // Al recargar, la misma.
        $this->assertSame($hoy->title, $this->props("/retos/{$reto->id}/entrenar")['sesion']['title']);

        // El resto del pool no viaja: ni en el entrenamiento ni en la lista.
        $otras = $reto->sesiones->where('id', '!=', $hoy->id);
        $json = json_encode([$props, $this->props('/retos')], JSON_UNESCAPED_UNICODE);
        foreach ($otras as $otra) {
            $this->assertStringNotContainsString($otra->title, (string) $json);
        }

        // La tarjeta de la semana en curso dice qué toca hoy.
        $this->get('/retos')->assertInertia(fn (Assert $page) => $page
            ->where('active.0.sesion_hoy.title', $hoy->title));
    }

    public function test_el_entrenamiento_guarda_la_sesion_y_dura_lo_que_dura_ella(): void
    {
        $user = $this->actingAsRole('admin');
        $reto = $this->grupo();
        $this->post("/retos/{$reto->id}/semana");
        $this->post("/retos/{$reto->id}/entrenar");

        $entrenamiento = Entrenamiento::sole();
        $hoy = SesionDelDia::para($user->id, $reto, CarbonImmutable::parse('2026-11-02'));
        $this->assertSame($hoy?->id, $entrenamiento->reto_sesion_id);
        $this->assertSame($hoy?->totalSeconds(), $entrenamiento->duration_seconds);

        // Retomar la sesión en curso muestra esa misma sesión.
        $this->assertSame($hoy?->title, $this->props("/retos/{$reto->id}/entrenar")['sesion']['title']);
    }

    public function test_en_la_semana_no_se_repiten_las_ultimas_sesiones(): void
    {
        $this->actingAsRole('admin');
        $reto = $this->grupo('movilidad-inferior');
        $this->post("/retos/{$reto->id}/semana");

        $hechas = [];
        for ($day = 0; $day < 7; $day++) {
            $hechas[] = $this->trainToday($reto);
            $this->travelTo(CarbonImmutable::parse('2026-11-02 20:00:00', 'UTC')->addDays($day + 1));
        }

        // Pool de 5, se descartan las 3 últimas: cada 4 días seguidos, todas distintas.
        for ($i = 0; $i + 4 <= count($hechas); $i++) {
            $this->assertCount(4, array_unique(array_slice($hechas, $i, 4)), 'Días '.$i.' a '.($i + 3));
        }

    }

    public function test_entrenar_otra_vez_el_mismo_dia_repite_la_sesion_del_dia(): void
    {
        $this->actingAsRole('admin');
        $reto = $this->grupo();
        $this->post("/retos/{$reto->id}/semana");

        $primera = $this->trainToday($reto);
        $segunda = $this->trainToday($reto);

        $this->assertSame($primera, $segunda);
    }

    public function test_un_pool_de_una_sola_sesion_siempre_da_esa(): void
    {
        $user = $this->actingAsRole('admin');
        $reto = $this->grupo();
        $unica = $reto->sesiones->first();
        RetoSesion::where('reto_id', $reto->id)->where('id', '!=', $unica?->id)->delete();
        $reto->load('sesiones');

        $this->assertSame(0, SesionDelDia::descartar(1));
        $this->assertSame($unica?->id, SesionDelDia::para($user->id, $reto, CarbonImmutable::parse('2026-11-02'))?->id);
        $this->assertSame($unica?->id, SesionDelDia::para($user->id, $reto, CarbonImmutable::parse('2026-11-03'))?->id);
    }

    public function test_cada_paso_llega_con_su_demostracion(): void
    {
        $this->actingAsRole('admin');
        $reto = $this->grupo();
        $this->post("/retos/{$reto->id}/semana");

        foreach ($this->props("/retos/{$reto->id}/entrenar")['reto']['steps'] as $step) {
            $this->assertNotEmpty($step['demo'] ?? null, $step['title']);
        }
    }

    public function test_el_video_del_ejercicio_llega_al_entrenamiento(): void
    {
        $this->actingAsRole('admin');
        $reto = $this->grupo();
        Ejercicio::query()->update(['video_url' => 'https://youtu.be/dQw4w9WgXcQ']);
        $this->post("/retos/{$reto->id}/semana");

        $steps = $this->props("/retos/{$reto->id}/entrenar")['reto']['steps'];
        $conEjercicio = RetoSesion::with('pasos')->get()->flatMap->pasos->whereNotNull('ejercicio_id')->isNotEmpty();

        $this->assertTrue($conEjercicio);
        $this->assertContains('https://youtu.be/dQw4w9WgXcQ', array_column($steps, 'video_url'));
        // Los pasos libres no tienen video.
        foreach ($steps as $step) {
            if (in_array($step['title'], ['Calentamiento', 'Estiramiento', 'Respiración', 'Cierre', 'Activación'], true)) {
                $this->assertNull($step['video_url']);
            }
        }
    }
}
