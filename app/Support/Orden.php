<?php

namespace App\Support;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;

/** Subir o bajar un elemento en una lista ordenada por `sort_order` (editor). */
final class Orden
{
    /**
     * Cambia el lugar de `$item` con el de al lado y renumera toda la lista
     * (0, 1, 2…), así los empates viejos no traban el orden.
     *
     * @param  Collection<int, covariant Model>  $items  en el orden actual
     */
    public static function mover(Collection $items, Model $item, string $direction): void
    {
        $list = $items->values()->all();
        $i = array_search($item->getKey(), array_map(fn (Model $m) => $m->getKey(), $list), true);
        $j = $direction === 'up' ? $i - 1 : $i + 1;

        if ($i === false || ! isset($list[$j])) {
            return;
        }

        [$list[$i], $list[$j]] = [$list[$j], $list[$i]];

        foreach ($list as $order => $model) {
            if ($model->getAttribute('sort_order') !== $order) {
                $model->setAttribute('sort_order', $order);
                $model->save();
            }
        }
    }
}
