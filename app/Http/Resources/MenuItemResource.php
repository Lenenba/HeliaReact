<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class MenuItemResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id'          => $this->id,
            'title'       => $this->title,
            'url'         => $this->url,
            'route'       => $this->route_name,
            'params'      => $this->route_params,
            'is_active'   => $this->is_active,
            'order'       => $this->order,
            'depth'       => $this->depth,
            'children'    => MenuItemResource::collection($this->whenLoaded('children')),
        ];
    }
}
