<?php

namespace Tests\Feature;

use App\Models\Ejercicio;
use App\Models\Entrenamiento;
use App\Models\Permission;
use App\Models\Reto;
use App\Models\RetoSemana;
use App\Models\RetoSesion;
use App\Models\Role;
use App\Models\User;
use App\Support\Permissions;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Editor de Entrenar, grupos y sesiones: un grupo nuevo no se ofrece hasta
 * tener una sesión publicada, los borradores no entran al sorteo, lo que ya
 * se usó se archiva en lugar de borrarse y "Probar" no guarda nada.
 */
class EditorSesionesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->travelTo(CarbonImmutable::parse('2026-11-02 20:00:00', 'UTC'));
    }

    /** Alguien con permiso de editar y de entrenar. */
    private function editor(): User
    {
        $role = Role::firstOrCreate(['slug' => 'editor'], ['name' => 'Editor']);
        $role->permissions()->sync(Permission::whereIn('slug', [Permissions::RETOS_EDITAR, Permissions::RETOS_ENTRENAR])->pluck('id'));
        $user = User::factory()->withRole('editor')->create();
        $this->actingAs($user);

        return $user;
    }

    /** @return list<string> títulos de Entrenar que se ofrecen en /retos */
    private function ofrecidos(): array
    {
        return collect($this->get('/retos')->assertOk()->viewData('page')['props']['sueltos'])->pluck('title')->all();
    }

    private function grupo(): Reto
    {
        return Reto::where('kind', Reto::SUELTO)->where('category', 'fuerza-core')->firstOrFail();
    }

    /** @return list<array<string, mixed>> */
    private function pasos(): array
    {
        return [
            ['ejercicio_id' => null, 'title' => 'Calentamiento', 'detail' => 'Trote suave.', 'demo' => 'trote', 'seconds' => 120],
            ['ejercicio_id' => Ejercicio::where('name', 'Sentadilla')->value('id'), 'title' => null, 'detail' => '12 lentas.', 'demo' => null, 'seconds' => 300],
            ['ejercicio_id' => Ejercicio::where('name', 'Puente de cadera')->value('id'), 'title' => 'ignorado', 'detail' => '', 'demo' => 'ignorado', 'seconds' => 300],
        ];
    }

    public function test_solo_con_permiso(): void
    {
        $sesion = RetoSesion::firstOrFail();
        $this->actingAsRole('member');

        $this->get('/retos/editor')->assertForbidden();
        $this->get("/retos/editor/grupos/{$sesion->reto_id}")->assertForbidden();
        $this->get("/retos/editor/sesiones/{$sesion->id}")->assertForbidden();
        $this->put("/retos/editor/sesiones/{$sesion->id}", ['title' => 'x', 'pasos' => []])->assertForbidden();
    }

    public function test_un_grupo_nuevo_se_ofrece_recien_con_una_sesion_publicada(): void
    {
        $this->editor();

        $this->post('/retos/editor/grupos', ['title' => 'Resistencia', 'tipo' => 'otro', 'icon' => 'heart-pulse', 'description' => null]);
        $grupo = Reto::where('title', 'Resistencia')->firstOrFail();
        $this->assertSame(Reto::SUELTO, $grupo->kind);
        $this->assertSame('heart-pulse', $grupo->icon);
        $this->assertNotContains('Resistencia', $this->ofrecidos());

        $this->post("/retos/editor/grupos/{$grupo->id}/sesiones", ['title' => 'Circuito'])
            ->assertRedirect();
        $sesion = RetoSesion::where('reto_id', $grupo->id)->firstOrFail();
        $this->assertSame(RetoSesion::DRAFT, $sesion->status);

        // Sin pasos no se publica.
        $this->post("/retos/editor/sesiones/{$sesion->id}/estado", ['status' => 'published'])->assertSessionHas('error');

        $this->put("/retos/editor/sesiones/{$sesion->id}", ['title' => 'Circuito', 'description' => null, 'pasos' => $this->pasos()])
            ->assertSessionHasNoErrors();
        $this->assertNotContains('Resistencia', $this->ofrecidos());

        $this->post("/retos/editor/sesiones/{$sesion->id}/estado", ['status' => 'published'])->assertSessionHas('success');
        $this->assertContains('Resistencia', $this->ofrecidos());
    }

    public function test_guardar_los_pasos(): void
    {
        $this->editor();
        $sesion = RetoSesion::firstOrFail();

        $this->put("/retos/editor/sesiones/{$sesion->id}", ['title' => 'Nueva', 'description' => 'Desc', 'pasos' => $this->pasos()])
            ->assertSessionHasNoErrors();

        $steps = $sesion->refresh()->steps;
        $this->assertSame('Nueva', $sesion->title);
        $this->assertSame(['Calentamiento', 'Sentadilla', 'Puente de cadera'], array_column($steps, 'title'));
        $this->assertSame([120, 300, 300], array_column($steps, 'seconds'));
        $this->assertSame('12 lentas.', $steps[1]['detail']);
        // Con ejercicio, el título y la animación son los del ejercicio; sin indicaciones propias, las suyas.
        $puente = Ejercicio::where('name', 'Puente de cadera')->firstOrFail();
        $this->assertSame($puente->instructions, $steps[2]['detail']);
        $this->assertSame($puente->demo, $steps[2]['demo']);
        $this->assertNull($sesion->pasos[2]->title);
    }

    public function test_validaciones_de_los_pasos(): void
    {
        $this->editor();
        $sesion = RetoSesion::firstOrFail();

        $this->put("/retos/editor/sesiones/{$sesion->id}", ['title' => 'x', 'pasos' => [['ejercicio_id' => null, 'title' => '', 'detail' => 'algo', 'seconds' => 60]]])
            ->assertSessionHasErrors('pasos.0.title');
        $this->put("/retos/editor/sesiones/{$sesion->id}", ['title' => 'x', 'pasos' => [['ejercicio_id' => null, 'title' => 'A', 'detail' => 'algo', 'seconds' => 2]]])
            ->assertSessionHasErrors('pasos.0.seconds');
        $this->put("/retos/editor/sesiones/{$sesion->id}", ['title' => 'x', 'pasos' => [['ejercicio_id' => 'no-existe', 'seconds' => 60]]])
            ->assertSessionHasErrors('pasos.0.ejercicio_id');

        // Una publicada no se vacía.
        $this->put("/retos/editor/sesiones/{$sesion->id}", ['title' => 'x', 'pasos' => []])->assertSessionHas('error');
        $this->assertNotEmpty($sesion->refresh()->pasos);
    }

    public function test_un_grupo_archivado_no_se_ofrece_ni_se_acepta(): void
    {
        $this->editor();
        $grupo = $this->grupo();

        $this->post("/retos/editor/grupos/{$grupo->id}/archivar");
        $this->assertNotContains($grupo->title, $this->ofrecidos());
        $this->post("/retos/{$grupo->id}/semana")->assertSessionHas('error');
        $this->assertFalse(RetoSemana::where('reto_id', $grupo->id)->exists());

        $this->post("/retos/editor/grupos/{$grupo->id}/restaurar");
        $this->assertContains($grupo->title, $this->ofrecidos());
    }

    public function test_cambiar_el_tipo_conserva_la_categoria_si_no_cambia(): void
    {
        $this->editor();
        $grupo = $this->grupo();

        $this->put("/retos/editor/grupos/{$grupo->id}", ['title' => 'Core', 'tipo' => 'fuerza', 'icon' => 'zap', 'description' => null]);
        $this->assertSame('fuerza-core', $grupo->refresh()->category);
        $this->assertSame('zap', $grupo->icon);

        $this->put("/retos/editor/grupos/{$grupo->id}", ['title' => 'Core', 'tipo' => 'movilidad', 'icon' => null, 'description' => null]);
        $this->assertSame('movilidad', $grupo->refresh()->category);
    }

    public function test_lo_ya_usado_no_se_elimina(): void
    {
        $user = $this->editor();
        $grupo = $this->grupo();
        $sesion = $grupo->sesiones->firstOrFail();

        RetoSemana::create(['user_id' => $user->id, 'reto_id' => $grupo->id, 'starts_on' => '2026-11-02', 'ends_on' => '2026-11-08']);
        Entrenamiento::create(['user_id' => $user->id, 'reto_id' => $grupo->id, 'reto_sesion_id' => $sesion->id, 'duration_seconds' => 60, 'started_at' => now()]);

        $this->delete("/retos/editor/grupos/{$grupo->id}")->assertSessionHas('error');
        $this->delete("/retos/editor/sesiones/{$sesion->id}")->assertSessionHas('error');
        $this->assertModelExists($grupo);
        $this->assertModelExists($sesion);

        // Lo nuevo y sin usar, sí.
        $otra = RetoSesion::create(['reto_id' => $grupo->id, 'title' => 'Sin usar', 'status' => RetoSesion::DRAFT]);
        $this->delete("/retos/editor/sesiones/{$otra->id}")->assertRedirect("/retos/editor/grupos/{$grupo->id}");
        $this->assertModelMissing($otra);

        $nuevo = Reto::create(['kind' => Reto::SUELTO, 'category' => 'otro', 'title' => 'Nuevo', 'steps' => []]);
        $this->delete("/retos/editor/grupos/{$nuevo->id}")->assertRedirect('/retos/editor');
        $this->assertModelMissing($nuevo);
    }

    public function test_duplicar_y_ordenar(): void
    {
        $this->editor();
        $grupo = $this->grupo();
        $primera = $grupo->sesiones->firstOrFail();

        $this->post("/retos/editor/sesiones/{$primera->id}/duplicar");
        $copia = RetoSesion::where('title', "Copia de {$primera->title}")->firstOrFail();
        $this->assertSame(RetoSesion::DRAFT, $copia->status);
        $this->assertSame($primera->steps, $copia->steps);

        $this->post("/retos/editor/sesiones/{$primera->id}/mover", ['direction' => 'down']);
        $orden = RetoSesion::where('reto_id', $grupo->id)->orderBy('sort_order')->pluck('id')->all();
        $this->assertSame($primera->id, $orden[1]);
    }

    public function test_probar_no_guarda_nada(): void
    {
        $this->editor();
        $sesion = RetoSesion::firstOrFail();
        $sesion->update(['status' => RetoSesion::DRAFT]);

        $this->get("/retos/editor/sesiones/{$sesion->id}/probar")->assertInertia(fn (Assert $page) => $page
            ->component('retos/entrenar')
            ->where('preview.back', "/retos/editor/sesiones/{$sesion->id}")
            ->where('session', null)
            ->has('reto.steps', $sesion->pasos()->count()));

        $this->assertSame(0, Entrenamiento::count());
    }
}
