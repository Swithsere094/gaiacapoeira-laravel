<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Permiso del editor de Entrenar (ejercicios, sesiones y grupos). Ningún rol
 * lo recibe acá: se asigna desde Gestión de Roles (el admin lo tiene siempre).
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::table('permissions')->insert([
            'id' => (string) Str::uuid(),
            'slug' => 'retos.editar',
            'name' => 'Retos: Editar entrenamientos',
            'description' => 'Crear y editar los ejercicios, las sesiones y los grupos de Entrenar.',
        ]);
    }

    public function down(): void
    {
        DB::table('permissions')->where('slug', 'retos.editar')->delete();
    }
};
