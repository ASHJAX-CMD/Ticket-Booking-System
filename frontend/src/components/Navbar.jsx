
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventContext";

const initialFilters = {
  search: "",
  category: "",
  date: "",
  minPrice: "",
  maxPrice: "",
};

const navLinkClass = ({ isActive }) =>
  `whitespace-nowrap text-sm font-medium transition ${
    isActive
      ? "text-teal-400"
      : "text-gray-300 hover:text-white"
  }`;

const Navbar = () => {
  const { user, logout } = useAuth();
  const { searchEvents } = useEvents();
  const navigate = useNavigate();

  const [filters, setFilters] = useState(initialFilters);
  const [showFilters, setShowFilters] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchError, setSearchError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSearchError("");
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    const min = filters.minPrice === "" ? null : Number(filters.minPrice);
    const max = filters.maxPrice === "" ? null : Number(filters.maxPrice);

    if (min !== null && min < 0) {
      setSearchError("Minimum price cannot be negative.");
      return;
    }

    if (max !== null && max < 0) {
      setSearchError("Maximum price cannot be negative.");
      return;
    }

    if (min !== null && max !== null && min > max) {
      setSearchError("Minimum price cannot exceed maximum price.");
      return;
    }

    try {
      setSearchError("");
      await searchEvents(filters);
      setShowFilters(false);
      setMenuOpen(false);
      navigate("/");
    } catch (error) {
      console.error("Search failed:", error);
      setSearchError("Unable to search events. Please try again.");
    }
  };

  const clearFilters = async () => {
    setFilters(initialFilters);
    setSearchError("");

    try {
      await searchEvents(initialFilters);
      setShowFilters(false);
      setMenuOpen(false);
      navigate("/");
    } catch (error) {
      console.error("Failed to clear filters:", error);
      setSearchError("Unable to clear filters. Please try again.");
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setMenuOpen(false);
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const closeMenu = () => setMenuOpen(false);

  const navigationLinks = (
    <>
      <NavLink to="/" className={navLinkClass} onClick={closeMenu}>
        Home
      </NavLink>

      {user && (
        <NavLink
          to="/mybookings"
          className={navLinkClass}
          onClick={closeMenu}
        >
          My Bookings
        </NavLink>
      )}

      {user?.role === "admin" && (
        <NavLink
          to="/admin"
          className={navLinkClass}
          onClick={closeMenu}
        >
          Admin Dashboard
        </NavLink>
      )}
    </>
  );

  return (
    <header className="relative isolate w-full text-white shadow-lg">
      {/* Background */}
      <div
        className="absolute inset-0 -z-20 bg-cover bg-center blur-[3px]"
        style={{
          backgroundImage:
            "url('https://www.yeahweddings.com/wp-content/uploads/2024/09/Fall-Wedding-Ideas.jpg')",
        }}
      />

      <div className="absolute inset-0 -z-10 bg-[#071426]/90" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Main Navbar */}
        <div className="flex min-h-20 flex-wrap items-center justify-between gap-4 py-3">

          {/* Logo */}
          <Link
            to="/"
            onClick={closeMenu}
            className="flex shrink-0 items-center gap-2"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500">
              <span className="text-xl font-bold">E</span>
            </div>

            <span className="text-xl font-bold tracking-wide">
              Evently
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-6 lg:flex">
            {navigationLinks}
          </nav>

          {/* Search */}
          <form
            onSubmit={handleSearch}
            className="order-3 flex w-full items-center gap-2 rounded-xl bg-white px-3 py-2 lg:order-none lg:mx-4 lg:max-w-xl lg:flex-1"
          >
            <svg
              className="h-5 w-5 shrink-0 text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="m21 21-4.35-4.35M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z"
              />
            </svg>

            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleChange}
              placeholder="Search events..."
              className="min-w-0 flex-1 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
            />

            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              aria-expanded={showFilters}
              className={`shrink-0 rounded-lg px-2 py-2 text-sm font-medium transition ${
                showFilters
                  ? "bg-teal-50 text-teal-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <span className="flex items-center gap-1">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M7 12h10m-7 6h4"
                  />
                </svg>
                <span className="hidden sm:inline">Filters</span>
              </span>
            </button>

            <button
              type="submit"
              className="shrink-0 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-500"
            >
              Search
            </button>
          </form>

          {/* User Actions */}
          <div className="order-2 flex shrink-0 items-center gap-3 lg:order-none">
            {user ? (
              <>
                <div className="hidden items-center gap-2 sm:flex">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-500/20 text-teal-400">
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.8"
                        d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.5 20.1a7.5 7.5 0 0 1 15 0"
                      />
                    </svg>
                  </div>

                  <span className="max-w-24 truncate text-xs text-gray-300">
                    {user.name || "User"}
                  </span>
                </div>

                <button
                  onClick={handleLogout}
                  type="button"
                  className="rounded-lg border border-red-400/30 px-3 py-2 text-sm text-red-400 transition hover:bg-red-500/10"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="rounded-lg border border-teal-400/40 px-4 py-2 text-sm font-medium text-teal-300 transition hover:bg-teal-500/10"
              >
                Login
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="rounded-lg p-2 text-gray-200 hover:bg-white/10 lg:hidden"
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
            >
              {menuOpen ? (
                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="m6 6 12 12M18 6 6 18"
                  />
                </svg>
              ) : (
                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <nav className="flex flex-col gap-4 border-t border-white/10 py-4 lg:hidden">
            {navigationLinks}
          </nav>
        )}

        {/* Filters Panel */}
        {showFilters && (
          <form
            onSubmit={handleSearch}
            className="grid grid-cols-1 gap-3 border-t border-white/10 py-4 sm:grid-cols-2 lg:grid-cols-5"
          >
            <select
              name="category"
              value={filters.category}
              onChange={handleChange}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-teal-500"
            >
              <option value="">All Categories</option>
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>

            <input
              type="date"
              name="date"
              value={filters.date}
              onChange={handleChange}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-teal-500"
            />

            <input
              type="number"
              name="minPrice"
              min="0"
              value={filters.minPrice}
              onChange={handleChange}
              placeholder="Min price (₹)"
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-teal-500"
            />

            <input
              type="number"
              name="maxPrice"
              min="0"
              value={filters.maxPrice}
              onChange={handleChange}
              placeholder="Max price (₹)"
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-teal-500"
            />

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-teal-600 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-500"
              >
                Apply
              </button>

              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-gray-500 px-3 py-2 text-sm text-gray-300 hover:bg-white/10"
              >
                Clear
              </button>
            </div>

            {searchError && (
              <p className="text-sm text-red-300 sm:col-span-2 lg:col-span-5">
                {searchError}
              </p>
            )}
          </form>
        )}
      </div>
    </header>
  );
};

export default Navbar;
