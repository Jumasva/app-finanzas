<?php

use App\Models\User;
use App\Notifications\VerifyEmailNotification;
use Illuminate\Support\Facades\Notification;

// Las peticiones del frontend llegan con su origen; sin él, Sanctum no usa la sesión
beforeEach(function () {
    Notification::fake();

    $this->withHeader('Origin', 'http://localhost:3000');

    $this->user = User::factory()->create(['name' => 'Ana Pérez', 'username' => 'ana.perez', 'email' => 'ana@correo.com']);
});

it('actualiza solo el nombre y deja el correo igual', function () {
    $this->actingAs($this->user)
        ->patchJson('/api/v1/profile', ['name' => 'Ana María Pérez'])
        ->assertOk()
        ->assertJsonPath('data.name', 'Ana María Pérez')
        ->assertJsonPath('data.email', 'ana@correo.com');

    expect($this->user->fresh()->name)->toBe('Ana María Pérez');
});

it('actualiza el nombre de usuario y lo guarda en minúsculas', function () {
    $this->actingAs($this->user)
        ->patchJson('/api/v1/profile', ['username' => 'Ana_95'])
        ->assertOk()
        ->assertJsonPath('data.username', 'ana_95')
        ->assertJsonPath('data.name', 'Ana Pérez');

    expect($this->user->fresh()->username)->toBe('ana_95');
    Notification::assertNothingSent();
});

it('acepta que envíe su mismo nombre de usuario', function () {
    $this->actingAs($this->user)
        ->patchJson('/api/v1/profile', ['username' => 'ANA.perez'])
        ->assertOk()
        ->assertJsonPath('data.username', 'ana.perez');
});

it('responde 422 cuando el nombre de usuario es de otra cuenta, sin distinguir mayúsculas', function () {
    User::factory()->create(['username' => 'luis']);

    $this->actingAs($this->user)
        ->patchJson('/api/v1/profile', ['username' => 'LUIS'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['username' => 'Este nombre de usuario ya está en uso. Elige otro.']);

    expect($this->user->fresh()->username)->toBe('ana.perez');
});

it('actualiza el correo y lo guarda en minúsculas', function () {
    $this->actingAs($this->user)
        ->patchJson('/api/v1/profile', ['email' => 'Ana.Perez@Correo.com', 'current_password' => 'password'])
        ->assertOk()
        ->assertJsonPath('data.email', 'ana.perez@correo.com')
        ->assertJsonPath('data.name', 'Ana Pérez')
        ->assertJsonPath('data.email_verified_at', null);

    // El correo nuevo debe verificarse otra vez (RF-VECOR-064)
    Notification::assertSentTo($this->user, VerifyEmailNotification::class);
});

it('no pide verificar otra vez cuando el correo no cambia', function () {
    $this->actingAs($this->user)
        ->patchJson('/api/v1/profile', ['name' => 'Ana', 'email' => 'ANA@correo.com', 'current_password' => 'password'])
        ->assertOk()
        ->assertJsonPath('data.email_verified_at', $this->user->email_verified_at->toIso8601ZuluString());

    Notification::assertNothingSent();
});

it('acepta que envíe su mismo correo', function () {
    $this->actingAs($this->user)
        ->patchJson('/api/v1/profile', ['name' => 'Ana', 'email' => 'ANA@correo.com', 'current_password' => 'password'])
        ->assertOk();
});

it('responde 422 cuando el correo pertenece a otra cuenta, sin distinguir mayúsculas', function () {
    User::factory()->create(['email' => 'luis@correo.com']);

    $this->actingAs($this->user)
        ->patchJson('/api/v1/profile', ['email' => 'LUIS@correo.com', 'current_password' => 'password'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email' => 'Ya existe una cuenta con este correo.']);

    expect($this->user->fresh()->email)->toBe('ana@correo.com');
});

it('responde 422 y no cambia el correo sin la contraseña correcta', function (array $data, string $message) {
    $this->actingAs($this->user)
        ->patchJson('/api/v1/profile', ['email' => 'nuevo@correo.com', ...$data])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['current_password' => $message]);

    expect($this->user->fresh()->email)->toBe('ana@correo.com');
    Notification::assertNothingSent();
})->with([
    'sin contraseña' => [[], 'Escribe tu contraseña actual.'],
    'contraseña incorrecta' => [['current_password' => 'otra clave 1'], 'La contraseña actual no es correcta.'],
]);

it('responde 422 cuando un campo enviado no cumple el formato', function (array $data, string $field, string $message) {
    $this->actingAs($this->user)
        ->patchJson('/api/v1/profile', $data)
        ->assertUnprocessable()
        ->assertJsonValidationErrors([$field => $message]);
})->with([
    'nombre vacío' => [['name' => ''], 'name', 'Escribe tu nombre.'],
    'nombre de más de 100 caracteres' => [['name' => str_repeat('a', 101)], 'name', 'Nombre no puede tener más de 100 caracteres.'],
    'usuario vacío' => [['username' => ''], 'username', 'Escribe tu nombre de usuario.'],
    'usuario de menos de 3 caracteres' => [['username' => 'an'], 'username', 'Nombre de usuario debe tener al menos 3 caracteres.'],
    'usuario con caracteres no permitidos' => [['username' => 'ana perez'], 'username', 'Usa solo letras sin tildes, números, punto y guion bajo.'],
    'correo sin formato' => [['email' => 'ana-correo.com'], 'email', 'Escribe un correo válido.'],
]);

it('deja corregir el correo aunque no esté verificado', function () {
    $user = User::factory()->unverified()->create(['email' => 'luis@corre.com']);

    $this->actingAs($user)
        ->patchJson('/api/v1/profile', ['email' => 'luis@correo.com', 'current_password' => 'password'])
        ->assertOk()
        ->assertJsonPath('data.email', 'luis@correo.com');

    Notification::assertSentTo($user, VerifyEmailNotification::class);
});

it('responde 401 cuando no hay sesión', function () {
    $this->patchJson('/api/v1/profile', ['name' => 'Ana'])
        ->assertUnauthorized()
        ->assertJsonPath('code', 'unauthenticated');
});
