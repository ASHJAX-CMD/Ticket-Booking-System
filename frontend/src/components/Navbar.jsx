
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

const Navbar = () => {
  const { user, logout } = useAuth();
  const { searchEvents } = useEvents();

  const navigate = useNavigate();

  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState(initialFilters);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Apply search and filters
  const handleSearch = async (e) => {
    e.preventDefault();

    try {
      await searchEvents(filters);
      setShowFilters(false);
      navigate("/");
    } catch (error) {
      console.error("Search failed:", error);
    }
  };

  // Clear all filters and restore all events
  const clearFilters = async () => {
    setFilters(initialFilters);

    try {
      await searchEvents(initialFilters);
      setShowFilters(false);
      navigate("/");
    } catch (error) {
      console.error("Failed to clear filters:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <header className="relative isolate w-full overflow-hidden text-white shadow-lg">

      {/* Background image */}
      <div
        className="absolute inset-0 -z-20 scale-105 bg-cover bg-center blur-[3px]"
        style={{
          backgroundImage:
            "url('https://www.yeahweddings.com/wp-content/uploads/2024/09/Fall-Wedding-Ideas.jpg')",
        }}
      />

      {/* Colour overlay */}
      <div className="absolute inset-0 -z-10 bg-[#071426]/80" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6">

        {/* Main Navbar */}
        <div className="flex min-h-20 flex-wrap items-center justify-between gap-4 py-3 lg:flex-nowrap">

          {/* Logo */}
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500">
              <span className="text-xl font-bold">E</span>
            </div>

            <span className="text-xl font-bold tracking-wide">
              Evently
            </span>
          </Link>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="order-3 flex w-full items-center gap-2 rounded-xl bg-white px-3 py-2 lg:order-2 lg:mx-8 lg:max-w-xl"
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
              className="shrink-0 rounded-lg px-2 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
              aria-label="Toggle filters"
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

          {/* Navigation Links */}
          <div className="order-2 flex shrink-0 items-center gap-4 lg:order-3 lg:gap-6">

            <NavLink
              to="/"
              className={({ isActive }) =>
                `hidden text-sm font-medium transition ${
                  isActive
                    ? "text-teal-400"
                    : "text-gray-300 hover:text-white"
                }`
              }
            >
              Home
            </NavLink>

            <NavLink
              to="/mybookings"
              className={({ isActive }) =>
                `hidden whitespace-nowrap text-sm font-medium transition ${
                  isActive
                    ? "text-teal-400"
                    : "text-gray-300 hover:text-white"
                }`
              }
            >
              My Bookings
            </NavLink>

            {user?.role === "admin" && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `hidden whitespace-nowrap text-sm font-semibold transition ${
                    isActive
                      ? "text-teal-400"
                      : "text-teal-300 hover:text-white"
                  }`
                }
              >
                Admin Dashboard
              </NavLink>
            )}

            {/* User Profile */}
            <div className="flex flex-col items-center gap-1">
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

              <span className="max-w-20 truncate text-xs text-gray-300">
                {user?.name || "User"}
              </span>
            </div>

            {/* Logout */}
            {user ?
            
          <button
              onClick={handleLogout}
              type="button"
              className="rounded-lg border border-red-400/30 px-3 py-2 text-sm text-red-400 transition hover:bg-red-500/10"
            >
              Logout
            </button>
            :
            
             <NavLink to="/login"  className="rounded-lg border border-red-400/30 px-3 py-2 text-sm text-red-400 transition hover:bg-red-500/10">
            Login
          </NavLink>}
            
          </div>
        </div>

        {/* Mobile Navigation Links */}
        <div className="flex gap-6 border-t border-white/10 py-3 sm:hidden">
          <NavLink to="/" className="text-sm text-gray-300">
            Home
          </NavLink>

          <NavLink to="/mybookings" className="text-sm text-gray-300">
            My Bookings
          </NavLink>

          {user?.role === "admin" && (
            <NavLink to="/admin" className="text-sm text-gray-300">
              Admin Dashboard
            </NavLink>
          )}
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <form
            onSubmit={handleSearch}
            className="grid grid-cols-1 gap-3 border-t border-white/10 py-4 sm:grid-cols-2 lg:grid-cols-5"
          >
            {/* Category */}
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

            {/* Date */}
            <input
              type="date"
              name="date"
              value={filters.date}
              onChange={handleChange}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-teal-500"
            />

            {/* Minimum Price */}
            <input
              type="number"
              name="minPrice"
              min="0"
              value={filters.minPrice}
              onChange={handleChange}
              placeholder="Min price (₹)"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-teal-500"
            />

            {/* Maximum Price */}
            <input
              type="number"
              name="maxPrice"
              min="0"
              value={filters.maxPrice}
              onChange={handleChange}
              placeholder="Max price (₹)"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-teal-500"
            />

            {/* Actions */}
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
          </form>
        )}
      </div>
    </header>
  );
};

export default Navbar;
