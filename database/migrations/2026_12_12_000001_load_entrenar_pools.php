<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Reemplaza los retos de Entrenar por los 6 grupos con pool de sesiones
 * (database/data/entrenar-provisional.php). Borra los retos sueltos
 * anteriores, y con ellos sus semanas y entrenamientos (solo había datos
 * del demo de los admins; decisión del usuario, 2026-12-12).
 *
 * El contenido viene como pasos de texto y se pasa al catálogo:
 *  - cada título de paso es un ejercicio (con su demostración de
 *    database/data/entrenar-demos.php); "Más fácil: …" y "Más difícil: …"
 *    pasan a sus campos propios. Si otra sesión usa el mismo ejercicio con
 *    otro texto (otras repeticiones), ese texto queda como indicaciones
 *    propias del paso: no se pierde nada.
 *  - los pasos de fase (calentamiento, estiramiento de cierre…) agrupan
 *    varias cosas y cambian en cada sesión: quedan como pasos libres.
 */
return new class extends Migration
{
    /** Títulos que son una fase de la sesión, no un ejercicio. */
    private const LIBRES = [
        'Activación', 'Calentamiento', 'Cierre', 'Estiramiento',
        'Estiramiento y respiración', 'Movilidad rápida', 'Respiración',
    ];

    public function up(): void
    {
        /** @var list<array{0: string, 1: string, 2: string, 3: list<array{0: string, 1: string, 2: list<array{0: string, 1: int, 2: string}>}>}> $grupos */
        $grupos = require database_path('data/entrenar-provisional.php');
        /** @var array<string, string> $demos */
        $demos = require database_path('data/entrenar-demos.php');
        $now = now();

        DB::transaction(function () use ($grupos, $demos, $now) {
            DB::table('retos')->where('kind', 'suelto')->delete();

            /** @var array<string, array{id: string, instructions: string, easier: string|null, harder: string|null}> $ejercicios */
            $ejercicios = [];

            foreach ($grupos as $order => [$category, $title, $description, $sesiones]) {
                $retoId = (string) Str::uuid();

                DB::table('retos')->insert([
                    'id' => $retoId,
                    'habilidad_id' => null,
                    'kind' => 'suelto',
                    'category' => $category,
                    'title' => $title,
                    'description' => $description,
                    // Los pasos están en cada sesión del pool.
                    'steps' => '[]',
                    'sort_order' => $order,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);

                foreach ($sesiones as $i => [$sesionTitle, $sesionDescription, $steps]) {
                    $sesionId = (string) Str::uuid();

                    DB::table('reto_sesiones')->insert([
                        'id' => $sesionId,
                        'reto_id' => $retoId,
                        'title' => $sesionTitle,
                        'description' => $sesionDescription,
                        'status' => 'published',
                        'sort_order' => $i,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);

                    foreach ($steps as $j => [$stepTitle, $seconds, $text]) {
                        $paso = [
                            'id' => (string) Str::uuid(),
                            'reto_sesion_id' => $sesionId,
                            'ejercicio_id' => null,
                            'title' => null,
                            'detail' => null,
                            'demo' => null,
                            'seconds' => $seconds,
                            'sort_order' => $j,
                            'created_at' => $now,
                            'updated_at' => $now,
                        ];

                        if (in_array($stepTitle, self::LIBRES, true)) {
                            $paso['title'] = $stepTitle;
                            $paso['detail'] = $text;
                            $paso['demo'] = $demos["{$sesionTitle}|{$stepTitle}"] ?? $demos[$stepTitle] ?? null;
                        } else {
                            [$main, $easier, $harder] = $this->split($text);

                            if (! isset($ejercicios[$stepTitle])) {
                                $ejercicios[$stepTitle] = ['id' => (string) Str::uuid(), 'instructions' => $main, 'easier' => $easier, 'harder' => $harder];

                                DB::table('ejercicios')->insert([
                                    'id' => $ejercicios[$stepTitle]['id'],
                                    'name' => $stepTitle,
                                    'instructions' => $main,
                                    'easier' => $easier,
                                    'harder' => $harder,
                                    'demo' => $demos[$stepTitle] ?? null,
                                    'video_url' => null,
                                    'created_at' => $now,
                                    'updated_at' => $now,
                                ]);
                            }

                            $ejercicio = $ejercicios[$stepTitle];
                            $paso['ejercicio_id'] = $ejercicio['id'];

                            // Las opciones que no coinciden con las del
                            // ejercicio se quedan escritas en el paso.
                            $extra = array_filter([
                                $easier !== null && $easier !== $ejercicio['easier'] ? "Más fácil: {$easier}" : null,
                                $harder !== null && $harder !== $ejercicio['harder'] ? "Más difícil: {$harder}" : null,
                            ]);

                            if ($main !== $ejercicio['instructions'] || $extra !== []) {
                                $paso['detail'] = trim($main.' '.implode(' ', $extra));
                            }
                        }

                        DB::table('reto_sesion_pasos')->insert($paso);
                    }
                }
            }
        });
    }

    /**
     * Separa "… Más fácil: X. Más difícil: Y." en [texto, X, Y].
     *
     * @return array{0: string, 1: string|null, 2: string|null}
     */
    private function split(string $text): array
    {
        $find = function (string $label, string $other) use ($text): ?string {
            return preg_match("/{$label}:\\s*(.+?)(?=\\s*{$other}:|$)/us", $text, $m) ? trim($m[1]) : null;
        };

        $easier = $find('Más fácil', 'Más difícil');
        $harder = $find('Más difícil', 'Más fácil');
        $main = trim((string) preg_replace('/\s*Más (fácil|difícil):.*$/us', '', $text));

        return [$main, $easier, $harder];
    }

    /** No se restaura el contenido anterior (era provisorio). */
    public function down(): void {}
};
