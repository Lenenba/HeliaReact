<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ContentStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        // return $this->user()?->hasRole('admin') ?? false;
        return true;
    }

    public function rules(): array
    {
        return [
            'type' => ['required', 'string', Rule::in(['page', 'post'])],
            'title' => ['required', 'string', 'max:255'],
            'slug' => [
                'required',
                'alpha_dash',
                'max:190',
                Rule::unique('contents', 'slug')->where(fn($q) => $q->where('type', $this->input('type')))
            ],
            'status' => ['required', Rule::in(['draft', 'scheduled', 'published', 'archived'])],
            'published_at' => ['nullable', 'date'],
            'excerpt' => ['nullable', 'string'],
            'body' => ['nullable', 'string'],
            'locale' => ['nullable', 'string', 'max:8'],
            'meta' => ['nullable', 'array'],
            // media
            'cover_media_id' => ['nullable', 'integer', 'exists:media,id'],
            'gallery_media_ids' => ['nullable', 'array'],
            'gallery_media_ids.*' => ['integer', 'exists:media,id'],
            // (optionnel) tags CSV simple
            'tags' => ['nullable', 'string'],
        ];
    }
}
