import type { Theme } from '@/theme';

interface Props {
    theme: Theme;
    onChange: (theme: Theme) => void;
}

const options: { value: Theme; label: string }[] = [
    { value: 'light', label: 'Claro' },
    { value: 'dark', label: 'Oscuro' },
];

export default function ThemeToggle({ theme, onChange }: Props) {
    return (
        <div
            role="radiogroup"
            aria-label="Tema"
            className="flex rounded-lg bg-stone-200/70 p-0.5 text-sm dark:bg-stone-800"
        >
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={theme === option.value}
                    onClick={() => onChange(option.value)}
                    className={`rounded-md px-2.5 py-1 transition ${
                        theme === option.value
                            ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-600 dark:text-white'
                            : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white'
                    }`}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}
