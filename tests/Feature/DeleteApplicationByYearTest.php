<?php

use App\Models\Application;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

function createApplicationForYear(int $year, array $overrides = []): Application
{
    $application = new Application(array_merge([
        'ticket' => 'SD-' . uniqid(),
        'id_card_number' => '5201010101010001',
        'family_card_number' => '5201010101010002',
        'family_head_name' => 'Kepala Keluarga',
        'category' => 'KTP',
        'name' => 'Pemohon Test',
        'phone' => '081234567890',
        'email' => 'pemohon@example.com',
        'sex' => 'L',
        'religion' => 'Islam',
        'district' => 'Kecamatan A',
        'ward' => 'Desa A',
        'images' => '',
    ], $overrides));

    $application->created_at = "{$year}-06-15 10:00:00";
    $application->updated_at = "{$year}-06-15 10:00:00";
    $application->save();

    return $application;
}

test('superadmin can view delete-by-year page with years from applications', function () {
    $superadmin = User::factory()->create(['role' => 'superadmin']);

    createApplicationForYear(2023);
    createApplicationForYear(2024);
    createApplicationForYear(2024);

    $this->actingAs($superadmin)
        ->get(route('application.delete-year.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/permohonan/hapus-tahun')
            ->has('years', 2)
            ->where('years.0.year', 2024)
            ->where('years.0.total', 2)
            ->where('years.1.year', 2023)
            ->where('years.1.total', 1)
        );
});

test('non-superadmin cannot access or delete applications by year', function () {
    $desaUser = User::factory()->create(['role' => 'desa']);

    $this->actingAs($desaUser)
        ->get(route('application.delete-year.index'))
        ->assertForbidden();

    $this->actingAs($desaUser)
        ->delete(route('application.delete-year.destroy'), ['tahun' => 2024])
        ->assertForbidden();
});

test('superadmin can delete applications only for the selected year', function () {
    $superadmin = User::factory()->create(['role' => 'superadmin']);

    $app2023 = createApplicationForYear(2023, ['name' => 'Pemohon 2023']);
    $app2024a = createApplicationForYear(2024, ['name' => 'Pemohon 2024 A']);
    $app2024b = createApplicationForYear(2024, ['name' => 'Pemohon 2024 B']);

    $this->actingAs($superadmin)
        ->delete(route('application.delete-year.destroy'), ['tahun' => 2024])
        ->assertRedirect(route('application.delete-year.index'))
        ->assertSessionHas('message', 'Berhasil menghapus 2 data pemohon tahun 2024.');

    expect(Application::find($app2023->id))->not->toBeNull();
    expect(Application::find($app2024a->id))->toBeNull();
    expect(Application::find($app2024b->id))->toBeNull();
});
