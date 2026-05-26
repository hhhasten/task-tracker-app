import { useState, useRef, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { Database, Monitor, ChevronDown, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../ui/dialog";
import { Input } from "../ui/input";
import { Button } from "../ui/button";

export function BoardSelector() {
    const { isAuthenticated, boardsList, currentBoardId, setCurrentBoardId, createNewBoard, isLoading } = useAuth();
    
    const [isOpen, setIsOpen] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [newBoardTitle, setNewBoardTitle] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const activeBoard = boardsList.find((b) => b.id === currentBoardId);
    
    const activeTitle = isLoading 
        ? "Loading boards..." 
        : (currentBoardId === null ? "Local Demo Board" : (activeBoard?.title || `Cloud Board #${currentBoardId}`));

    const handleSelect = (id: number | null) => {
        setCurrentBoardId(id);
        setIsOpen(false);
    };

    const handleCreateBoardSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newBoardTitle.trim() || isSubmitting) return;

        setIsSubmitting(true);
        try {
            await createNewBoard(newBoardTitle.trim());
            setNewBoardTitle("");
            setIsDialogOpen(false);
        } catch (err) {
            console.error("Failed to create board via dialog:", err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div ref={containerRef} className="relative w-full z-50">
            
            {/* Trigger Button */}
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className={`bg-background text-foreground text-xs md:text-sm rounded-md px-3 py-2 outline-none border flex items-center justify-between gap-2 cursor-pointer w-full font-medium shadow-sm transition-all select-none ${
                    isOpen ? "border-primary ring-1 ring-primary/20" : "border-border/60 hover:border-border"
                }`}
            >
                <div className="flex items-center gap-2 truncate min-w-0">
                    {currentBoardId === null ? (
                        <Monitor className="w-4 h-4 text-muted-foreground shrink-0" />
                    ) : (
                        <Database className="w-4 h-4 text-primary shrink-0" />
                    )}
                    <span className="truncate">{activeTitle}</span>
                </div>
                <ChevronDown 
                    className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200 ease-in-out ${
                        isOpen ? "transform rotate-180 text-foreground" : ""
                    }`} 
                />
            </button>

            {/* Custom Dropdown List */}
            {isOpen && (
                <div className="absolute left-0 mt-1.5 w-full bg-popover text-popover-foreground border border-border/80 rounded-lg shadow-lg shadow-black/10 overflow-hidden p-1 flex flex-col gap-0.5 bg-background animate-in fade-in slide-in-from-top-1 duration-150">
                    
                    {/* Local Option */}
                    <button
                        type="button"
                        onClick={() => handleSelect(null)}
                        className={`flex items-center gap-2 w-full text-left px-2.5 py-2 text-xs md:text-sm rounded-md transition-colors cursor-pointer select-none ${
                            currentBoardId === null 
                                ? "bg-accent text-accent-foreground font-semibold" 
                                : "hover:bg-muted/60"
                        }`}
                    >
                        <Monitor className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        <span className="truncate">Local Board</span>
                    </button>

                    {/* Separator */}
                    {isAuthenticated && boardsList.length > 0 && (
                        <div className="h-[1px] bg-border/40 my-0.5" />
                    )}

                    {/* Cloud Options */}
                    {isAuthenticated && boardsList.map((board) => (
                        <button
                            key={board.id}
                            type="button"
                            onClick={() => handleSelect(board.id)}
                            className={`flex items-center gap-2 w-full text-left px-2.5 py-2 text-xs md:text-sm rounded-md transition-colors cursor-pointer select-none ${
                                currentBoardId === board.id 
                                    ? "bg-accent text-accent-foreground font-semibold" 
                                    : "hover:bg-muted/60"
                            }`}
                        >
                            <Database className={`w-3.5 h-3.5 shrink-0 ${currentBoardId === board.id ? "text-primary" : "text-muted-foreground/60"}`} />
                            <span className="truncate">{board.title || `Cloud Board #${board.id}`}</span>
                        </button>
                    ))}

                    {/* Action button to open Shadcn Dialog */}
                    {isAuthenticated && (
                        <>
                            <div className="h-[1px] bg-border/40 my-0.5" />
                            <button
                                type="button"
                                onClick={() => {
                                    setIsDialogOpen(true);
                                    setIsOpen(false); // Close dropdown
                                }}
                                className="flex items-center gap-2 w-full text-left px-2.5 py-2 text-xs md:text-sm rounded-md transition-colors cursor-pointer text-primary hover:bg-primary/10 font-medium select-none"
                            >
                                <Plus className="w-3.5 h-3.5 shrink-0 text-primary" />
                                <span className="truncate">Create New Board</span>
                            </button>
                        </>
                    )}
                </div>
            )}

            {/* Shadcn UI Dialog Presentation Layer */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-[420px]">
                    <form onSubmit={handleCreateBoardSubmit}>
                        <DialogHeader>
                            <DialogTitle>Create New Board</DialogTitle>
                        </DialogHeader>
                        
                        <div className="py-4">
                            <Input
                                id="boardTitle"
                                placeholder="Enter board name here"
                                value={newBoardTitle}
                                onChange={(e) => setNewBoardTitle(e.target.value)}
                                disabled={isSubmitting}
                                autoFocus
                                className="w-full"
                            />
                        </div>
                        
                        <DialogFooter>
                            <Button 
                                type="button" 
                                variant="outline" 
                                onClick={() => setIsDialogOpen(false)}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button 
                                type="submit"
                                disabled={!newBoardTitle.trim() || isSubmitting}
                            >
                                {isSubmitting ? "Creating..." : "Create"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}