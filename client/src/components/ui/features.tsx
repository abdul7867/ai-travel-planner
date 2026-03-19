import React from "react"
import { Orbit } from "./orbit"
import { Car, Plane, MapPin, Check, Hotel, Train, Globe, Navigation, Sunrise } from "lucide-react"

export default function Features() {
    return (
        <section
            aria-label="AI Travel Planner Features"
            id="solutions"
            className="relative mx-auto max-w-6xl scroll-my-24 font-body"
        >
            {/* Vertical Lines */}
            <div className="pointer-events-none inset-0 select-none">
                {/* Left */}
                <div
                    className="absolute inset-y-0 -my-20 w-px"
                    style={{
                        maskImage:
                            "linear-gradient(transparent, white 5rem, white calc(100% - 5rem), transparent)",
                    }}
                >
                    <svg className="h-full w-full" preserveAspectRatio="none">
                        <line
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="100%"
                            className="stroke-[var(--color-border-hover)]"
                            strokeWidth="2"
                            strokeDasharray="3 3"
                        />
                    </svg>
                </div>

                {/* Right */}
                <div
                    className="absolute inset-y-0 right-0 -my-20 w-px"
                    style={{
                        maskImage:
                            "linear-gradient(transparent, white 5rem, white calc(100% - 5rem), transparent)",
                    }}
                >
                    <svg className="h-full w-full" preserveAspectRatio="none">
                        <line
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="100%"
                            className="stroke-[var(--color-border-hover)]"
                            strokeWidth="2"
                            strokeDasharray="3 3"
                        />
                    </svg>
                </div>
                {/* Middle */}
                <div
                    className="absolute inset-y-0 left-1/2 -z-10 -my-20 w-px"
                    style={{
                        maskImage:
                            "linear-gradient(transparent, white 5rem, white calc(100% - 5rem), transparent)",
                    }}
                >
                    <svg className="h-full w-full" preserveAspectRatio="none">
                        <line
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="100%"
                            className="stroke-[var(--color-border-hover)]"
                            strokeWidth="2"
                            strokeDasharray="3 3"
                        />
                    </svg>
                </div>
                {/* 25% */}
                <div
                    className="absolute inset-y-0 left-1/4 -z-10 -my-20 hidden w-px sm:block"
                    style={{
                        maskImage:
                            "linear-gradient(transparent, white 5rem, white calc(100% - 5rem), transparent)",
                    }}
                >
                    <svg className="h-full w-full" preserveAspectRatio="none">
                        <line
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="100%"
                            className="stroke-[var(--color-border-hover)]"
                            strokeWidth="2"
                            strokeDasharray="3 3"
                        />
                    </svg>
                </div>
                {/* 75% */}
                <div
                    className="absolute inset-y-0 left-3/4 -z-10 -my-20 hidden w-px sm:block"
                    style={{
                        maskImage:
                            "linear-gradient(transparent, white 5rem, white calc(100% - 5rem), transparent)",
                    }}
                >
                    <svg className="h-full w-full" preserveAspectRatio="none">
                        <line
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="100%"
                            className="stroke-[var(--color-border-hover)]"
                            strokeWidth="2"
                            strokeDasharray="3 3"
                        />
                    </svg>
                </div>
            </div>
            <div className="grid grid-cols-1 gap-12 md:grid-cols-4 md:gap-0">
                {/* Content 1 */}
                <div className="col-span-2 my-auto px-2">
                    <h2 className="relative text-lg font-semibold tracking-tight text-[var(--color-accent-light)]">
                        AI Travel Intelligence
                        <div className="absolute top-1 -left-[8px] h-5 w-[3px] rounded-r-sm bg-[var(--color-accent-light)]" />
                    </h2>
                    <p className="mt-2 text-3xl font-display font-semibold tracking-tighter text-balance text-white md:text-4xl">
                        A network of intelligent algorithms for complete trip planning
                    </p>
                    <p className="mt-4 text-balance text-[var(--color-text-secondary)]">
                        Deploy intelligent monitoring and automated itinerary generation across
                        your destinations, flight networks, and hotel accommodations with our
                        integrated AI platform.
                    </p>
                </div>
                <div className="relative col-span-2 flex items-center justify-center overflow-hidden">
                    <svg className="absolute size-full mask-[linear-gradient(transparent,white_10rem)]">
                        <defs>
                            <pattern
                                id="diagonal-feature-pattern-1"
                                patternUnits="userSpaceOnUse"
                                width="64"
                                height="64"
                            >
                                {Array.from({ length: 17 }, (_, i) => {
                                    const offset = i * 8
                                    return (
                                        <path
                                            key={i}
                                            d={`M${-106 + offset} 110L${22 + offset} -18`}
                                            className="stroke-[var(--color-border-hover)]"
                                            strokeWidth="1"
                                        />
                                    )
                                })}
                            </pattern>
                        </defs>
                        <rect
                            width="100%"
                            height="100%"
                            fill="url(#diagonal-feature-pattern-1)"
                        />
                    </svg>
                    <div className="pointer-events-none h-104 p-10 select-none">
                        <div className="relative flex flex-col items-center justify-center">
                            <Orbit
                                durationSeconds={40}
                                radiusPx={140}
                                keepUpright
                                orbitingObjects={[
                                    <div key="obj1" className="relative flex items-center justify-center">
                                        <Plane className="z-10 size-5 text-white" />
                                        <div className="absolute size-10 rounded-full bg-[var(--color-bg-glass)] ring-1 shadow-lg ring-[var(--color-border-primary)]"></div>
                                        <div className="absolute -top-5 left-4">
                                            <div className="flex gap-1">
                                                <div className="flex items-center justify-center rounded-l-full bg-blue-500 p-1 text-xs ring-1 ring-[var(--color-border-primary)]">
                                                    <Plane className="size-3 shrink-0 text-white" />
                                                </div>
                                                <div className="rounded-r-full bg-[var(--color-bg-glass)] py-0.5 pr-1.5 pl-1 text-[10px] whitespace-nowrap ring-1 ring-[var(--color-border-primary)] text-white backdrop-blur-md">
                                                    Flight Found
                                                </div>
                                            </div>
                                        </div>
                                        <div className="absolute size-10 animate-ping rounded-full ring-1 ring-[var(--color-accent)]" style={{ animationDelay: "1s" }}></div>
                                    </div>,
                                    <div key="obj2" className="relative flex items-center justify-center">
                                        <MapPin className="z-10 size-5 text-white" />
                                        <div className="absolute size-10 rounded-full bg-[var(--color-bg-glass)] ring-1 shadow-lg ring-[var(--color-border-primary)]"></div>
                                        <div className="absolute -top-5 left-4">
                                            <div className="flex gap-1">
                                                <div className="flex items-center justify-center rounded-l-full bg-emerald-500 p-1 text-xs ring-1 ring-[var(--color-border-primary)]">
                                                    <Check className="size-3 shrink-0 text-white" />
                                                </div>
                                                <div className="rounded-r-full bg-[var(--color-bg-glass)] py-0.5 pr-1.5 pl-1 text-[10px] ring-1 ring-[var(--color-border-primary)] text-white backdrop-blur-md">
                                                    Destination
                                                </div>
                                            </div>
                                        </div>
                                        <div className="absolute size-10 animate-ping rounded-full ring-1 ring-[var(--color-accent)]" style={{ animationDelay: "4s" }}></div>
                                    </div>,
                                    <div key="obj3" className="relative flex items-center justify-center">
                                        <Train className="z-10 size-5 text-white" />
                                        <div className="absolute size-10 rounded-full bg-[var(--color-bg-glass)] ring-1 shadow-lg ring-[var(--color-border-primary)]"></div>
                                        <div className="absolute size-10 animate-ping rounded-full ring-1 ring-[var(--color-accent)]" style={{ animationDelay: "2s" }}></div>
                                    </div>,
                                    <div key="obj4" className="relative flex items-center justify-center">
                                        <Globe className="z-10 size-5 text-white" />
                                        <div className="absolute size-10 rounded-full bg-[var(--color-bg-glass)] ring-1 shadow-lg ring-[var(--color-border-primary)]"></div>
                                        <div className="absolute -top-5 left-4">
                                            <div className="flex gap-1">
                                                <div className="flex items-center justify-center rounded-l-full bg-amber-500 p-1 text-xs ring-1 ring-[var(--color-border-primary)]">
                                                    <Sunrise className="size-3 shrink-0 text-white" />
                                                </div>
                                                <div className="rounded-r-full bg-[var(--color-bg-glass)] py-0.5 pr-1.5 pl-1 text-[10px] ring-1 ring-[var(--color-border-primary)] text-white backdrop-blur-md">
                                                    Planning
                                                </div>
                                            </div>
                                        </div>
                                        <div className="absolute size-10 animate-ping rounded-full ring-1 ring-[var(--color-accent)]" style={{ animationDelay: "6s" }}></div>
                                    </div>,
                                    <div key="obj5" className="relative flex items-center justify-center">
                                        <Car className="z-10 size-5 text-white" />
                                        <div className="absolute size-10 rounded-full bg-[var(--color-bg-glass)] ring-1 shadow-lg ring-[var(--color-border-primary)]"></div>
                                        <div className="absolute size-10 animate-ping rounded-full ring-1 ring-[var(--color-accent)]" style={{ animationDelay: "3s" }}></div>
                                    </div>,
                                ]}
                            >
                                <div className="relative flex h-48 w-48 items-center justify-center">
                                    <div className="rounded-full p-1 ring-1 ring-[var(--color-border-primary)]">
                                        <div className="relative z-10 flex size-20 items-center justify-center rounded-full bg-[var(--color-bg-card)] ring-1 shadow-[inset_0px_-15px_20px_rgba(0,0,0,0.4),0_7px_10px_0_rgba(139,92,246,0.15)] ring-[var(--color-border-hover)]">
                                            <Navigation className="size-10 text-[var(--color-accent-light)]" />
                                        </div>
                                        <div className="absolute inset-12 animate-[spin_8s_linear_infinite] rounded-full bg-gradient-to-t from-transparent via-[var(--color-accent)] to-transparent blur-lg opacity-50" />
                                    </div>
                                </div>
                            </Orbit>
                        </div>
                    </div>
                </div>

                {/* Content 2 */}
                <div className="col-span-2 my-auto px-2">
                    <h2 className="relative text-lg font-semibold tracking-tight text-[var(--color-accent-light)]">
                        Precision Planning
                        <div className="absolute top-1 -left-[8px] h-5 w-[3px] rounded-r-sm bg-[var(--color-accent-light)]" />
                    </h2>
                    <p className="mt-2 text-3xl font-display font-semibold tracking-tighter text-balance text-white md:text-4xl">
                        Turn every destination into a curated experience
                    </p>
                    <p className="mt-4 text-balance text-[var(--color-text-secondary)]">
                        Revolutionize your travel with edge-computing AI that
                        transforms raw geographical data into actionable insights in real-time.
                        Make informed decisions faster, reduce planning hours, and maximize
                        enjoyment.
                    </p>
                </div>
                <div className="relative col-span-2 flex items-center justify-center overflow-hidden">
                    <svg className="absolute size-full">
                        <defs>
                            <pattern
                                id="diagonal-feature-pattern-2"
                                patternUnits="userSpaceOnUse"
                                width="64"
                                height="64"
                            >
                                {Array.from({ length: 17 }, (_, i) => {
                                    const offset = i * 8
                                    return (
                                        <path
                                            key={i}
                                            d={`M${-106 + offset} 110L${22 + offset} -18`}
                                            className="stroke-[var(--color-border-hover)]"
                                            strokeWidth="1"
                                        />
                                    )
                                })}
                            </pattern>
                        </defs>
                        <rect
                            width="100%"
                            height="100%"
                            fill="url(#diagonal-feature-pattern-2)"
                        />
                    </svg>
                    <div className="relative h-[432px] w-[432px]">
                        <svg
                            id="grid"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            className="mask absolute size-[432px]"
                        >
                            <path
                                className="stroke-[var(--color-border-hover)]"
                                d="M48 0v432M96 0v432M144 0v432M192 0v432M240 0v432M288 0v432M336 0v432M384 0v432M0 48h432M0 96h432M0 144h432M0 192h432M0 240h432M0 288h432M0 336h432M0 384h432"
                            />
                        </svg>

                        <div className="pointer-events-none relative h-full select-none">
                            <div className="absolute top-[192px] left-[191.8px]">
                                <div className="flex h-12 w-12 items-center justify-center bg-[var(--color-bg-card)] rounded-md ring-1 shadow-sm ring-[var(--color-border-primary)]">
                                    <MapPin className="h-6 w-6 text-[var(--color-accent)]" />
                                </div>
                            </div>
                            <div className="absolute top-[144px] left-[48px]">
                                <div className="relative">
                                    <div className="absolute inset-0 size-12 animate-pulse bg-[var(--color-accent-glow)] blur-[3px]"></div>
                                    <div className="relative flex h-12 w-12 items-center justify-center bg-[var(--color-bg-glass)] rounded-md ring-1 shadow-sm ring-[var(--color-border-primary)] backdrop-blur-sm">
                                        <span className="text-[10px] font-medium text-white">
                                            Paris
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="absolute top-[48px] left-[144px]">
                                <div className="relative">
                                    <div className="absolute inset-0 size-12 animate-pulse bg-[var(--color-accent-glow)] blur-[3px]"></div>
                                    <div className="relative flex h-12 w-12 items-center justify-center bg-[var(--color-bg-glass)] rounded-md ring-1 shadow-sm ring-[var(--color-border-primary)] backdrop-blur-sm">
                                        <span className="text-[10px] font-medium text-white">
                                            Tokyo
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="absolute top-[96px] left-[240px]">
                                <div className="relative">
                                    <div className="absolute inset-0 size-12 animate-pulse bg-[var(--color-accent-glow)] blur-[3px]"></div>
                                    <div className="relative flex h-12 w-12 items-center justify-center bg-[var(--color-bg-glass)] rounded-md ring-1 shadow-sm ring-[var(--color-border-primary)] backdrop-blur-sm">
                                        <span className="text-[10px] font-medium text-white">
                                            Rome
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="absolute top-[240px] left-[385px]">
                                <div className="relative">
                                    <div className="absolute inset-0 size-12 animate-pulse bg-[var(--color-accent-glow)] blur-[3px]"></div>
                                    <div className="relative flex h-12 w-12 items-center justify-center bg-[var(--color-bg-glass)] rounded-md ring-1 shadow-sm ring-[var(--color-border-primary)] backdrop-blur-sm">
                                        <span className="text-[10px] font-medium text-white">
                                            NY
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="absolute top-[337px] left-[336px]">
                                <div className="relative">
                                    <div className="absolute inset-0 size-12 animate-pulse bg-[var(--color-accent-glow)] blur-[3px]"></div>
                                    <div className="relative flex h-12 w-12 items-center justify-center bg-[var(--color-bg-glass)] rounded-md ring-1 shadow-sm ring-[var(--color-border-primary)] backdrop-blur-sm">
                                        <span className="text-[10px] font-medium text-white">
                                            Dubai
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="absolute top-[288px] left-[144px]">
                                <div className="relative">
                                    <div className="absolute inset-0 size-12 animate-pulse bg-[var(--color-accent-glow)] blur-[3px]"></div>
                                    <div className="relative flex h-12 w-12 items-center justify-center bg-[var(--color-bg-glass)] rounded-md ring-1 shadow-sm ring-[var(--color-border-primary)] backdrop-blur-sm">
                                        <span className="text-[10px] font-medium text-white">
                                            London
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content 3 */}
                <div className="col-span-2 my-auto px-2">
                    <h2 className="relative text-lg font-semibold tracking-tight text-[var(--color-accent-light)]">
                        Seamless Exploration
                        <div className="absolute top-1 -left-[7px] h-5 w-[3px] rounded-r-sm bg-[var(--color-accent-light)]" />
                    </h2>
                    <p className="mt-2 text-3xl font-display font-semibold tracking-tighter text-balance text-white md:text-4xl">
                        Scale your travels with seamless integration and dynamic adjustments
                    </p>
                    <p className="mt-4 text-balance text-[var(--color-text-secondary)]">
                        Add new destinations and capabilities to your itinerary with zero
                        hassle required. Our systems automatically adjust flights, hotels, and
                        activities to coordinate perfectly with each other.
                    </p>
                </div>
                <div className="relative col-span-2 flex items-center justify-center overflow-hidden">
                    <svg className="absolute size-full mask-[linear-gradient(white_10rem,transparent)]">
                        <defs>
                            <pattern
                                id="diagonal-feature-pattern-3"
                                patternUnits="userSpaceOnUse"
                                width="64"
                                height="64"
                            >
                                {Array.from({ length: 17 }, (_, i) => {
                                    const offset = i * 8
                                    return (
                                        <path
                                            key={i}
                                            d={`M${-106 + offset} 110L${22 + offset} -18`}
                                            className="stroke-[var(--color-border-hover)]"
                                            strokeWidth="1"
                                        />
                                    )
                                })}
                            </pattern>
                        </defs>
                        <rect
                            width="100%"
                            height="100%"
                            fill="url(#diagonal-feature-pattern-3)"
                        />
                    </svg>
                    <div className="pointer-events-none relative flex size-full h-104 items-center justify-center p-10 select-none">
                        <div className="relative">
                            <div className="absolute top-24 left-24 z-20">
                                <div className="relative mx-auto w-fit rounded-full bg-[var(--color-bg-card)] p-1 ring-1 shadow-md shadow-black/10 ring-white/10">
                                    <div className="w-fit rounded-full bg-gradient-to-b from-[var(--color-bg-card-hover)] to-[var(--color-bg-primary)] p-3 ring-1 shadow-[inset_0px_-2px_6px_rgba(0,0,0,0.5),0_3px_5px_0_rgba(139,92,246,0.3)] ring-[var(--color-accent)]/30 ring-inset">
                                        <Plane className="size-5 text-white" aria-hidden="true" />
                                    </div>
                                </div>
                            </div>
                            <div className="absolute top-24 right-24 z-20">
                                <div className="relative mx-auto w-fit rounded-full bg-[var(--color-bg-card)] p-1 ring-1 shadow-md shadow-black/10 ring-white/10">
                                    <div className="w-fit rounded-full bg-gradient-to-b from-[var(--color-bg-card-hover)] to-[var(--color-bg-primary)] p-3 ring-1 shadow-[inset_0px_-2px_6px_rgba(0,0,0,0.5),0_7px_10px_0_rgba(139,92,246,0.2)] ring-[var(--color-accent)]/30 ring-inset">
                                        <Hotel className="size-5 text-white" aria-hidden="true" />
                                    </div>
                                </div>
                            </div>
                            <div className="absolute right-24 bottom-24 z-20">
                                <div className="relative mx-auto w-fit rounded-full bg-[var(--color-bg-card)] p-1 ring-1 shadow-md shadow-black/10 ring-white/10">
                                    <div className="w-fit rounded-full bg-gradient-to-b from-[var(--color-bg-card-hover)] to-[var(--color-bg-primary)] p-3 ring-1 shadow-[inset_0px_-2px_6px_rgba(0,0,0,0.5),0_7px_10px_0_rgba(139,92,246,0.2)] ring-[var(--color-accent)]/30 ring-inset">
                                        <Car className="size-5 text-white" aria-hidden="true" />
                                    </div>
                                </div>
                            </div>
                            <div className="absolute bottom-24 left-24 z-20">
                                <div className="relative mx-auto w-fit rounded-full bg-[var(--color-bg-card)] p-1 ring-1 shadow-md shadow-black/10 ring-white/10">
                                    <div className="w-fit rounded-full bg-gradient-to-b from-[var(--color-bg-card-hover)] to-[var(--color-bg-primary)] p-3 ring-1 shadow-[inset_0px_-2px_6px_rgba(0,0,0,0.5),0_7px_10px_0_rgba(139,92,246,0.2)] ring-[var(--color-accent)]/30 ring-inset">
                                        <MapPin className="size-5 text-white" aria-hidden="true" />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="relative">
                            {[0, 45, 135, 180, 225, 315, 360].map((rotation, index) => (
                                <div
                                    key={rotation}
                                    className="absolute origin-left overflow-hidden"
                                    style={{ transform: `rotate(${rotation}deg)` }}
                                >
                                    <div className="relative">
                                        <div className="h-0.5 w-60 bg-gradient-to-r from-[var(--color-border-primary)] to-transparent" />
                                        <div
                                            className="absolute top-0 left-0 h-0.5 w-28 bg-gradient-to-r from-transparent via-[var(--color-accent-light)] to-transparent animate-pulse"
                                            style={{
                                                animation: `pulse 5s linear infinite ${index * 1.2}s`,
                                                animationFillMode: "backwards",
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                            <div className="absolute -translate-x-1/2 -translate-y-1/2">
                                <div className="flex bg-[var(--color-bg-primary)] rounded-full p-4 ring-1 ring-[var(--color-border-hover)]">
                                    <Globe className="text-[var(--color-accent-light)]" size={32} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
