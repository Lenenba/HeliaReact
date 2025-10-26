
import * as ziggyJs from 'ziggy-js';
import { usePage } from '@inertiajs/react';

export function useRoute() {
    const { ziggy } = usePage().props as any; // tu as déjà partagé 'ziggy' dans le middleware
    const routeFn = (ziggyJs as any).default ?? (ziggyJs as any);
    return (name: string, params?: any) => routeFn(name, params, undefined, ziggy);
}
