<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class MediaUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        // return $this->user()?->hasRole('admin') ?? false;
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['nullable', 'string', 'max:190'],
            'alt' => ['nullable', 'string', 'max:190'],
            'caption' => ['nullable', 'string'],
            'is_public' => ['nullable', 'boolean'],
            'published_at' => ['nullable', 'date'],
        ];
    }
}
