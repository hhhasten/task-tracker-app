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
    onCreateTask: (columnId: string) => void;
    isHighlighted?: boolean;
    isDimmed?: boolean;
}

export function BoardColumn({ column, tasks, onUpdateTitle, onUpdateDescription, onCreateTask, isHighlighted, isDimmed }: BoardColumnProps) {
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
                className="flex flex-col gap-2 grow overflow-y-auto pb-2 -mx-1 px-1 -mt-1 pt-1 min-h-[60px]"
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
            <button
                onClick={() => onCreateTask(column.id)}
                className="mt-2 shrink-0 w-full py-2 px-3 border border-dashed border-border hover:border-primary/40 hover:bg-muted/80 text-muted-foreground hover:text-foreground text-sm font-medium rounded-lg flex items-center justify-center gap-1.5 transition-all duration-200 active:scale-[0.98]"
            >
                <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    width="16" 
                    height="16" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                >
                    <path d="M5 12h14" />
                    <path d="M12 5v14" />
                </svg>
            </button>
        </div>
    );
}
