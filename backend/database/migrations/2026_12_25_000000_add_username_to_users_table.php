<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    /**
     * Nombre de usuario: solo se muestra (@usuario), no sirve para iniciar sesión.
     * Las cuentas que ya existen reciben uno a partir de su correo.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('username', 30)->nullable()->unique();
        });

        DB::table('users')->orderBy('id')->select('id', 'email')->get()->each(function (object $user) {
            DB::table('users')->where('id', $user->id)->update(['username' => $this->usernameFrom($user->email)]);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->string('username', 30)->nullable(false)->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('username');
        });
    }

    /**
     * laura.gomez+app@correo.com → laura.gomezapp; si ya está tomado, laura.gomezapp2, laura.gomezapp3…
     */
    private function usernameFrom(string $email): string
    {
        $base = preg_replace('/[^a-z0-9._]/', '', Str::lower(Str::ascii(Str::before($email, '@'))));
        $base = substr(strlen($base) < 3 ? 'usuario'.$base : $base, 0, 30);

        $username = $base;
        for ($number = 2; DB::table('users')->where('username', $username)->exists(); $number++) {
            $username = substr($base, 0, 30 - strlen((string) $number)).$number;
        }

        return $username;
    }
};
