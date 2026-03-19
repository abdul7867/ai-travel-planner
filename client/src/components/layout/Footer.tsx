import {
  RiGithubFill,
  RiSlackFill,
  RiTwitterXFill,
  RiYoutubeFill,
} from "@remixicon/react"
import { Link } from "react-router-dom"
import { SolarLogo } from "../solar/SolarLogo"

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  const sections = {
    explore: {
      title: "Explore",
      items: [
        { label: "Home", href: "/" },
        { label: "Discover", href: "/discover" },
        { label: "My Dashboard", href: "/dashboard" },
        { label: "Create Trip", href: "/create" },
        { label: "Travel Documents", href: "#" },
      ],
    },
    company: {
      title: "Company",
      items: [
        { label: "Team", href: "#" },
        { label: "About Wanderlust", href: "#" },
        { label: "Careers", href: "#" },
        { label: "Success Stories", href: "#" },
        { label: "Contact Us", href: "#" },
      ],
    },
    resources: {
      title: "Resources",
      items: [
        { label: "API Reference", href: "#" },
        {
          label: "Community Hub",
          href: "#",
          external: true,
        },
        { label: "Blog", href: "#" },
        { label: "Support", href: "#" },
        { label: "Privacy Policy", href: "#" },
        { label: "Terms of Service", href: "#" },
      ],
    },
  }

  return (
    <div className="px-4 xl:px-0">
      <footer
        id="footer"
        className="relative mx-auto flex max-w-6xl flex-wrap pt-4"
      >
        <svg
          className="mb-10 h-20 w-full border-y border-dashed border-gray-300 stroke-gray-300"
        >
          <defs>
            <pattern
              id="diagonal-footer-pattern"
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
                    stroke=""
                    strokeWidth="1"
                  />
                )
              })}
            </pattern>
          </defs>
          <rect
            stroke="none"
            width="100%"
            height="100%"
            fill="url(#diagonal-footer-pattern)"
          />
        </svg>

        <div className="mr-auto flex w-full justify-between lg:w-fit lg:flex-col pr-8">
          <Link
            to="/"
            className="flex items-center font-medium text-gray-700 select-none sm:text-sm"
          >
            <SolarLogo className="ml-2 w-20" />
            <span className="sr-only">Wanderlust AI (go home)</span>
          </Link>

          <div>
            <div className="mt-4 flex items-center">
              {[RiTwitterXFill, RiYoutubeFill, RiGithubFill, RiSlackFill].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-sm p-2 text-gray-700 transition-colors duration-200 hover:bg-gray-200 hover:text-gray-900"
                >
                  <Icon className="size-5" />
                </a>
              ))}
            </div>
            <div className="ml-2 hidden text-sm text-gray-700 lg:inline">
              &copy; {CURRENT_YEAR} Wanderlust AI. All rights reserved.
            </div>
          </div>
        </div>

        {/* Footer Sections */}
        {Object.entries(sections).map(([key, section]) => (
          <div key={key} className="mt-10 min-w-44 pl-2 lg:mt-0 lg:pl-0">
            <h3 className="mb-4 font-medium text-gray-900 sm:text-sm">
              {section.title}
            </h3>
            <ul className="space-y-4">
              {section.items.map((item) => (
                <li key={item.label} className="text-sm">
                  <Link
                    to={item.href}
                    className="text-gray-600 transition-colors duration-200 hover:text-gray-900"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </footer>

      <div className="mx-auto max-w-6xl py-12 border-t border-gray-100 mt-12 mb-8 flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-4">
          <span>Systems Operational</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
        </div>
        <div>
          Handcrafted with precision in 2026.
        </div>
      </div>
    </div>
  )
}
