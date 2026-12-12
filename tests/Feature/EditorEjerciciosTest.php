<?php

namespace Tests\Feature;

use App\Models\Ejercicio;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use App\Support\Permissions;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Editor de Entrenar, catálogo de ejercicios: solo con `retos.editar`;
 * crear, editar (cambia en todas las sesiones) y eliminar solo si no está
 * en ninguna sesión.
 */
class EditorEjerciciosTest extends TestCase
{
    use RefreshDatabase;

    private function editor(): User
    {
        $role = Role::firstOrCreate(['slug' => 'editor'], ['name' => 'Editor']);
        $role->permissions()->sync(Permission::where('slug', Permissions::RETOS_EDITAR)->pluck('id'));
        $user = User::factory()->withRole('editor')->create();
        $this->actingAs($user);

        return $user;
    }

    /** @return array<string, string|null> */
    private function datos(array $cambios = []): array
    {
        return [
            'name' => 'Ginga lenta',
            'instructions' => 'Ginga muy lenta, con los brazos protegiendo la cara.',
            'easier' => 'Más corta.',
            'harder' => null,
            'demo' => 'trote',
            'video_url' => 'https://youtu.be/dQw4w9WgXcQ',
            ...$cambios,
        ];
    }

    public function test_solo_con_permiso(): void
    {
        $this->actingAsRole('member');
        $this->get('/retos/editor/ejercicios')->assertForbidden();
        $this->post('/retos/editor/ejercicios', $this->datos())->assertForbidden();

        $this->editor();
        $this->get('/retos/editor')->assertInertia(fn (Assert $page) => $page->component('retos/editor/index'));
        $this->get('/retos/editor/ejercicios')->assertInertia(fn (Assert $page) => $page
            ->component('retos/editor/ejercicios')
            ->has('ejercicios', Ejercicio::count())
            ->where('ejercicios', fn ($list) => collect($list)->firstWhere('name', 'Sentadilla')['usos'] !== []));
    }

    public function test_crear_y_editar(): void
    {
        $this->editor();

        $this->post('/retos/editor/ejercicios', $this->datos())->assertSessionHasNoErrors();
        $ejercicio = Ejercicio::where('name', 'Ginga lenta')->firstOrFail();
        $this->assertSame('trote', $ejercicio->demo);
        $this->assertSame('Más corta.', $ejercicio->easier);

        $this->put("/retos/editor/ejercicios/{$ejercicio->id}", $this->datos(['name' => 'Ginga', 'video_url' => null, 'demo' => null]))
            ->assertSessionHasNoErrors();
        $ejercicio->refresh();
        $this->assertSame('Ginga', $ejercicio->name);
        $this->assertNull($ejercicio->video_url);
        $this->assertNull($ejercicio->demo);
    }

    public function test_cambiar_un_ejercicio_cambia_todas_sus_sesiones(): void
    {
        $this->editor();
        $sentadilla = Ejercicio::where('name', 'Sentadilla')->with('pasos.sesion')->firstOrFail();

        $this->put("/retos/editor/ejercicios/{$sentadilla->id}", $this->datos(['name' => 'Sentadilla', 'harder' => 'Con salto.']))
            ->assertSessionHasNoErrors();

        foreach ($sentadilla->pasos as $paso) {
            $step = collect($paso->sesion->refresh()->steps)->firstWhere('title', 'Sentadilla');
            $this->assertSame('Con salto.', $step['harder'] ?? null);
        }
    }

    public function test_validaciones(): void
    {
        $this->editor();

        $this->post('/retos/editor/ejercicios', $this->datos(['name' => 'Sentadilla']))->assertSessionHasErrors('name');
        $this->post('/retos/editor/ejercicios', $this->datos(['instructions' => '']))->assertSessionHasErrors('instructions');
        $this->post('/retos/editor/ejercicios', $this->datos(['video_url' => 'https://example.com/video']))->assertSessionHasErrors('video_url');
        $this->post('/retos/editor/ejercicios', $this->datos(['demo' => '<script>']))->assertSessionHasErrors('demo');
    }

    public function test_solo_se_elimina_si_no_esta_en_ninguna_sesion(): void
    {
        $this->editor();
        $enUso = Ejercicio::has('pasos')->firstOrFail();

        $this->delete("/retos/editor/ejercicios/{$enUso->id}")->assertSessionHas('error');
        $this->assertModelExists($enUso);

        $libre = Ejercicio::create($this->datos());
        $this->delete("/retos/editor/ejercicios/{$libre->id}")->assertSessionHas('success');
        $this->assertModelMissing($libre);
    }
}
