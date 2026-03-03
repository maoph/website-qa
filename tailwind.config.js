/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "#0a0a0c",
                foreground: "#f8f8f8",
                card: "#18181b",
                "card-foreground": "#f8f8f8",
                popover: "#18181b",
                "popover-foreground": "#f8f8f8",
                primary: "#3b82f6",
                "primary-foreground": "#ffffff",
                secondary: "#27272a",
                "secondary-foreground": "#f8f8f8",
                muted: "#27272a",
                "muted-foreground": "#a1a1aa",
                accent: "#27272a",
                "accent-foreground": "#f8f8f8",
                border: "#27272a",
                input: "#27272a",
                ring: "#3b82f6",
            },
            borderRadius: {
                lg: "0.5rem",
                md: "calc(0.5rem - 2px)",
                sm: "calc(0.5rem - 4px)",
            },
        },
    },
    plugins: [],
}
