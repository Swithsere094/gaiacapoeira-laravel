import { PlayCircle } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { toEmbedUrl } from '@/lib/video-url';

/**
 * Video de un ejercicio (YouTube o Vimeo) en una ventana. El reproductor se
 * carga recién al abrirla, para no gastar datos del celular.
 */
export function VideoDialog({
    open,
    onOpenChange,
    title,
    url,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    url: string;
}) {
    const embed = toEmbedUrl(url);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <PlayCircle className="h-5 w-5 text-primary" />
                        {title}
                    </DialogTitle>
                </DialogHeader>
                <div className="aspect-video overflow-hidden rounded-lg border border-border bg-background">
                    {open && embed ? (
                        <iframe
                            src={embed}
                            title={`Video: ${title}`}
                            className="h-full w-full"
                            allow="encrypted-media; picture-in-picture; fullscreen"
                            allowFullScreen
                        />
                    ) : (
                        <p className="flex h-full items-center justify-center p-6 text-center text-muted-foreground">
                            Este video no se puede reproducir aquí.
                        </p>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
