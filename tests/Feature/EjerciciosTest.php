<?php

namespace Tests\Feature;

use App\Models\Ejercicio;
use App\Models\Reto;
use App\Models\RetoSesion;
use App\Models\RetoSesionPaso;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Catálogo de ejercicios de Entrenar: el contenido provisorio pasó de pasos
 * de texto a ejercicios + pasos sin perder nada, los borradores no entran al
 * sorteo y un ejercicio en uso no se puede borrar.
 */
class EjerciciosTest extends TestCase
{
    use RefreshDatabase;

    /** Lo que ve quien entrena en un paso, como un solo texto. */
    private function shown(array $step): string
    {
        return implode(' ', array_filter([
            $step['detail'],
            $step['easier'] ? "Más fácil: {$step['easier']}" : null,
            $step['harder'] ? "Más difícil: {$step['harder']}" : null,
        ]));
    }

    public function test_el_contenido_provisorio_se_convirtio_sin_perder_texto(): void
    {
        /** @var list<array{0: string, 1: string, 2: string, 3: list<array{0: string, 1: string, 2: list<array{0: string, 1: int, 2: string}>}>}> $grupos */
        $grupos = require database_path('data/entrenar-provisional.php');

        foreach ($grupos as [$category, , , $sesiones]) {
            $reto = Reto::with('sesiones')->where('kind', Reto::SUELTO)->where('category', $category)->firstOrFail();
            $this->assertCount(count($sesiones), $reto->sesiones);

            foreach ($sesiones as $i => [$title, , $pasos]) {
                $sesion = $reto->sesiones[$i];
                $this->assertSame($title, $sesion->title);
                $this->assertCount(count($pasos), $sesion->steps, $title);

                foreach ($pasos as $j => [$pasoTitle, $seconds, $text]) {
                    $step = $sesion->steps[$j];
                    $this->assertSame($pasoTitle, $step['title']);
                    $this->assertSame($seconds, $step['seconds']);

                    // Cada frase del texto original sigue a la vista.
                    $shown = $this->shown($step);

                    foreach (preg_split('/(?<=\.)\s+(?=M[aá]s )/u', $text) ?: [] as $piece) {
                        $this->assertStringContainsString(rtrim($piece, '.'), $shown, "{$title} · {$pasoTitle}");
                    }
                }
            }
        }
    }

    public function test_las_opciones_mas_facil_y_mas_dificil_tienen_su_campo(): void
    {
        $sentadilla = Ejercicio::where('name', 'Sentadilla')->firstOrFail();

        $this->assertStringNotContainsString('Más fácil', $sentadilla->instructions);
        $this->assertSame('siéntate y levántate de una silla.', $sentadilla->easier);
        $this->assertSame('3 s de pausa abajo.', $sentadilla->harder);
        $this->assertSame('sentadilla', $sentadilla->demo);
    }

    public function test_los_pasos_de_fase_quedan_libres_con_su_demostracion(): void
    {
        $libres = RetoSesionPaso::whereNull('ejercicio_id')->get();

        $this->assertNotEmpty($libres);
        $this->assertTrue($libres->every(fn (RetoSesionPaso $p) => $p->title && $p->detail && $p->demo));
        $this->assertFalse(Ejercicio::where('name', 'Calentamiento')->exists());
    }

    public function test_un_borrador_no_entra_al_pool(): void
    {
        $reto = Reto::where('kind', Reto::SUELTO)->firstOrFail();
        $antes = $reto->sesiones()->count();

        RetoSesion::create(['reto_id' => $reto->id, 'title' => 'En preparación', 'status' => RetoSesion::DRAFT, 'sort_order' => 99]);
        RetoSesion::create(['reto_id' => $reto->id, 'title' => 'Vieja', 'status' => RetoSesion::ARCHIVED, 'sort_order' => 98]);

        $this->assertSame($antes, $reto->sesiones()->count());
    }

    public function test_un_ejercicio_en_uso_no_se_puede_borrar(): void
    {
        $this->expectException(QueryException::class);

        Ejercicio::has('pasos')->firstOrFail()->delete();
    }
}
