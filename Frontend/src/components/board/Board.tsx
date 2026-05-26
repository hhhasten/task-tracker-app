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

// ─── Constants ───────────────────────────────────────────────────────────────

const API_BASE = "http://localhost:5055/api";
const LOCAL_STORAGE_KEY = "kanban_local_tasks";

const DEFAULT_COLUMNS: Column[] = [
    { id: "ToDo",       title: "To Do"       },
    { id: "InProgress", title: "In Progress" },
    { id: "Done",       title: "Done"        },
];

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
    const { isAuthenticated, token } = useAuth();

    const [columns] = useState<Column[]>(DEFAULT_COLUMNS);
    
    // null means "Local Demo Board". Number means "Cloud Board from DB".
    const [currentBoardId, setCurrentBoardId] = useState<number | null>(null);
    
    const [activeTask, setActiveTask] = useState<IssueResponse | null>(null);
    const [overColumnId, setOverColumnId] = useState<string | null>(null);
    const [tasks, setTasks] = useState<IssueResponse[]>(() => loadLocalTasks());

    // ── Side effects ──────────────────────────────────────────────────────────

    // Effect 1: Persist local tasks only if the local board is currently active
    useEffect(() => {
        if (currentBoardId === null) {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(tasks));
        }
    }, [tasks, currentBoardId]);

    // Effect 2: Synchronize data on auth change or board switch
    useEffect(() => {
        let isMounted = true;

        // Force fallback to local storage if unauthenticated
        if (!isAuthenticated || !token) {
            setCurrentBoardId(null);
            setTasks(loadLocalTasks());
            return;
        }

        // Handle authenticated local board mode
        if (currentBoardId === null) {
            setTasks(loadLocalTasks());
            return;
        }

        // Fetch cloud data for the selected board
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

    // Temporary effect to auto-select the FIRST cloud board upon login
    useEffect(() => {
        if (isAuthenticated && token) {
            const fetchInitialBoard = async () => {
                try {
                    const boardsRes = await fetch(`${API_BASE}/boards`, {
                        headers: authHeaders(token),
                    });
                    if (boardsRes.ok) {
                        const boards: { id: number }[] = await boardsRes.json();
                        if (boards && boards.length > 0) {
                            setCurrentBoardId(boards[0].id);
                        } else {
                            setCurrentBoardId(null);
                        }
                    }
                } catch (err) {
                    console.error("Failed to fetch boards list:", err);
                }
            };
            fetchInitialBoard();
        } else {
            setCurrentBoardId(null);
        }
    }, [isAuthenticated, token]);

    // ── Task handlers ─────────────────────────────────────────────────────────

    const handleCreateTask = useCallback(async (columnId: string) => {
        const payload = { title: "New task", description: "Describe your task" };
        const tempId = Date.now(); // Temporary ID for instant UI rendering

        // 1. Instantly update UI (Optimistic Update)
        setTasks((prev) => {
            const colTasks = prev.filter((t) => t.status === columnId);
            const maxOrder = colTasks.length ? Math.max(...colTasks.map((t) => t.order)) : 0;
            
            return [
                ...prev, 
                { 
                    id: tempId, 
                    ...payload, 
                    status: columnId, 
                    order: maxOrder + 1000 
                }
            ];
        });

        // 2. Background cloud synchronization
        if (isAuthenticated && token && currentBoardId) {
            try {
                const res = await fetch(`${API_BASE}/issues`, {
                    method: "POST",
                    headers: authHeaders(token),
                    body: JSON.stringify({ ...payload, status: columnId, boardId: currentBoardId }),
                });

                if (res.ok) {
                    const created: IssueResponse = await res.json();
                    setTasks((prev) => 
                        prev.map((task) => (task.id === tempId ? created : task))
                    );
                } else {
                    console.error("Server error during task creation, status:", res.status);
                    setTasks((prev) => prev.filter((task) => task.id !== tempId));
                }
            } catch (err) {
                console.error("Network error during task creation:", err);
                setTasks((prev) => prev.filter((task) => task.id !== tempId));
            }
        }
    }, [isAuthenticated, token, currentBoardId]);

    const handleClearColumn = useCallback(async (columnId: string) => {
        // Find all tasks belonging to this column to handle backend sync
        const tasksToClear = tasks.filter((t) => t.status === columnId);
        if (tasksToClear.length === 0) return;

        // 1. Optimistic UI update - wipe out tasks instantly from this column
        setTasks((prev) => prev.filter((t) => t.status !== columnId));

        // 2. Background sync with backend if working in cloud mode
        if (isAuthenticated && token && currentBoardId !== null) {
            try {
                // Wipe them sequentially in the background via standard DELETE endpoint
                await Promise.all(
                    tasksToClear.map((task) =>
                        fetch(`${API_BASE}/issues/${task.id}`, {
                            method: "DELETE",
                            headers: authHeaders(token),
                        })
                    )
                );
            } catch (err) {
                console.error(`Failed to clear backend tasks for column: ${columnId}`, err);
            }
        }
    }, [tasks, isAuthenticated, token, currentBoardId]);

    // ── Drag handlers ─────────────────────────────────────────────────────────

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 3 } })
    );

    const handleDragStart = useCallback((event: DragStartEvent) => {
        const task = tasks.find((t) => t.id === event.active.id);
        if (task) setActiveTask({ ...task });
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
            if (!dragged || dragged.status === targetCol) return prev;

            const colTasks = prev
                .filter((t) => t.status === targetCol)
                .sort((a, b) => a.order - b.order);

            const insertIndex = overData?.type === "task"
                ? colTasks.findIndex((t) => t.id === over.id)
                : colTasks.length;

            const updated = [...colTasks];
            updated.splice(insertIndex === -1 ? updated.length : insertIndex, 0, {
                ...dragged,
                status: targetCol,
            });

            return [
                ...prev.filter((t) => t.status !== targetCol && t.id !== activeId),
                ...updated.map((t, i) => ({ ...t, order: (i + 1) * 1000 })),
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

        if (active.id === over.id) return;

        const overData = over.data.current;
        if (overData?.type !== "task") return;

        const overId = overData.task.id as number;

        setTasks((prev) => {
            const dragged = prev.find((t) => t.id === activeId);
            const target  = prev.find((t) => t.id === overId);
            if (!dragged || !target || dragged.status !== target.status) return prev;

            const colTasks = prev
                .filter((t) => t.status === dragged.status)
                .sort((a, b) => a.order - b.order);

            const oldIdx = colTasks.findIndex((t) => t.id === activeId);
            const newIdx = colTasks.findIndex((t) => t.id === overId);
            if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return prev;

            const reordered = arrayMove(colTasks, oldIdx, newIdx)
                .map((t, i) => ({ ...t, order: (i + 1) * 1000 }));

            const updatedTasks = [
                ...prev.filter((t) => t.status !== dragged.status),
                ...reordered,
            ];

            if (isAuthenticated && token && currentBoardId !== null) {
                const moved = updatedTasks.find((t) => t.id === activeId);
                if (moved) {
                    fetch(`${API_BASE}/issues/${activeId}/status`, {
                        method: "PATCH",
                        headers: authHeaders(token),
                        body: JSON.stringify({ status: moved.status, order: moved.order }),
                    }).catch(console.error);
                }
            }

            return updatedTasks;
        });
    }, [isAuthenticated, token, currentBoardId]);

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

    // ── Render ────────────────────────────────────────────────────────────────

    return (
        <div className="flex-1 flex flex-col items-center p-6 pt-10 w-full overflow-x-auto">
            <div className="mb-4 text-sm text-gray-500">
                Current Mode: {currentBoardId === null ? "Local Demo Board" : `Cloud Board #${currentBoardId}`}
            </div>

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
                            {/* Temporary button to clear column tasks */}
                            <button
                                onClick={() => handleClearColumn(col.id)}
                                className="px-3 py-1 text-xs bg-red-950/40 text-red-400 hover:bg-red-900/60 border border-red-900/40 rounded-md transition-colors cursor-pointer self-end"
                            >
                                Clear All
                            </button>
                            
                            <BoardColumn
                                column={col}
                                tasks={columnTasksMap[col.id]}
                                onUpdateTitle={() => {}} 
                                onUpdateDescription={() => {}}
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
                            onUpdateTitle={() => {}}
                            onUpdateDescription={() => {}}
                            isDragOverlay
                        />
                    )}
                </DragOverlay>
            </DndContext>
        </div>
    );
}