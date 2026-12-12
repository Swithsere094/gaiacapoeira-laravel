<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Contenido de Entrenar (`retos.kind = suelto`):
 *
 *  - `ejercicios`: catálogo; cada uno se escribe una vez (instrucciones,
 *    opción más fácil y más difícil, demostración animada, video) y se usa
 *    en todas las sesiones que haga falta.
 *  - `reto_sesiones`: el pool de cada grupo. Cada día se hace una sola,
 *    elegida al azar entre las publicadas (App\Support\SesionDelDia).
 *  - `reto_sesion_pasos`: los pasos de cada sesión, en orden. Un paso usa un
 *    ejercicio del catálogo (con indicaciones propias opcionales, ej. "8 por
 *    lado") o es libre, con título, texto y demostración propios
 *    (calentamientos, estiramientos de cierre, descansos).
 *
 * Cada entrenamiento guarda qué sesión se hizo.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ejercicios', function (Blueprint $table) {
            $table->char('id', 36)->primary();
            $table->string('name', 120)->unique();
            $table->text('instructions');
            $table->text('easier')->nullable();
            $table->text('harder')->nullable();
            $table->string('demo', 60)->nullable();
            $table->string('video_url', 500)->nullable();
            $table->timestamps();
        });

        Schema::create('reto_sesiones', function (Blueprint $table) {
            $table->char('id', 36)->primary();
            $table->char('reto_id', 36);
            $table->foreign('reto_id')->references('id')->on('retos')->cascadeOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            // draft = en preparación (no entra al sorteo), published, archived.
            $table->string('status', 20)->default('published');
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
            $table->index(['reto_id', 'status', 'sort_order']);
        });

        Schema::create('reto_sesion_pasos', function (Blueprint $table) {
            $table->char('id', 36)->primary();
            $table->char('reto_sesion_id', 36);
            $table->foreign('reto_sesion_id')->references('id')->on('reto_sesiones')->cascadeOnDelete();
            // Un ejercicio en uso no se puede borrar del catálogo.
            $table->char('ejercicio_id', 36)->nullable();
            $table->foreign('ejercicio_id')->references('id')->on('ejercicios')->restrictOnDelete();
            // Solo pasos libres.
            $table->string('title', 120)->nullable();
            // Libres: el texto del paso. Con ejercicio: reemplaza sus instrucciones.
            $table->text('detail')->nullable();
            // Solo pasos libres.
            $table->string('demo', 60)->nullable();
            $table->unsignedSmallInteger('seconds');
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
            $table->index(['reto_sesion_id', 'sort_order']);
        });

        Schema::table('entrenamientos', function (Blueprint $table) {
            $table->char('reto_sesion_id', 36)->nullable()->after('reto_semana_id');
            $table->foreign('reto_sesion_id')->references('id')->on('reto_sesiones')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('entrenamientos', function (Blueprint $table) {
            $table->dropForeign(['reto_sesion_id']);
            $table->dropColumn('reto_sesion_id');
        });

        Schema::dropIfExists('reto_sesion_pasos');
        Schema::dropIfExists('reto_sesiones');
        Schema::dropIfExists('ejercicios');
    }
};
