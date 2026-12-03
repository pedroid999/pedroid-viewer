import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

// Must match the inline script in resources/views/app.html, which applies the theme before first paint...
const storageKey = 'pedroid:theme';

export function useTheme(): [Theme, (theme: Theme) => void] {
    const [theme, setThemeState] = useState<Theme>('light');

    useEffect(() => {
        setThemeState(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    }, []);

    const setTheme = useCallback((next: Theme) => {
        document.documentElement.classList.toggle('dark', next === 'dark');
        localStorage.setItem(storageKey, next);
        setThemeState(next);
    }, []);

    return [theme, setTheme];
}
