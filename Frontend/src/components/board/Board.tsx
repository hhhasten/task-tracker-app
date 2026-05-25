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
    const [overColumnId, setOverColumnId] = useState<string | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 3 },
        })
    );

    const handleDragStart = useCallback((event: DragStartEvent) => {
        const task = tasks.find((t) => t.id === event.active.id);
        if (task) setActiveTask({ ...task });
    }, [tasks]);

    // ONLY updates highlight — zero task state changes
    const handleDragOver = useCallback((event: DragOverEvent) => {
        const { over } = event;
        if (!over) { setOverColumnId(null); return; }

        const data = over.data.current;
        if (data?.type === "column") {
            setOverColumnId(over.id as string);
        } else if (data?.type === "task") {
            setOverColumnId(data.task.status);
        }
    }, []);

    // ALL mutations happen here, once, on drop
    const handleDragEnd = useCallback((event: DragEndEvent) => {
        setActiveTask(null);
        setOverColumnId(null);

        const { active, over } = event;
        if (!over) return;
        const activeId = active.id as number;

        setTasks((prev) => {
            const draggedTask = prev.find((t) => t.id === activeId);
            if (!draggedTask) return prev;

            const sourceCol = draggedTask.status;

            // Determine target column and optional target task
            let targetCol: string;
            let targetTaskId: number | null = null;
            const overData = over.data.current;

            if (overData?.type === "column") {
                targetCol = over.id as string;
            } else if (overData?.type === "task") {
                targetCol = overData.task.status;
                targetTaskId = overData.task.id;
            } else {
                return prev;
            }

            // Same column — reorder
            if (sourceCol === targetCol) {
                // Dropped on itself — no change
                if (targetTaskId === activeId) return prev;

                const colTasks = prev
                    .filter((t) => t.status === sourceCol)
                    .sort((a, b) => a.order - b.order);

                const oldIdx = colTasks.findIndex((t) => t.id === activeId);
                if (oldIdx === -1) return prev;

                let newIdx: number;

                if (targetTaskId === null) {
                    // Dropped on column area (below all cards) — move to bottom
                    newIdx = colTasks.length - 1;
                } else {
                    newIdx = colTasks.findIndex((t) => t.id === targetTaskId);
                    if (newIdx === -1) return prev;
                }

                if (oldIdx === newIdx) return prev;

                const reordered = arrayMove(colTasks, oldIdx, newIdx).map((t, i) => ({
                    ...t,
                    order: (i + 1) * 1000,
                }));

                const others = prev.filter((t) => t.status !== sourceCol);
                return [...others, ...reordered];
            }

            // Different column — move task
            const targetColTasks = prev
                .filter((t) => t.status === targetCol)
                .sort((a, b) => a.order - b.order);

            if (targetTaskId !== null) {
                const targetIdx = targetColTasks.findIndex((t) => t.id === targetTaskId);
                const copy = [...targetColTasks];
                copy.splice(targetIdx + 1, 0, { ...draggedTask, status: targetCol, order: 0 });
                const reordered = copy.map((t, i) => ({ ...t, order: (i + 1) * 1000 }));
                const others = prev.filter((t) => t.status !== targetCol && t.id !== activeId);
                return [...others, ...reordered];
            }

            // Dropped on empty column or column area
            const maxOrder = targetColTasks.length > 0
                ? Math.max(...targetColTasks.map((t) => t.order))
                : 0;
            return prev.map((t) =>
                t.id === activeId ? { ...t, status: targetCol, order: maxOrder + 1000 } : t
            );
        });
    }, []);

    const handleDragCancel = useCallback(() => {
        setActiveTask(null);
        setOverColumnId(null);
    }, []);

    const handleUpdateTitle = useCallback((id: number, title: string) => {
        setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, title } : t)));
    }, []);

    const handleUpdateDescription = useCallback((id: number, description: string) => {
        setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, description } : t)));
    }, []);

    const columnTasksMap = useMemo(() => {
        const map: Record<string, IssueResponse[]> = {};
        for (const col of columns) {
            map[col.id] = tasks.filter((t) => t.status === col.id).sort((a, b) => a.order - b.order);
        }
        return map;
    }, [columns, tasks]);

    return (
        <div className="flex-1 flex items-start justify-center p-6 pt-10 overflow-x-auto">
            <DndContext
                sensors={sensors}
                collisionDetection={closestCorners}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
                onDragCancel={handleDragCancel}
            >
                <div className="flex gap-5">
                    {columns.map((col) => (
                        <BoardColumn
                            key={col.id}
                            column={col}
                            tasks={columnTasksMap[col.id]}
                            onUpdateTitle={handleUpdateTitle}
                            onUpdateDescription={handleUpdateDescription}
                            isHighlighted={activeTask !== null && overColumnId === col.id}
                            isDimmed={activeTask !== null && activeTask.status === col.id && overColumnId !== col.id}
                        />
                    ))}
                </div>

                <DragOverlay dropAnimation={{ duration: 200, easing: "cubic-bezier(0.18, 0.67, 0.6, 1.22)" }}>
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
