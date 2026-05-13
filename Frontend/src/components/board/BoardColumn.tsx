import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useMemo } from "react";
import type { Column, IssueResponse } from "../../types";
import { TaskCard } from "./TaskCard";

interface BoardColumnProps {
    column: Column;
    tasks: IssueResponse[];
    onUpdateTitle: (id: number, title: string) => void;
    onUpdateDescription: (id: number, description: string) => void;
    isHighlighted?: boolean;
    isDimmed?: boolean;
}

export function BoardColumn({ column, tasks, onUpdateTitle, onUpdateDescription, isHighlighted, isDimmed }: BoardColumnProps) {
    const { setNodeRef } = useDroppable({
        id: column.id,
        data: {
            type: "column",
            column,
        },
    });

    const taskIds = useMemo(() => tasks.map((t) => t.id), [tasks]);

    return (
        <div
            className={`bg-muted/50 backdrop-blur-sm text-foreground w-[340px] shrink-0 h-[700px] rounded-xl border p-4 flex flex-col transition-all duration-200 ${isHighlighted
                    ? "ring-2 ring-primary/30 bg-primary/5 border-primary/30"
                    : isDimmed
                        ? "opacity-60 border-border/40"
                        : "border-border/40"
                }`}
        >
            {/* Column header */}
            <div className="flex items-center justify-between mb-4 shrink-0">
                <h2 className="font-semibold text-base text-foreground">{column.title}</h2>
                <span className="text-xs text-muted-foreground bg-background/50 px-2 py-0.5 rounded-full font-medium">
                    {tasks.length}
                </span>
            </div>

            {/* Tasks list */}
            <div
                ref={setNodeRef}
                className="flex flex-col gap-2 grow overflow-y-auto overflow-x-hidden pb-2 -mr-1 pr-1 min-h-[60px]"
            >
                <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
                    {tasks.map((task) => (
                        <TaskCard
                            key={task.id}
                            task={task}
                            onUpdateTitle={onUpdateTitle}
                            onUpdateDescription={onUpdateDescription}
                        />
                    ))}
                </SortableContext>
            </div>
        </div>
    );
}
