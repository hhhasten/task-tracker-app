import { useState, useEffect } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripHorizontal } from "lucide-react";
import type { IssueResponse } from "../../types";
import { EditableText } from "./EditableText";

interface TaskCardProps {
    task: IssueResponse;
    onUpdateTitle: (id: number, title: string) => void;
    onUpdateDescription: (id: number, description: string) => void;
    isDragOverlay?: boolean;
}

export function TaskCard({ task, onUpdateTitle, onUpdateDescription, isDragOverlay }: TaskCardProps) {
    const [isGrabbed, setIsGrabbed] = useState(false);

    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: task.id,
        data: { type: "task", task },
    });

    useEffect(() => {
        if (!isGrabbed) return;
        const release = () => setIsGrabbed(false);
        window.addEventListener("mouseup", release);
        return () => window.removeEventListener("mouseup", release);
    }, [isGrabbed]);

    useEffect(() => {
        if (isDragging) setIsGrabbed(false);
    }, [isDragging]);

    if (isDragging) {
        return (
            <div
                ref={setNodeRef}
                style={{ transform: CSS.Translate.toString(transform), transition }}
                className="rounded-lg min-h-[100px] border-2 border-dashed border-primary/20 bg-card/30"
            />
        );
    }


    const lifted = isGrabbed || isDragOverlay;

    return (
        <div
            ref={isDragOverlay ? undefined : setNodeRef}
            style={isDragOverlay ? undefined : { transform: CSS.Translate.toString(transform), transition }}
            className={`flex flex-col gap-1 rounded-lg border bg-card p-3 transition-all duration-150 ${
                lifted
                    ? "z-10 scale-100 border-primary/20 shadow-2xl shadow-black/60 ring-2 ring-primary/30"
                    : "border-transparent hover:border-border/100"
            }`}
            {...(isDragOverlay ? {} : attributes)}
        >
            <div
                className="flex cursor-grab justify-center py-0.5 text-muted-foreground/30 transition-colors hover:text-muted-foreground active:cursor-grabbing"
                onMouseDown={() => setIsGrabbed(true)}
                {...(isDragOverlay ? {} : listeners)}
            >
                <GripHorizontal size={16} />
            </div>

            <EditableText
                value={task.title}
                onSave={(title) => onUpdateTitle(task.id, title)}
                variant="title"
            />

            {task.description && (
                <EditableText
                    value={task.description}
                    onSave={(desc) => onUpdateDescription(task.id, desc)}
                    variant="description"
                />
            )}
        </div>
    );
}