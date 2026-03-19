import React from "react"
import { cn } from "@/lib/utils"

type DividerProps = React.ComponentPropsWithoutRef<"div">

const Divider = React.forwardRef<HTMLDivElement, DividerProps>(
    ({ className, children, ...props }, forwardedRef) => (
        <div
            ref={forwardedRef}
            className={cn(
                "mx-auto my-6 flex w-full items-center justify-between gap-3 text-sm",
                "text-[var(--color-text-secondary)]",
                className,
            )}
            {...props}
        >
            {children ? (
                <>
                    <div className="h-px w-full bg-gradient-to-r from-transparent to-[var(--color-border-hover)]" />
                    <div className="whitespace-nowrap text-inherit">{children}</div>
                    <div className="h-px w-full bg-gradient-to-l from-transparent to-[var(--color-border-hover)]" />
                </>
            ) : (
                <div className="h-px w-full bg-gradient-to-l from-transparent via-[var(--color-border-hover)] to-transparent" />
            )}
        </div>
    ),
)
Divider.displayName = "Divider"

export default function FeatureDivider({ className }: { className?: string }) {
    return (
        <Divider className={className}>
            <div className="relative h-4 w-5">
                <div className="absolute top-0 left-0 size-1 rounded-full bg-[var(--color-accent)] animate-pulse" style={{ animationDelay: `${0 * 0.2}s` }} />
                <div className="absolute top-0 left-4 size-1 rounded-full bg-[var(--color-accent)] animate-pulse" style={{ animationDelay: `${0 * 0.2}s` }} />
                <div className="absolute top-1 left-2 size-1 rounded-full bg-[var(--color-accent-light)] animate-pulse" style={{ animationDelay: `${2 * 0.2}s` }} />
                <div className="absolute top-2 left-0 size-1 rounded-full bg-[var(--color-accent)] animate-pulse" style={{ animationDelay: `${3 * 0.2}s` }} />
                <div className="absolute top-2 left-4 size-1 rounded-full bg-[var(--color-accent)] animate-pulse" style={{ animationDelay: `${3 * 0.2}s` }} />
                <div className="absolute top-3 left-2 size-1 rounded-full bg-[var(--color-accent-light)] animate-pulse" style={{ animationDelay: `${5 * 0.2}s` }} />
            </div>
        </Divider>
    )
}
