
import { Search, Filter, X } from "lucide-react";

function SearchBar({
  search,
  setSearch,
  districts = [],
  selectedDistrict = "All",
  setSelectedDistrict,
  onClear,
}) {
  return (
    <div className="mt-8 flex flex-col gap-4 rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center">

      {/* Search Input */}
      <div className="relative flex-1">

        <Search
          size={19}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by student ID, name or email..."
          className="w-full rounded-lg border border-gray-200 bg-gray-50 py-3 pl-10 pr-10 text-sm outline-none transition focus:border-violet-500 focus:bg-white"
        />

        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            title="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
          >
            <X size={17} />
          </button>
        )}

      </div>

      {/* District Filter */}
      <div className="flex items-center gap-2">

        <Filter
          size={19}
          className="text-gray-500"
        />

        <select
          value={selectedDistrict}
          onChange={(e) => setSelectedDistrict(e.target.value)}
          className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-violet-500 sm:w-auto"
        >

          <option value="All">
            All Districts
          </option>

          {districts.map((district) => (
            <option
              key={district}
              value={district}
            >
              {district}
            </option>
          ))}

        </select>

      </div>

      {/* Clear Button */}
      <button
        type="button"
        onClick={onClear}
        className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
      >
        Clear
      </button>

    </div>
  );
}

export default SearchBar;
