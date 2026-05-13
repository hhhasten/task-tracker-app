import { useState, useRef, useEffect, useCallback } from "react";
import { Pencil, Check, X } from "lucide-react";

interface EditableTextProps {
    value: string;
    onSave: (newValue: string) => void;
    variant: "title" | "description";
}

export function EditableText({ value, onSave, variant }: EditableTextProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(value);
    const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [isEditing]);

    // Sync external value changes
    useEffect(() => {
        if (!isEditing) {
            setEditValue(value);
        }
    }, [value, isEditing]);

    const handleSave = useCallback(() => {
        const trimmed = editValue.trim();
        if (trimmed && trimmed !== value) {
            onSave(trimmed);
        } else {
            setEditValue(value);
        }
        setIsEditing(false);
    }, [editValue, value, onSave]);

    const handleCancel = useCallback(() => {
        setEditValue(value);
        setIsEditing(false);
    }, [value]);

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent) => {
            if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSave();
            } else if (e.key === "Escape") {
                e.preventDefault();
                handleCancel();
            }
        },
        [handleSave, handleCancel]
    );

    const startEditing = useCallback(() => {
        setEditValue(value);
        setIsEditing(true);
    }, [value]);

    if (isEditing) {
        const isTitle = variant === "title";

        return (
            <div className="flex items-center gap-1.5 w-full">
                {isTitle ? (
                    <input
                        ref={inputRef as React.RefObject<HTMLInputElement>}
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        onBlur={handleSave}
                        className="font-medium text-foreground bg-background/50 border border-border rounded-md px-2 py-1 w-full outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all"
                    />
                ) : (
                    <textarea
                        ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        onBlur={handleSave}
                        rows={3}
                        className="text-sm text-foreground bg-background/50 border border-border rounded-md px-2 py-1 w-full outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all resize-none"
                    />
                )}
                <div className="flex flex-col gap-0.5 shrink-0">
                    <button
                        onMouseDown={(e) => {
                            e.preventDefault();
                            handleSave();
                        }}
                        className="text-green-500 hover:text-green-400 transition-colors cursor-pointer p-0.5"
                    >
                        <Check size={14} />
                    </button>
                    <button
                        onMouseDown={(e) => {
                            e.preventDefault();
                            handleCancel();
                        }}
                        className="text-red-400 hover:text-red-300 transition-colors cursor-pointer p-0.5"
                    >
                        <X size={14} />
                    </button>
                </div>
            </div>
        );
    }

    // View mode
    const isTitle = variant === "title";
    const groupClass = isTitle ? "group/title" : "group/desc";

    return (
        <div className={`flex items-start gap-1.5 ${groupClass} max-w-full ${isTitle ? "" : "mt-1"}`}>
            <span
                className={
                    isTitle
                        ? "font-medium text-foreground break-words min-w-0"
                        : "text-sm text-muted-foreground break-words min-w-0"
                }
            >
                {value}
            </span>
            <button
                onClick={startEditing}
                className={`opacity-0 ${
                    isTitle ? "group-hover/title:opacity-50" : "group-hover/desc:opacity-50"
                } hover:!opacity-100 hover:!text-primary transition-opacity text-muted-foreground shrink-0 cursor-pointer mt-0.5`}
            >
                <Pencil size={14} />
            </button>
        </div>
    );
}
