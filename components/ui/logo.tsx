import { cn } from "@/lib/utils";

interface LogoProps {
    className?: string;
    size?: "sm" | "md" | "lg" | "xl";
}

export function Logo({ className, size = "md" }: LogoProps) {
    const sizeClasses = {
        sm: "text-lg",
        md: "text-xl",
        lg: "text-3xl",
        xl: "text-5xl"
    };

    return (
        <div className={cn("font-black tracking-tighter text-white select-none leading-none whitespace-nowrap", sizeClasses[size], className)}>
            <span>moo</span>
            <span
                className="inline-block bg-white transform -rotate-45 mx-[0.08em] align-middle"
                style={{
                    width: '0.2em',
                    height: '0.2em',
                    borderRadius: '20%'
                }}
            />
            <span>doo</span>
        </div>
    );
}
