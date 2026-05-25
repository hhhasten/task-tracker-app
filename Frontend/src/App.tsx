import { Board } from "./components/board";
import { ThemeToggle } from "./components/ThemeToggle";

function App() {
    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Header */}
            <header className="shrink-0 border-b border-border/40 bg-background/80 backdrop-blur-sm">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <h1 className="text-xl text-foreground tracking-tight">
                        Task Tracker by <a href="https://github.com/hhhasten">hhhasten</a>
                    </h1>
                    <ThemeToggle />
                </div>
            </header>

            {/* Board */}
            <Board />
        </div>
    );
}

export default App;