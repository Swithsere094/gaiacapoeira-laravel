import { Link } from '@inertiajs/react';
import { Dumbbell, LayoutList } from 'lucide-react';
import { usePathname } from '@/lib/navigation';
import { cn } from '@/lib/utils';

const ITEMS = [
    { href: '/retos/editor', label: 'Grupos y sesiones', icon: LayoutList },
    { href: '/retos/editor/ejercicios', label: 'Ejercicios', icon: Dumbbell },
];

/** Secciones del editor de Entrenar. */
export function EditorNav() {
    const pathname = usePathname();
    const active = pathname.startsWith('/retos/editor/ejercicios')
        ? '/retos/editor/ejercicios'
        : '/retos/editor';

    return (
        <nav aria-label="Secciones del editor" className="flex flex-wrap gap-2">
            {ITEMS.map((item) => (
                <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active === item.href ? 'page' : undefined}
                    className={cn(
                        'inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm transition-colors',
                        active === item.href
                            ? 'border-primary bg-primary/15 text-foreground'
                            : 'border-border text-muted-foreground hover:text-foreground',
                    )}
                >
                    <item.icon aria-hidden="true" className="h-4 w-4" />
                    {item.label}
                </Link>
            ))}
        </nav>
    );
}
