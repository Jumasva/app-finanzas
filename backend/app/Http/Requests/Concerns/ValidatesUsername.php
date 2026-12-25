<?php

namespace App\Http\Requests\Concerns;

use App\Models\User;
use Illuminate\Validation\Rule;

/**
 * Reglas del nombre de usuario, las mismas al registrarse y al cambiarlo.
 * Se guarda en minúsculas, así que se valida y se compara en minúsculas.
 */
trait ValidatesUsername
{
    use NormalizesEmail {
        prepareForValidation as private normalizeEmail;
    }

    protected function prepareForValidation(): void
    {
        $this->normalizeEmail();

        if (is_string($this->username)) {
            $this->merge(['username' => mb_strtolower($this->username)]);
        }
    }

    /**
     * @param  User|null  $owner  quien lo cambia: puede volver a enviar el suyo
     * @return array<int, mixed>
     */
    protected function usernameRules(?User $owner = null): array
    {
        return [
            'required',
            'string',
            'min:3',
            'max:30',
            // \z y no $: así tampoco pasa un salto de línea al final
            'regex:/\A[a-z0-9._]+\z/',
            Rule::unique('users', 'username')->ignore($owner),
        ];
    }
}
