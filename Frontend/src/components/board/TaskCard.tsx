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

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: task.id,
        data: {
            type: "task",
            task,
        },
    });

    // Release grab on mouseup anywhere
    useEffect(() => {
        if (!isGrabbed) return;
        const release = () => setIsGrabbed(false);
        window.addEventListener("mouseup", release);
        return () => window.removeEventListener("mouseup", release);
    }, [isGrabbed]);

    // Also release when drag starts (DragOverlay takes over)
    useEffect(() => {
        if (isDragging) setIsGrabbed(false);
    }, [isDragging]);

    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
    };

    // When being dragged, show placeholder
    if (isDragging) {
        return (
            <div
                ref={setNodeRef}
                style={style}
                className="bg-card/30 border-2 border-dashed border-primary/20 p-3 rounded-lg min-h-[80px]"
            />
        );
    }

    const lifted = isGrabbed || isDragOverlay;

    return (
        <div
            ref={isDragOverlay ? undefined : setNodeRef}
            style={isDragOverlay ? undefined : style}
            className={`bg-card p-3 rounded-lg flex flex-col gap-1 border transition-all duration-150 ${lifted
                    ? "shadow-2xl shadow-black/30 rotate-[2deg] scale-105 ring-2 ring-primary/30 border-primary/20 z-10"
                    : "border-transparent hover:border-border/50"
                }`}
            {...(isDragOverlay ? {} : attributes)}
        >
            {/* Drag handle */}
            <div
                className="drag-handle flex justify-center text-muted-foreground/30 hover:text-muted-foreground cursor-grab active:cursor-grabbing transition-colors py-0.5"
                onMouseDown={() => setIsGrabbed(true)}
                {...(isDragOverlay ? {} : listeners)}
            >
                <GripHorizontal size={16} />
            </div>

            {/* Title */}
            <EditableText
                value={task.title}
                onSave={(newTitle) => onUpdateTitle(task.id, newTitle)}
                variant="title"
            />

            {/* Description */}
            {task.description && (
                <EditableText
                    value={task.description}
                    onSave={(newDesc) => onUpdateDescription(task.id, newDesc)}
                    variant="description"
                />
            )}
        </div>
    );
}
