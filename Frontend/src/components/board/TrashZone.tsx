import { useDroppable } from "@dnd-kit/core";
import { Trash2 } from "lucide-react";

interface TrashZoneProps {
    isDraggingActive: boolean;
}

export function TrashZone({ isDraggingActive }: TrashZoneProps) {
    const { setNodeRef, isOver } = useDroppable({
        id: "trash",
    });

    return (
        <div
            ref={setNodeRef}
            className={`w-full max-w-[340px] mx-auto flex items-center justify-center h-30 rounded-xl transition-all duration-300 ease-in-out mt-12 backdrop-blur-sm ${
                isDraggingActive
                    ? "opacity-100 translate-y-0 pointer-events-auto scale-100 bg-muted/20 text-muted-foreground"
                    : "opacity-0 translate-y-3 pointer-events-none scale-95 bg-transparent text-transparent"
            } ${
                isOver
                    ? "border-primary/70 bg-muted/60 text-primary scale-[1.03] shadow-sm shadow-primary/5"
                    : "hover:border-border/80"
            }`}
        >
            <div 
                className={`flex items-center justify-center gap-2 transition-all duration-200 ${
                    isDraggingActive ? "opacity-100" : "opacity-0"
                }`}
            >
                <Trash2 
                    className={`w-4 h-4 transition-transform duration-200 ${
                        isOver ? "scale-110 text-primary" : "text-muted-foreground/80"
                    }`} 
                />
            </div>
        </div>
    );
}