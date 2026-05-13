import { useState, useCallback, useMemo } from "react";
import {
    DndContext,
    DragOverlay,
    PointerSensor,
    useSensor,
    useSensors,
    closestCorners,
    type DragStartEvent,
    type DragOverEvent,
    type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import type { Column, IssueResponse } from "../../types";
import { defaultTasks } from "../../mockData";
import { BoardColumn } from "./BoardColumn";
import { TaskCard } from "./TaskCard";

const defaultCols: Column[] = [
    { id: "todo", title: "To Do" },
    { id: "in-progress", title: "In Progress" },
    { id: "done", title: "Done" },
];

export function Board() {
    const [columns] = useState<Column[]>(defaultCols);
    const [tasks, setTasks] = useState<IssueResponse[]>(defaultTasks);
    const [activeTask, setActiveTask] = useState<IssueResponse | null>(null);

    // Require a minimum drag distance before starting — prevents accidental drags
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5,
            },
        })
    );

    // Get sorted tasks for a specific column
    const getColumnTasks = useCallback(
        (columnId: string) => {
            return tasks
                .filter((t) => t.status === columnId)
                .sort((a, b) => a.order - b.order);
        },
        [tasks]
    );

    // Find which column a task belongs to
    const findTaskColumn = useCallback(
        (taskId: number): string | undefined => {
            const task = tasks.find((t) => t.id === taskId);
            return task?.status;
        },
        [tasks]
    );

    const handleDragStart = useCallback(
        (event: DragStartEvent) => {
            const { active } = event;
            const task = tasks.find((t) => t.id === active.id);
            if (task) {
                setActiveTask(task);
            }
        },
        [tasks]
    );

    const handleDragOver = useCallback(
        (event: DragOverEvent) => {
            const { active, over } = event;
            if (!over) return;

            const activeId = active.id as number;
            const overId = over.id;

            // Determine source column
            const activeColumn = findTaskColumn(activeId);
            if (!activeColumn) return;

            // Determine target column
            let overColumn: string | undefined;
            if (typeof overId === "string") {
                // Dropped over a column directly
                overColumn = overId;
            } else {
                // Dropped over another task
                overColumn = findTaskColumn(overId as number);
            }

            if (!overColumn || activeColumn === overColumn) return;

            // Move task to the new column
            setTasks((prev) => {
                const updated = prev.map((t) => {
                    if (t.id === activeId) {
                        return { ...t, status: overColumn };
                    }
                    return t;
                });
                return updated;
            });
        },
        [findTaskColumn]
    );

    const handleDragEnd = useCallback(
        (event: DragEndEvent) => {
            setActiveTask(null);

            const { active, over } = event;
            if (!over) return;

            const activeId = active.id as number;
            const overId = over.id;

            // If dropped on the same task, do nothing
            if (activeId === overId) return;

            // If dropped on another task in the same column — reorder
            if (typeof overId === "number") {
                const activeColumn = findTaskColumn(activeId);
                const overColumn = findTaskColumn(overId);

                if (activeColumn && activeColumn === overColumn) {
                    setTasks((prev) => {
                        const columnTasks = prev
                            .filter((t) => t.status === activeColumn)
                            .sort((a, b) => a.order - b.order);

                        const oldIndex = columnTasks.findIndex((t) => t.id === activeId);
                        const newIndex = columnTasks.findIndex((t) => t.id === overId);

                        if (oldIndex === -1 || newIndex === -1) return prev;

                        const reordered = arrayMove(columnTasks, oldIndex, newIndex);

                        // Reassign order values
                        const reorderedWithOrder = reordered.map((t, i) => ({
                            ...t,
                            order: (i + 1) * 1000,
                        }));

                        // Replace only the tasks in this column
                        const otherTasks = prev.filter((t) => t.status !== activeColumn);
                        return [...otherTasks, ...reorderedWithOrder];
                    });
                }
            }
        },
        [findTaskColumn]
    );

    const handleUpdateTitle = useCallback((id: number, title: string) => {
        setTasks((prev) =>
            prev.map((t) => (t.id === id ? { ...t, title } : t))
        );
    }, []);

    const handleUpdateDescription = useCallback((id: number, description: string) => {
        setTasks((prev) =>
            prev.map((t) => (t.id === id ? { ...t, description } : t))
        );
    }, []);

    // Memoize column task lists
    const columnTasksMap = useMemo(() => {
        const map: Record<string, IssueResponse[]> = {};
        for (const col of columns) {
            map[col.id] = getColumnTasks(col.id);
        }
        return map;
    }, [columns, getColumnTasks]);

    return (
        <div className="flex-1 flex items-start justify-center p-6 pt-10 overflow-x-auto">
            <DndContext
                sensors={sensors}
                collisionDetection={closestCorners}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
            >
                <div className="flex gap-5">
                    {columns.map((col) => (
                        <BoardColumn
                            key={col.id}
                            column={col}
                            tasks={columnTasksMap[col.id]}
                            onUpdateTitle={handleUpdateTitle}
                            onUpdateDescription={handleUpdateDescription}
                        />
                    ))}
                </div>

                {/* Drag overlay — the "ghost" card that follows the cursor */}
                <DragOverlay dropAnimation={{
                    duration: 200,
                    easing: "cubic-bezier(0.18, 0.67, 0.6, 1.22)",
                }}>
                    {activeTask ? (
                        <TaskCard
                            task={activeTask}
                            onUpdateTitle={handleUpdateTitle}
                            onUpdateDescription={handleUpdateDescription}
                            isDragOverlay
                        />
                    ) : null}
                </DragOverlay>
            </DndContext>
        </div>
    );
}
