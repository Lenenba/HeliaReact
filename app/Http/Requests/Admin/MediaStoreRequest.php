<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class MediaStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        // return $this->user()?->hasRole('admin') ?? false;
        return true;
    }

    public function rules(): array
    {
        return [
            'file' => ['required', 'file', 'max:10240'], // 10 MB (ajuste selon besoin)
            'title' => ['nullable', 'string', 'max:190'],
            'alt' => ['nullable', 'string', 'max:190'],
            'caption' => ['nullable', 'string'],
            'is_public' => ['nullable', 'boolean'],
        ];
    }
}
