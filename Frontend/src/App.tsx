import { Board } from "./components/board";
import { ThemeToggle } from "./components/ThemeToggle";
import { useAuth } from "./context/AuthContext"; 
import { useState } from "react";
import { AuthModal } from "./components/AuthModal";

function App() {
    const { isAuthenticated, user, logout } = useAuth();

    const [authOpen, setAuthOpen] = useState(false);

    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Header */}
            <header className="shrink-0 border-b border-border/40 bg-background/80 backdrop-blur-sm">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <h1 className="text-xl text-foreground tracking-tight">
                        Task Tracker by <a href="https://github.com/hhhasten">hhhasten</a>
                    </h1>

                    <div className="flex items-center gap-4">
                        <ThemeToggle />
                        {isAuthenticated ? (
                            <div className="flex items-center gap-3 text-sm text-foreground">
                                <span>Hello, <b>{user?.username}</b>!</span>
                                <button
                                    onClick={logout}
                                    className="px-3 py-1.5 bg-destructive text-destructive-foreground rounded-md text-xs font-medium hover:bg-destructive/90 transition-colors"
                                >
                                    Log Out
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => setAuthOpen(true)}
                                className="px-3 py-1.5 bg-primary text-primary-foreground rounded-md text-xs font-medium hover:bg-primary/90 transition-colors"
                            >
                                Sign in
                            </button>
                        )}

                    </div>
                </div>
            </header>

            {/* Board */}
            <Board />
            
            <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
        </div>
    );
}

export default App;