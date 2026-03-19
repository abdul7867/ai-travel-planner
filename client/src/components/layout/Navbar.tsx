import React from "react"
import { Link, useLocation } from "react-router-dom"
import { useAuthStore } from "@/stores/authStore"
import useScroll from "@/lib/useScroll"
import { cx } from "@/lib/utils"
import { RiCloseFill, RiMenuFill } from "@remixicon/react"
import { SolarLogo } from "../solar/SolarLogo"
import { Button } from "../solar/Button"

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore()
  const location = useLocation()
  const [open, setOpen] = React.useState(false)
  const scrolled = useScroll(15)

  const handleLogout = async () => {
    await logout()
    setOpen(false)
  }

  const isHome = location.pathname === "/"

  return (
    <header
      className={cx(
        "fixed inset-x-4 top-4 z-50 mx-auto flex max-w-6xl justify-center rounded-lg border border-transparent px-3 py-3 transition duration-300",
        scrolled || open
          ? "border-gray-200/50 bg-white/80 shadow-2xl shadow-black/5 backdrop-blur-sm"
          : "bg-white/0",
      )}
    >
      <div className="w-full md:my-auto">
        <div className="relative flex items-center justify-between">
          <Link to="/" aria-label="Home" onClick={() => setOpen(false)}>
            <span className="sr-only">Wanderlust AI Logo</span>
            <SolarLogo className="w-22" />
          </Link>

          <nav className="hidden sm:block md:absolute md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:transform">
            <div className="flex items-center gap-10 font-medium text-sm">
              <Link className="px-2 py-1 text-gray-900 hover:text-orange-600 transition-colors" to="/">
                Home
              </Link>
              <Link className="px-2 py-1 text-gray-900 hover:text-orange-600 transition-colors" to="/discover">
                Discover
              </Link>
              {isAuthenticated && (
                <Link className="px-2 py-1 text-gray-900 hover:text-orange-600 transition-colors" to="/dashboard">
                  My Trips
                </Link>
              )}
            </div>
          </nav>

          <div className="hidden sm:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <div className="flex flex-col items-end mr-2">
                  <span className="text-xs font-semibold text-gray-900">{user?.name}</span>
                  <button onClick={handleLogout} className="text-[10px] text-gray-500 hover:text-red-600 transition-colors uppercase tracking-widest">Logout</button>
                </div>
                <Link to="/create">
                  <Button variant="primary" className="h-10 font-semibold">
                    New Trip
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-gray-700 hover:text-gray-900 mr-2">Log in</Link>
                <Link to="/register">
                  <Button variant="primary" className="h-10 font-semibold px-6">
                    Join Free
                  </Button>
                </Link>
              </>
            )}
          </div>

          <Button
            onClick={() => setOpen(!open)}
            variant="secondary"
            className="p-1.5 sm:hidden"
            aria-label={open ? "Close Navigation Menu" : "Open Navigation Menu"}
          >
            {!open ? (
              <RiMenuFill
                className="size-6 shrink-0 text-gray-900"
                aria-hidden
              />
            ) : (
              <RiCloseFill
                className="size-6 shrink-0 text-gray-900"
                aria-hidden
              />
            )}
          </Button>
        </div>

        {/* Mobile Nav */}
        <nav
          className={cx(
            "mt-6 flex flex-col gap-6 text-lg ease-in-out transform transition-all duration-300 sm:hidden",
            open ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4 pointer-events-none hidden",
          )}
        >
          <ul className="space-y-4 font-medium">
            <li onClick={() => setOpen(false)}>
              <Link to="/">Home</Link>
            </li>
            <li onClick={() => setOpen(false)}>
              <Link to="/discover">Discover</Link>
            </li>
            {isAuthenticated ? (
              <>
                <li onClick={() => setOpen(false)}>
                  <Link to="/dashboard">My Trips</Link>
                </li>
                <li onClick={() => setOpen(false)}>
                  <Link to="/create">New Trip</Link>
                </li>
                <li onClick={handleLogout} className="text-red-600">
                  Logout
                </li>
              </>
            ) : (
              <>
                <li onClick={() => setOpen(false)}>
                  <Link to="/login">Log in</Link>
                </li>
                <li onClick={() => setOpen(false)}>
                  <Link to="/register">Join Free</Link>
                </li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  )
}
