<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class MenuStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', \App\Models\Menu::class) ?? false;
    }

    public function rules(): array
    {
        return [
            'name'        => ['required', 'string', 'max:190', 'unique:menus,name'],
            'slug'        => ['required', 'string', 'max:190', 'alpha_dash', 'unique:menus,slug'],
            'description' => ['nullable', 'string'],
            'settings'    => ['nullable', 'array'],
        ];
    }
}
