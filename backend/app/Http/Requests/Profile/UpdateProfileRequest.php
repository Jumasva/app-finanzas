<?php

namespace App\Http\Requests\Profile;

use App\Http\Requests\Concerns\ValidatesUsername;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProfileRequest extends FormRequest
{
    use ValidatesUsername;

    /**
     * Solo llega aquí un usuario con sesión: la ruta es privada.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Reglas de PATCH /profile (contrato de API v1): solo se valida lo que se envía.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'username' => ['sometimes', ...$this->usernameRules($this->user())],
            // Cambiar el correo cambia con qué se entra: se confirma con la contraseña
            'current_password' => ['required_with:email', 'string', 'current_password'],
            'email' => ['sometimes', 'required', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($this->user())],
        ];
    }
}
