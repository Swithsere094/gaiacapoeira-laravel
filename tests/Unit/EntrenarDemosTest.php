<?php

namespace Tests\Unit;

use PHPUnit\Framework\TestCase;

/**
 * Las demostraciones animadas de Entrenar: cada nombre del mapa
 * (database/data/entrenar-demos.php) tiene que existir en
 * resources/js/lib/demos/library.ts (si no, el paso muestra el ícono sin
 * avisar), y cada paso del contenido tiene la suya.
 */
class EntrenarDemosTest extends TestCase
{
    /** @return list<string> nombres de DEMOS en library.ts */
    private function library(): array
    {
        $source = (string) file_get_contents(dirname(__DIR__, 2).'/resources/js/lib/demos/library.ts');
        preg_match('/export const DEMOS[^{]*\{(.*?)\n\};/s', $source, $block);
        preg_match_all("/^    '?([a-z0-9-]+)'?: \\{/m", $block[1] ?? '', $keys);

        return $keys[1];
    }

    /** @return array<string, string> */
    private function map(): array
    {
        return require dirname(__DIR__, 2).'/database/data/entrenar-demos.php';
    }

    public function test_cada_demostracion_del_mapa_existe_en_el_navegador(): void
    {
        $known = $this->library();
        $this->assertGreaterThan(50, count($known));

        foreach ($this->map() as $paso => $demo) {
            $this->assertContains($demo, $known, "Demostración «{$demo}» de «{$paso}»");
        }
    }

    public function test_cada_paso_del_contenido_provisorio_tiene_demostracion(): void
    {
        $map = $this->map();
        $grupos = require dirname(__DIR__, 2).'/database/data/entrenar-provisional.php';

        foreach ($grupos as [, , , $sesiones]) {
            foreach ($sesiones as [$sesion, , $pasos]) {
                foreach ($pasos as [$paso]) {
                    $this->assertTrue(
                        isset($map["{$sesion}|{$paso}"]) || isset($map[$paso]),
                        "Sin demostración: {$sesion} · {$paso}",
                    );
                }
            }
        }
    }

    public function test_no_hay_demostraciones_sin_uso(): void
    {
        $this->assertEqualsCanonicalizing(
            $this->library(),
            array_values(array_unique(array_values($this->map()))),
        );
    }
}
