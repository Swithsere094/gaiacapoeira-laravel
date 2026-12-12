<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Grupos de Entrenar editables: `icon` (de SKILL_ICONS en
 * resources/js/lib/icons.ts; vacío = el de su categoría) y `archived_at`
 * (un grupo con semanas hechas no se borra: se archiva y deja de ofrecerse,
 * así nadie pierde sus medallas).
 */
return new class extends Migration
{
    /** Ícono de cada grupo provisorio (el mismo que tenía por su categoría). */
    public const ICONS = [
        'movilidad-general' => 'person-standing',
        'movilidad-superior' => 'hand',
        'movilidad-inferior' => 'footprints',
        'fuerza-core' => 'shield',
        'fuerza-superior' => 'biceps-flexed',
        'fuerza-inferior' => 'dumbbell',
    ];

    public function up(): void
    {
        Schema::table('retos', function (Blueprint $table) {
            $table->string('icon', 40)->nullable()->after('category');
            $table->dateTime('archived_at')->nullable()->after('sort_order');
        });

        foreach (self::ICONS as $category => $icon) {
            DB::table('retos')->where('kind', 'suelto')->where('category', $category)->update(['icon' => $icon]);
        }
    }

    public function down(): void
    {
        Schema::table('retos', function (Blueprint $table) {
            $table->dropColumn(['icon', 'archived_at']);
        });
    }
};
