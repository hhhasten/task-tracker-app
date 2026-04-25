import { useState } from "react";
import type { Column, IssueResponse } from "./types";
import { defaultTasks } from "./mockData";
import { GripHorizontal, Pencil } from "lucide-react";

const defaultCols: Column[] = [
    { id: "todo", title: "To do" },
    { id: "in-progress", title: "In progress" },
    { id: "done", title: "Done" },
];

function App() {

    const [columns, setColumns] = useState<Column[]>(defaultCols);
    const [tasks, setTasks] = useState<IssueResponse[]>(defaultTasks);

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">

            <div className="flex gap-4 w-full max-w-7xl overflow-x-auto">
                {columns.map((col) => (
                    <div
                        key={col.id}
                        className="bg-muted text-foreground w-87.5 max-h-[75vh] rounded-xl shadow-sm p-4 flex flex-col"
                    >
                        <h2 className="font-bold text-lg mb-4 text-foreground shrink-0">{col.title}</h2>

                        <div className="flex flex-col gap-2 grow overflow-y-auto overflow-x-hidden pb-2 -mr-2 pr-2">
                            {
                                tasks
                                    .filter((task) => task.status === col.id)
                                    .sort((a, b) => a.order - b.order)
                                    .map((task) => (
                                        <div
                                            key={task.id}
                                            className="bg-card p-3 rounded-md flex flex-col gap-2"
                                        >

                                            <div className="drag-handle flex justify-center text-muted-foreground/40 hover:text-muted-foreground cursor-grab active:cursor-grabbing transition-colors">
                                                <GripHorizontal size={20} />
                                            </div>

                                            <div className="flex items-center gap-1.5 group/title w-max max-w-full">
                                                <span className="font-medium text-foreground truncate">{task.title}</span>
                                                <button className="opacity-0 group-hover/title:opacity-50 hover:opacity-100 hover:text-primary! transition-opacity text-muted-foreground shrink-0 cursor-pointer">
                                                    <Pencil size={14} />
                                                </button>
                                            </div>

                                            <div className="flex items-center gap-1.5 group/desc w-max max-w-full mt-1">
                                                <span className="text-sm text-muted-foreground wrap-anywhere">{task.description}</span>
                                                <button className="opacity-0 group-hover/desc:opacity-50 hover:opacity-100 hover:text-primary! transition-opacity text-muted-foreground shrink-0 cursor-pointer">
                                                    <Pencil size={14} />
                                                </button>
                                            </div>

                                        </div>
                                    ))
                            }
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default App