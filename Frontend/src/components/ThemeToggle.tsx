import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export function ThemeToggle() {
    const [isDark, setIsDark] = useState(() => {
        return document.documentElement.classList.contains("dark");
    });

    useEffect(() => {
        if (isDark) {
            document.documentElement.classList.add("dark");
            localStorage.setItem("theme", "dark");
        } else {
            document.documentElement.classList.remove("dark");
            localStorage.setItem("theme", "light");
        }
    }, [isDark]);

    // On mount, check saved preference
    useEffect(() => {
        const saved = localStorage.getItem("theme");
        if (saved === "light") {
            setIsDark(false);
        } else if (saved === "dark") {
            setIsDark(true);
        }
    }, []);

    return (
        <button
            onClick={() => setIsDark((prev) => !prev)}
            className="relative p-2 rounded-lg bg-muted hover:bg-accent text-muted-foreground hover:text-foreground transition-all duration-200 cursor-pointer group"
            aria-label="Toggle theme"
        >
            <Sun
                size={18}
                className={`absolute inset-0 m-auto transition-all duration-300 ${
                    isDark ? "opacity-0 rotate-90 scale-0" : "opacity-100 rotate-0 scale-100"
                }`}
            />
            <Moon
                size={18}
                className={`transition-all duration-300 ${
                    isDark ? "opacity-100 rotate-0 scale-100" : "opacity-0 -rotate-90 scale-0"
                }`}
            />
        </button>
    );
}
