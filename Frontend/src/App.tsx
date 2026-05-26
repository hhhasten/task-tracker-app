import { Board } from "./components/board/Board";
import { ThemeToggle } from "./components/ThemeToggle";
import { useAuth } from "./context/AuthContext"; 
import { useState } from "react";
import { AuthModal } from "./components/AuthModal";
import { BoardSelector } from "./components/board/BoardSelector";

function App() {
    const { isAuthenticated, user, logout } = useAuth();
    const [authOpen, setAuthOpen] = useState(false);

    return (
        <div className="min-h-screen bg-background flex flex-col w-full overflow-x-hidden">
            {/* Header with fixed relative container */}
            <header className="shrink-0 border-b border-border/40 bg-background/80 backdrop-blur-sm relative z-50 w-full">
                {/* Using 'relative' here allows the selector to anchor to the center of the entire header width,
                  ignoring the layout weights of left and right items.
                */}
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between relative h-16 md:h-20">
                    
                    {/* LEFT BLOCK: Aligned strictly to the left edge */}
                    <h1 className="text-sm md:text-lg text-foreground tracking-tight whitespace-nowrap z-10">
                        Task Tracker by <a href="https://github.com/hhhasten" className="hover:underline text-primary font-medium">hhhasten</a>
                    </h1>

                    {/* CENTER BLOCK: Centered globally using absolute positioning 
                      It is perfectly dead-center of the viewport, regardless of left/right content sizes.
                    */}
                    <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[260px]">
                        <BoardSelector />
                    </div>

                    {/* RIGHT BLOCK: Aligned strictly to the right edge */}
                    <div className="flex items-center gap-4 shrink-0 z-10">
                        <ThemeToggle />
                        
                        {isAuthenticated ? (
                            <div className="flex items-center gap-3 text-xs md:text-sm text-foreground">
                                <span className="hidden md:inline">
                                    Hello, <span className="font-semibold text-primary">{user?.username}</span>!
                                </span>
                                <button
                                    onClick={logout}
                                    className="px-3 py-1.5 bg-destructive text-destructive-foreground rounded-md text-xs font-medium hover:bg-destructive/90 transition-colors whitespace-nowrap cursor-pointer"
                                >
                                    Log Out
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => setAuthOpen(true)}
                                className="px-3 py-1.5 bg-primary text-primary-foreground rounded-md text-xs font-medium hover:bg-primary/90 transition-colors whitespace-nowrap cursor-pointer"
                            >
                                Sign in
                            </button>
                        )}
                    </div>

                </div>
            </header>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col w-full min-h-0">
                <Board />
            </main>
            
            <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
        </div>
    );
}

export default App;