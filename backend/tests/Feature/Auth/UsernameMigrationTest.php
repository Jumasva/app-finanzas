<?php

use App\Models\User;
use Illuminate\Support\Facades\DB;

it('da un nombre de usuario válido y único a las cuentas que ya existían', function () {
    $migration = require database_path('migrations/2026_12_25_000000_add_username_to_users_table.php');
    $long = str_repeat('a', 40);

    $emails = ['Laura.Gomez+app@correo.com', 'ana@correo.com', 'ana@otro.com', 'jo@correo.com', "$long@correo.com", "$long@otro.com"];
    $ids = collect($emails)->map(fn (string $email) => User::factory()->create(['email' => $email])->id);

    $migration->down();
    $migration->up();

    expect(DB::table('users')->whereIn('id', $ids)->orderBy('id')->pluck('username')->all())->toBe([
        'laura.gomezapp',
        'ana',
        'ana2',
        'usuariojo',
        str_repeat('a', 30),
        str_repeat('a', 29).'2',
    ]);
});
