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
import type { Column, IssueResponse } from "../../types";
import { defaultTasks } from "../../mockData";
import { BoardColumn } from "./BoardColumn";
import { TaskCard } from "./TaskCard";
import { useAuth } from "../../context/AuthContext";
import { TrashZone } from "./TrashZone";
import { Loader2 } from "lucide-react";

// ─── Constants ───────────────────────────────────────────────────────────────

const API_BASE = "http://localhost:5055/api";
const LOCAL_STORAGE_KEY = "kanban_local_tasks";

const DEFAULT_COLUMNS: Column[] = [
    { id: "ToDo",       title: "To Do"       },
    { id: "InProgress", title: "In Progress" },
    { id: "Done",       title: "Done"        },
];

const STATUS_MAP: Record<string, number> = {
    "ToDo": 0,
    "InProgress": 1,
    "Done": 2,
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const authHeaders = (token: string): HeadersInit => ({
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`,
});

const loadLocalTasks = (): IssueResponse[] => {
    try {
        const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
        return saved ? JSON.parse(saved) : defaultTasks;
    } catch {
        return defaultTasks;
    }
};

// ─── Component ───────────────────────────────────────────────────────────────

export function Board() {
    const { isAuthenticated, token, currentBoardId, isLoading, loadStyle } = useAuth();

    const [columns] = useState<Column[]>(DEFAULT_COLUMNS);
    const [activeTask, setActiveTask] = useState<IssueResponse | null>(null);
    const [overColumnId, setOverColumnId] = useState<string | null>(null);
    const [tasks, setTasks] = useState<IssueResponse[]>([]);
    
    const [lastMoveData, setLastMoveData] = useState<{
        status: string;
        prevOrder: number | null;
        nextOrder: number | null;
    } | null>(null);

    // ── Side effects ──────────────────────────────────────────────────────────

    useEffect(() => {
        let isMounted = true;

        if (!isAuthenticated || !token || currentBoardId === null) {
            setTasks(loadLocalTasks());
            return;
        }

        const fetchBoardIssues = async () => {
            try {
                const issuesRes = await fetch(`${API_BASE}/boards/${currentBoardId}/issues`, {
                    headers: authHeaders(token),
                });
                if (issuesRes.ok && isMounted) {
                    setTasks(await issuesRes.json());
                }
            } catch (err) {
                console.error("Failed to load issues for board:", currentBoardId, err);
            }
        };

        fetchBoardIssues();

        return () => { isMounted = false; };
    }, [isAuthenticated, token, currentBoardId]);

    useEffect(() => {
        if (currentBoardId === null && tasks.length > 0) {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(tasks));
        }
    }, [tasks, currentBoardId]);

    // ── Task handlers ─────────────────────────────────────────────────────────

    const handleCreateTask = useCallback(async (columnId: string) => {
        const payload = { title: "New task", description: "Describe your task" };
        const tempId = Date.now();

        setTasks((prev) => {
            const colTasks = prev.filter((t) => t.status === columnId);
            const maxOrder = colTasks.length ? Math.max(...colTasks.map((t) => t.order)) : 0;
            return [
                ...prev, 
                { id: tempId, ...payload, status: columnId, order: maxOrder + 1000 }
            ];
        });

        if (isAuthenticated && token && currentBoardId) {
            try {
                const res = await fetch(`${API_BASE}/issues`, {
                    method: "POST",
                    headers: authHeaders(token),
                    body: JSON.stringify({ ...payload, status: columnId, boardId: currentBoardId }),
                });

                if (res.ok) {
                    const created: IssueResponse = await res.json();
                    setTasks((prev) => prev.map((task) => (task.id === tempId ? created : task)));
                } else {
                    setTasks((prev) => prev.filter((task) => task.id !== tempId));
                }
            } catch (err) {
                setTasks((prev) => prev.filter((task) => task.id !== tempId));
            }
        }
    }, [isAuthenticated, token, currentBoardId]);

    const handleUpdateTask = useCallback((
        id: number,
        patch: Partial<Pick<IssueResponse, "title" | "description">>
    ) => {
        setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));

        if (isAuthenticated && token && currentBoardId !== null) {
            const currentTask = tasks.find(t => t.id === id);
            if (!currentTask) return;

            fetch(`${API_BASE}/issues/${id}`, {
                method: "PUT",
                headers: authHeaders(token),
                body: JSON.stringify({ 
                    title: patch.title !== undefined ? patch.title : currentTask.title, 
                    description: patch.description !== undefined ? patch.description : currentTask.description 
                }),
            }).catch(console.error);
        }
    }, [isAuthenticated, token, currentBoardId, tasks]);

    const handleClearColumn = useCallback(async (columnId: string) => {
        const tasksToClear = tasks.filter((t) => t.status === columnId);
        if (tasksToClear.length === 0) return;

        setTasks((prev) => prev.filter((t) => t.status !== columnId));

        if (isAuthenticated && token && currentBoardId !== null) {
            try {
                for (const task of tasksToClear) {
                    await fetch(`${API_BASE}/issues/${task.id}`, {
                        method: "DELETE",
                        headers: authHeaders(token),
                    });
                }
            } catch (err) {
                console.error("Failed to execute sequential backend clear:", err);
            }
        }
    }, [isAuthenticated, token, currentBoardId, tasks]);

    // ── Drag handlers ─────────────────────────────────────────────────────────

    const handleDragStart = useCallback((event: DragStartEvent) => {
        const task = tasks.find((t) => t.id === event.active.id);
        if (task) setActiveTask({ ...task });
        setLastMoveData(null);
    }, [tasks]);

    const handleDragOver = useCallback((event: DragOverEvent) => {
        const { active, over } = event;
        if (!over) { setOverColumnId(null); return; }

        const activeId  = active.id as number;
        const overData  = over.data.current;
        const targetCol =
            overData?.type === "column" ? (over.id as string) :
            overData?.type === "task"   ? overData.task.status :
            null;

        if (!targetCol) return;
        setOverColumnId(targetCol);

        setTasks((prev) => {
            const dragged = prev.find((t) => t.id === activeId);
            if (!dragged) return prev;

            const colTasks = prev
                .filter((t) => t.status === targetCol && t.id !== activeId)
                .sort((a, b) => a.order - b.order);

            const insertIndex = overData?.type === "task"
                ? colTasks.findIndex((t) => t.id === over.id)
                : colTasks.length;

            const updated = [...colTasks];
            updated.splice(insertIndex === -1 ? updated.length : insertIndex, 0, {
                ...dragged,
                status: targetCol,
            });

            const reordered = updated.map((t, i) => ({ ...t, order: (i + 1) * 1000 }));
            
            const finalMovedIdx = reordered.findIndex((t) => t.id === activeId);
            const prevTask = reordered[finalMovedIdx - 1];
            const nextTask = reordered[finalMovedIdx + 1];

            setLastMoveData({
                status: targetCol,
                prevOrder: prevTask ? prevTask.order : null,
                nextOrder: nextTask ? nextTask.order : null,
            });

            return [
                ...prev.filter((t) => t.status !== targetCol && t.id !== activeId),
                ...reordered,
            ];
        });
    }, []);

    const handleDragEnd = useCallback((event: DragEndEvent) => {
        setActiveTask(null);
        setOverColumnId(null);

        const { active, over } = event;
        if (!over) return;

        const activeId = active.id as number;

        if (over.id === "trash") {
            setTasks((prev) => prev.filter((t) => t.id !== activeId));
            if (isAuthenticated && token && currentBoardId !== null) {
                fetch(`${API_BASE}/issues/${activeId}`, {
                    method: "DELETE",
                    headers: authHeaders(token),
                }).catch(console.error);
            }
            return;
        }

        if (isAuthenticated && token && currentBoardId !== null && lastMoveData) {
            const backendStatusId = STATUS_MAP[lastMoveData.status] ?? 1;
            
            fetch(`${API_BASE}/issues/${activeId}/status`, {
                method: "PATCH",
                headers: authHeaders(token),
                body: JSON.stringify({
                    newStatus: backendStatusId,
                    prevOrder: lastMoveData.prevOrder,
                    nextOrder: lastMoveData.nextOrder,
                }),
            }).catch(console.error);
        }

        setLastMoveData(null);
    }, [isAuthenticated, token, currentBoardId, lastMoveData]);

    const handleDragCancel = useCallback(() => {
        setActiveTask(null);
        setOverColumnId(null);
    }, []);

    // ── Derived state ─────────────────────────────────────────────────────────

    const columnTasksMap = useMemo(() => {
        const map: Record<string, IssueResponse[]> = {};
        for (const col of columns) {
            map[col.id] = tasks
                .filter((t) => t.status === col.id)
                .sort((a, b) => a.order - b.order);
        }
        return map;
    }, [columns, tasks]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 3 } })
    );

    if (isLoading) {
        if (loadStyle === "spinner") {
            return (
                <div className="flex-1 flex flex-col items-center justify-center w-full min-h-[400px]">
                    <div className="flex flex-col items-center gap-3 p-6 rounded-xl bg-background border border-border/40 shadow-md">
                        <Loader2 className="w-8 h-8 text-primary animate-spin ease-in-out duration-1000" />
                    </div>
                </div>
            );
        }

        return (
            <div className="flex-1 flex flex-col items-center p-6 pt-10 w-full overflow-x-auto min-h-0 animate-pulse">
                <div className="flex gap-5">
                    {columns.map((col) => (
                        <div key={col.id} className="flex flex-col items-center gap-2 shrink-0">
                            <div className="w-16 h-6 bg-muted/40 rounded-md self-end mb-1" />
                            <div className="w-[350px] h-[600px] bg-muted/10 border border-border/20 rounded-xl p-4 flex flex-col gap-3">
                                <div className="flex justify-between items-center pb-2 border-b border-border/20 mb-2">
                                    <div className="w-24 h-5 bg-muted/30 rounded" />
                                    <div className="w-6 h-5 bg-muted/30 rounded-full" />
                                </div>
                                <div className="w-full h-24 bg-muted/20 border border-border/10 rounded-xl" />
                                <div className="w-full h-20 bg-muted/20 border border-border/10 rounded-xl" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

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
                        <div key={col.id} className="flex flex-col items-center gap-2">
                            <button
                                onClick={() => handleClearColumn(col.id)}
                                className="px-3 py-1 text-xs bg-red-950/40 text-red-400 hover:bg-red-900/60 border border-red-900/40 rounded-md transition-colors cursor-pointer self-end"
                            >
                                Clear All
                            </button>
                            
                            <BoardColumn
                                column={col}
                                tasks={columnTasksMap[col.id]}
                                onUpdateTitle={(id, title) => handleUpdateTask(id, { title })}
                                onUpdateDescription={(id, description) => handleUpdateTask(id, { description })}
                                onCreateTask={handleCreateTask}
                                isHighlighted={activeTask !== null && overColumnId === col.id}
                                isDimmed={activeTask !== null && activeTask.status === col.id && overColumnId !== col.id}
                            />
                        </div>
                    ))}
                </div>

                <TrashZone isDraggingActive={activeTask !== null} />

                <DragOverlay dropAnimation={{ duration: 200, easing: "cubic-bezier(0.18, 0.67, 0.6, 1.22)" }}>
                    {activeTask && (
                        <TaskCard
                            task={activeTask}
                            onUpdateTitle={(id, title) => handleUpdateTask(id, { title })}
                            onUpdateDescription={(id, description) => handleUpdateTask(id, { description })}
                            isDragOverlay
                        />
                    )}
                </DragOverlay>
            </DndContext>
        </div>
    );
}