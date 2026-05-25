import { useState, useCallback, useMemo, useEffect } from "react";
import {
    DndContext,
    DragOverlay,
    PointerSensor,
    useSensor,
    useSensors,
    pointerWithin,
    type DragStartEvent,
    type DragOverEvent,
    type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import type { Column, IssueResponse } from "../../types";
import { defaultTasks } from "../../mockData";
import { BoardColumn } from "./BoardColumn";
import { TaskCard } from "./TaskCard";
import { useAuth } from "../../context/AuthContext";
import { TrashZone } from "./TrashZone";

const LOCAL_STORAGE_KEY = "kanban_local_tasks";

const defaultCols: Column[] = [
    { id: "todo", title: "To Do" },
    { id: "in-progress", title: "In Progress" },
    { id: "done", title: "Done" },
];

export function Board() {
    const { isAuthenticated } = useAuth();

    const [columns] = useState<Column[]>(defaultCols);
    
    const [tasks, setTasks] = useState<IssueResponse[]>(() => {
        if (localStorage.getItem("token")) {
            return []; 
        }

        const savedTasks = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (savedTasks) {
            try {
                return JSON.parse(savedTasks);
            } catch (e) {
                console.error("Issue parsing error", e);
                return defaultTasks;
            }
        }
        return defaultTasks;
    });

    const handleCreateTask = useCallback((columnId: string) => {
        setTasks((prev) => {
            const colTasks = prev.filter((t) => t.status === columnId);
            const maxOrder = colTasks.length > 0 
                ? Math.max(...colTasks.map((t) => t.order)) 
                : 0;

            const newTask: IssueResponse = {
                id: Date.now(),
                title: "New task",
                description: "Describe your task",
                status: columnId,
                order: maxOrder + 1000,
            };

            return [...prev, newTask];
        });
}, []);

    const [activeTask, setActiveTask] = useState<IssueResponse | null>(null);
    const [overColumnId, setOverColumnId] = useState<string | null>(null);

    useEffect(() => {
        if (!isAuthenticated) {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(tasks));
        }
    }, [tasks, isAuthenticated]);

    useEffect(() => {
        if (isAuthenticated) {
            // Тут будет fetch/axios запрос к твоему ASP.NET Core API
            // Например: fetch('/api/boards/active')
            // .then(res => res.json())
            // .then(data => setTasks(data));
            
            console.log("User is authorized, requesting boards from backend...");
        } else {
            const savedTasks = localStorage.getItem(LOCAL_STORAGE_KEY);
            setTasks(savedTasks ? JSON.parse(savedTasks) : defaultTasks);
        }
    }, [isAuthenticated]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 3 } })
    );

    const handleDragStart = useCallback((event: DragStartEvent) => {
        const task = tasks.find((t) => t.id === event.active.id);
        if (task) setActiveTask({ ...task });
    }, [tasks]);

    // Cross-column moves happen here optimistically so the placeholder
    // appears in the correct column and position during drag
    const handleDragOver = useCallback((event: DragOverEvent) => {
        const { active, over } = event;
        if (!over) { setOverColumnId(null); return; }

        const activeId = active.id as number;
        const overData = over.data.current;

        const targetCol = overData?.type === "column"
            ? (over.id as string)
            : overData?.type === "task"
                ? overData.task.status
                : null;

        if (!targetCol) return;
        setOverColumnId(targetCol);

        setTasks((prev) => {
            const draggedTask = prev.find((t) => t.id === activeId);
            if (!draggedTask || draggedTask.status === targetCol) return prev;

            const targetColTasks = prev
                .filter((t) => t.status === targetCol)
                .sort((a, b) => a.order - b.order);

            // Insert before the hovered task, or at the end if hovering the column itself
            const insertIndex = overData?.type === "task"
                ? targetColTasks.findIndex((t) => t.id === over.id)
                : targetColTasks.length;

            const updated = [...targetColTasks];
            updated.splice(insertIndex === -1 ? updated.length : insertIndex, 0, {
                ...draggedTask,
                status: targetCol,
            });

            const others = prev.filter((t) => t.status !== targetCol && t.id !== activeId);
            return [...others, ...updated.map((t, i) => ({ ...t, order: (i + 1) * 1000 }))];
        });
    }, []);

    // Only same-column reordering is left here
    const handleDragEnd = useCallback((event: DragEndEvent) => {
        setActiveTask(null);
        setOverColumnId(null);

        const { active, over } = event;
        if (!over || active.id === over.id) return;

        if (over.id === "trash") {
            const activeId = active.id as number;
            setTasks((prev) => prev.filter((t) => t.id !== activeId));
            return;
        }

        const overData = over.data.current;
        if (overData?.type !== "task") return;

        const activeId = active.id as number;
        const overId = overData.task.id as number;

        setTasks((prev) => {
            const draggedTask = prev.find((t) => t.id === activeId);
            const targetTask = prev.find((t) => t.id === overId);
            if (!draggedTask || !targetTask || draggedTask.status !== targetTask.status) return prev;

            const colTasks = prev
                .filter((t) => t.status === draggedTask.status)
                .sort((a, b) => a.order - b.order);

            const oldIdx = colTasks.findIndex((t) => t.id === activeId);
            const newIdx = colTasks.findIndex((t) => t.id === overId);
            if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return prev;

            const reordered = arrayMove(colTasks, oldIdx, newIdx)
                .map((t, i) => ({ ...t, order: (i + 1) * 1000 }));

            return [...prev.filter((t) => t.status !== draggedTask.status), ...reordered];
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
            map[col.id] = tasks
                .filter((t) => t.status === col.id)
                .sort((a, b) => a.order - b.order);
        }
        return map;
    }, [columns, tasks]);

    return (
        <div className="flex-1 flex flex-col items-center p-6 pt-10 w-full overflow-x-auto">
            <DndContext
                sensors={sensors}
                collisionDetection={pointerWithin}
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
                            onCreateTask={handleCreateTask}
                            isHighlighted={activeTask !== null && overColumnId === col.id}
                            isDimmed={activeTask !== null && activeTask.status === col.id && overColumnId !== col.id}
                        />
                    ))}
                </div>

                <TrashZone isDraggingActive={activeTask !== null} />

                <DragOverlay dropAnimation={{ duration: 200, easing: "cubic-bezier(0.18, 0.67, 0.6, 1.22)" }}>
                    {activeTask && (
                        <TaskCard
                            task={activeTask}
                            onUpdateTitle={handleUpdateTitle}
                            onUpdateDescription={handleUpdateDescription}
                            isDragOverlay
                        />
                    )}
                </DragOverlay>
            </DndContext>
        </div>
    );
}