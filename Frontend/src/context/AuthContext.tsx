import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";

export interface BoardConfig {
    id: number;
    title: string;
}

interface UserInfo {
    id: number;
    email: string;
    username: string;
}

interface AuthContextType {
    token: string | null;
    user: UserInfo | null;
    isAuthenticated: boolean;
    boardsList: BoardConfig[];
    currentBoardId: number | null;
    setCurrentBoardId: (id: number | null) => void;
    fetchBoards: () => Promise<void>;
    createNewBoard: (title: string) => Promise<void>;
    login: (token: string, user: UserInfo) => void;
    logout: () => void;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE = "http://localhost:5055/api";

export function AuthProvider({ children }: { children: ReactNode }) {
    const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));
    const [user, setUser] = useState<UserInfo | null>(() => {
        const savedUser = localStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [boardsList, setBoardsList] = useState<BoardConfig[]>([]);
    const [currentBoardId, setCurrentBoardId] = useState<number | null>(null);

    const isAuthenticated = !!token;

    // FIXED: Removed the aggressive fallback that forced cloud board selection over null
    const fetchBoards = useCallback(async () => {
        if (!token) return;
        try {
            const res = await fetch(`${API_BASE}/boards`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const boards: BoardConfig[] = await res.json();
                setBoardsList(boards);
            }
        } catch (err) {
            console.error("Failed to fetch boards list:", err);
        }
    }, [token]);

    // Effect 1: Handles initial load or clean up when auth state changes entirely
    useEffect(() => {
        if (isAuthenticated) {
            const loadInitialData = async () => {
                try {
                    const res = await fetch(`${API_BASE}/boards`, {
                        headers: { "Authorization": `Bearer ${token}` }
                    });
                    if (res.ok) {
                        const boards: BoardConfig[] = await res.json();
                        setBoardsList(boards);
                        
                        // Set initial cloud board ONLY if nothing is currently selected
                        if (boards.length > 0 && currentBoardId === null) {
                            setCurrentBoardId(boards[0].id);
                        }
                    }
                } catch (err) {
                    console.error("Failed to load initial boards:", err);
                }
            };
            loadInitialData();
        } else {
            setBoardsList([]);
            setCurrentBoardId(null);
        }
    }, [isAuthenticated]); // Only triggers when isAuthenticated state changes

    const login = async (newToken: string, newUser: UserInfo) => {
        localStorage.setItem("token", newToken);
        localStorage.setItem("user", JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);

        // Instantly fetch and auto-select the first cloud board upon explicit login action
        try {
            const res = await fetch(`${API_BASE}/boards`, {
                headers: { "Authorization": `Bearer ${newToken}` }
            });
            if (res.ok) {
                const boards: BoardConfig[] = await res.json();
                setBoardsList(boards);
                if (boards.length > 0) {
                    setCurrentBoardId(boards[0].id);
                }
            }
        } catch (err) {
            console.error("Failed to fetch boards during login:", err);
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setToken(null);
        setUser(null);
        setBoardsList([]);
        setCurrentBoardId(null);
    };

    const createNewBoard = useCallback(async (title: string) => {
        if (!token) return;
        try {
            const res = await fetch(`${API_BASE}/boards`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ title })
            });

            if (res.ok) {
                const newBoard: BoardConfig = await res.json();
                
                setBoardsList((prev) => [...prev, newBoard]);
                
                setCurrentBoardId(newBoard.id);
            } else {
                console.error("Server failed to create a new board, status:", res.status);
            }
        } catch (err) {
            console.error("Network error during board creation:", err);
        }
    }, [token]);

    return (
        <AuthContext.Provider value={{ 
            token, 
            user, 
            isAuthenticated, 
            boardsList, 
            currentBoardId, 
            setCurrentBoardId,
            fetchBoards,
            createNewBoard,
            login, 
            logout 
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used inside AuthProvider");
    return context;
}