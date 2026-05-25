import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

interface UserInfo {
    id: number;
    email: string;
    username: string;
}

interface AuthContextType {
    token: string | null;
    user: UserInfo | null;
    isAuthenticated: boolean;
    login: (token: string, user: UserInfo) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));
    const [user, setUser] = useState<UserInfo | null>(() => {
        const savedUser = localStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const login = async (newToken: string, newUser: UserInfo) => {
        localStorage.setItem("token", newToken);
        localStorage.setItem("user", JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);

        const localTasksJson = localStorage.getItem("kanban_local_tasks");
        
        if (localTasksJson) {
            try {
                const localTasks = JSON.parse(localTasksJson);

                if (Array.isArray(localTasks) && localTasks.length > 0) {
                    console.log("Sync with local storage...");

                    const boardResponse = await fetch("http://localhost:5055/api/boards", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${newToken}`
                        },
                        body: JSON.stringify({ title: "Demo autosave" })
                    });

                    if (boardResponse.ok) {
                        const createdBoard = await boardResponse.json();
                        const newBoardId = createdBoard.id;

                        console.log(`Created board with ID: ${newBoardId}. Synchronizing issues...`);

                        for (const task of localTasks) {
                            await fetch("/api/issues", {
                                method: "POST",
                                headers: {
                                    "Content-Type": "application/json",
                                    "Authorization": `Bearer ${newToken}`
                                },
                                body: JSON.stringify({
                                    title: task.title,
                                    description: task.description,
                                    boardId: newBoardId
                                })
                            });
                        }

                        console.log("All tasks moved to cloud successfully");
                    }
                }
            } catch (error) {
                console.error("Failed to sync data", error);
            } finally {
                localStorage.removeItem("kanban_local_tasks");
            }
        }
    };

    const isAuthenticated = !!token;

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ token, user, isAuthenticated, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used inside AuthProvider");
    return context;
}