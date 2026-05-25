import { useDroppable } from "@dnd-kit/core";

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
            className={`w-full max-w-[1060px] mx-auto p-8 rounded-xl border border-dashed flex flex-col items-center justify-center gap-2 transition-all duration-300 ease-in-out ${
                isDraggingActive
                    ? "opacity-20 h-[170px] mt-10 pointer-events-auto"
                    : "opacity-0 h-0 mt-0 p-0 overflow-hidden pointer-events-none border-transparent bg-transparent"
            } ${
                isOver
                    ? "opacity-70 border-destructive bg-destructive/10 text-destructive scale-[1.02] shadow-[0_0_20px_rgba(239,68,68,0.15)]"
                    : "border-muted-foreground/30 bg-muted/10 text-muted-foreground/80 hover:border-destructive/40"
            }`}
        >
            <div className={`flex flex-col items-center justify-center gap-2 transition-opacity duration-200 ${isDraggingActive ? "opacity-100" : "opacity-0"}`}>
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`transition-transform duration-200 ${isOver ? "scale-110 text-destructive" : ""}`}
                >
                    <path d="M3 6h18" />
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                </svg>
            </div>
        </div>
    );
}