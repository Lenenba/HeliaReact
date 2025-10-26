<?php
// app/Http/Requests/Admin/MenuItemStoreRequest.php
namespace App\Http\Requests\Admin;

use App\Models\MenuItem;
use Illuminate\Foundation\Http\FormRequest;

class MenuItemStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', [MenuItem::class, $this->route('menu')]) ?? false;
    }

    public function rules(): array
    {
        return [
            'parent_id'    => ['nullable', 'integer', 'exists:menu_items,id'],
            'title'        => ['required', 'string', 'max:255'],
            'url'          => ['nullable', 'url', 'max:2048'],
            'route_name'   => ['nullable', 'string', 'max:190'],
            'route_params' => ['nullable', 'array'],
            'is_active'    => ['boolean'],
            'order'        => ['nullable', 'integer', 'min:0'],
            'target'       => ['nullable', 'in:self,blank'],
            'rel'          => ['nullable', 'string', 'max:190'],
            'icon'         => ['nullable', 'string', 'max:190'],
            'visibility'   => ['nullable', 'array'],
        ];
    }

    public function withValidator($validator)
    {
        $validator->after(function ($v) {
            $url = $this->input('url');
            $route = $this->input('route_name');

            if (empty($url) && empty($route)) {
                $v->errors()->add('url', 'Provide either url or route_name.');
                $v->errors()->add('route_name', 'Provide either route_name or url.');
            }
        });
    }
}
