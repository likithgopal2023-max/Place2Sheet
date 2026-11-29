import React, { useState, useMemo } from 'react';
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
  SlidersHorizontal,
  FileSpreadsheet,
  FolderPlus,
  Sparkles,
  Columns,
  ExternalLink,
  CheckSquare,
  Square,
  ChevronLeft,
  ChevronRight,
  GitCompare,
  X,
  AlertCircle,
} from 'lucide-react';
import { PlaceRecord, TableColumnKey } from '../types';

interface ResultsTableProps {
  places: PlaceRecord[];
  isLoading: boolean;
  error: string | null;
  selectedPlaceId: string | null;
  onSelectPlace: (placeId: string | null) => void;
  checkedPlaceIds: Record<string, boolean>;
  onToggleCheckPlace: (placeId: string) => void;
  onSelectAllPlaces: (placeIds: string[]) => void;
  onClearSelection: () => void;
  onOpenExportModal: () => void;
  onOpenWorkspaceModal: () => void;
  onOpenCompareModal: () => void;
  onOpenAiPanel: () => void;
  onInspectDetails: (place: PlaceRecord) => void;
  // External AI-controlled filter state
  tableFilterText: string;
  onChangeTableFilterText: (val: string) => void;
  minRatingFilter: number;
  onChangeMinRatingFilter: (val: number) => void;
  onlyWithWebsite: boolean;
  onChangeOnlyWithWebsite: (val: boolean) => void;
  onlyWithPhone: boolean;
  onChangeOnlyWithPhone: (val: boolean) => void;
  sortBy: 'rating' | 'userRatingCount' | 'name';
  sortOrder: 'asc' | 'desc';
  onChangeSort: (field: 'rating' | 'userRatingCount' | 'name', order: 'asc' | 'desc') => void;
}

const ALL_COLUMNS: Array<{ key: TableColumnKey; label: string; numeric?: boolean }> = [
  { key: 'name', label: 'Business Name' },
  { key: 'category', label: 'Category' },
  { key: 'rating', label: 'Rating', numeric: true },
  { key: 'userRatingCount', label: 'Reviews', numeric: true },
  { key: 'address', label: 'Address' },
  { key: 'phone', label: 'Phone' },
  { key: 'website', label: 'Website' },
  { key: 'coordinates', label: 'Location' },
];

export const ResultsTable: React.FC<ResultsTableProps> = ({
  places,
  isLoading,
  error,
  selectedPlaceId,
  onSelectPlace,
  checkedPlaceIds,
  onToggleCheckPlace,
  onSelectAllPlaces,
  onClearSelection,
  onOpenExportModal,
  onOpenWorkspaceModal,
  onOpenCompareModal,
  onOpenAiPanel,
  onInspectDetails,
  tableFilterText,
  onChangeTableFilterText,
  minRatingFilter,
  onChangeMinRatingFilter,
  onlyWithWebsite,
  onChangeOnlyWithWebsite,
  onlyWithPhone,
  onChangeOnlyWithPhone,
  sortBy,
  sortOrder,
  onChangeSort,
}) => {
  const [visibleColumns, setVisibleColumns] = useState<Record<TableColumnKey, boolean>>({
    name: true,
    category: true,
    rating: true,
    userRatingCount: true,
    address: true,
    phone: true,
    website: true,
    coordinates: false,
  });
  const [showColumnMenu, setShowColumnMenu] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Apply live filters and sorting
  const filteredAndSortedPlaces = useMemo(() => {
    const q = tableFilterText.trim().toLowerCase();
    const filtered = places.filter((p) => {
      if (minRatingFilter > 0 && (p.rating || 0) < minRatingFilter) {
        return false;
      }
      if (onlyWithWebsite && !p.website) {
        return false;
      }
      if (onlyWithPhone && !p.phone) {
        return false;
      }
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name') {
        return sortOrder === 'asc'
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name);
      }
      if (sortBy === 'rating') {
        const rA = a.rating ?? -1;
        const rB = b.rating ?? -1;
        return sortOrder === 'asc' ? rA - rB : rB - rA;
      }
      const cA = a.userRatingCount ?? -1;
      const cB = b.userRatingCount ?? -1;
      return sortOrder === 'asc' ? cA - cB : cB - cA;
    });
  }, [
    places,
    tableFilterText,
    minRatingFilter,
    onlyWithWebsite,
    onlyWithPhone,
    sortBy,
    sortOrder,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedPlaces.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedPlaces = filteredAndSortedPlaces.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const selectedCount = Object.values(checkedPlaceIds).filter(Boolean).length;
  const allFilteredSelected =
    filteredAndSortedPlaces.length > 0 &&
    filteredAndSortedPlaces.every((p) => checkedPlaceIds[p.id]);

  const handleHeaderSort = (field: 'rating' | 'userRatingCount' | 'name') => {
    if (sortBy === field) {
      onChangeSort(field, sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      onChangeSort(field, field === 'name' ? 'asc' : 'desc');
    }
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      {/* Selection Workspace Toolbar (Active when 1+ places selected) */}
      {selectedCount > 0 && (
        <div className="px-4 py-2.5 bg-blue-50 dark:bg-blue-950/60 border-b border-blue-200 dark:border-blue-900 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-semibold text-blue-900 dark:text-blue-200">
            <span className="font-mono tabular-nums">{selectedCount} selected</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenWorkspaceModal}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <FolderPlus className="w-3.5 h-3.5 text-blue-600" />
              <span>Add to Workspace</span>
            </button>
            <button
              type="button"
              onClick={onOpenCompareModal}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <GitCompare className="w-3.5 h-3.5 text-blue-600" />
              <span>Compare</span>
            </button>
            <button
              type="button"
              onClick={onOpenAiPanel}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Analyze</span>
            </button>
            <button
              type="button"
              onClick={onOpenExportModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold bg-blue-600 hover:bg-blue-700 text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
            <button
              type="button"
              onClick={onClearSelection}
              className="inline-flex items-center gap-1 px-2 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear Selection</span>
            </button>
          </div>
        </div>
      )}

      {/* Spreadsheet Controls Bar */}
      <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/60 dark:bg-slate-950/40">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[220px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
            <input
              type="text"
              value={tableFilterText}
              onChange={(e) => {
                onChangeTableFilterText(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Filter rows by name, street, category..."
              className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:border-blue-600"
            />
          </div>

          <select
            value={minRatingFilter}
            onChange={(e) => {
              onChangeMinRatingFilter(Number(e.target.value));
              setCurrentPage(1);
            }}
            aria-label="Minimum rating filter"
            className="px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:border-blue-600 cursor-pointer"
          >
            <option value={0}>All Ratings</option>
            <option value={3.5}>Rating ≥ 3.5 ★</option>
            <option value={4.0}>Rating ≥ 4.0 ★</option>
            <option value={4.5}>Rating ≥ 4.5 ★</option>
          </select>

          <button
            type="button"
            onClick={() => onChangeOnlyWithWebsite(!onlyWithWebsite)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              onlyWithWebsite
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
            }`}
          >
            Has Website
          </button>

          <button
            type="button"
            onClick={() => onChangeOnlyWithPhone(!onlyWithPhone)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              onlyWithPhone
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
            }`}
          >
            Has Phone
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenAiPanel}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/50 border border-blue-200 dark:border-blue-800 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ask AI</span>
          </button>

          {/* Column Visibility Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowColumnMenu(!showColumnMenu)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Columns</span>
            </button>
            {showColumnMenu && (
              <div className="absolute right-0 mt-1.5 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-lg p-2 z-30">
                <p className="text-[11px] font-semibold text-slate-500 px-2 py-1">
                  Toggle Permitted Fields
                </p>
                {ALL_COLUMNS.map((col) => (
                  <label
                    key={col.key}
                    className="flex items-center gap-2 px-2 py-1.5 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 rounded cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={visibleColumns[col.key]}
                      onChange={() =>
                        setVisibleColumns((prev) => ({
                          ...prev,
                          [col.key]: !prev[col.key],
                        }))
                      }
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>{col.label}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenExportModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Create Spreadsheet</span>
          </button>
        </div>
      </div>

      {/* Main Spreadsheet Table Grid */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="p-4 space-y-2.5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-10 bg-slate-100 dark:bg-slate-800/60 animate-pulse rounded-md"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-10 text-center max-w-md mx-auto">
            <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
              Unable to Complete Search
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {error}
            </p>
          </div>
        ) : filteredAndSortedPlaces.length === 0 ? (
          <div className="p-12 text-center max-w-md mx-auto">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
              No places matched your search
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Try a broader location, clear active table filters, or enter a different natural-language search term.
            </p>
            {(tableFilterText || minRatingFilter > 0 || onlyWithWebsite || onlyWithPhone) && (
              <button
                type="button"
                onClick={() => {
                  onChangeTableFilterText('');
                  onChangeMinRatingFilter(0);
                  onChangeOnlyWithWebsite(false);
                  onChangeOnlyWithPhone(false);
                }}
                className="px-3 py-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 rounded-md cursor-pointer"
              >
                Reset Table Filters
              </button>
            )}
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-400 select-none">
              <tr>
                <th className="py-2.5 px-3 w-9 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      if (allFilteredSelected) {
                        onClearSelection();
                      } else {
                        onSelectAllPlaces(filteredAndSortedPlaces.map((p) => p.id));
                      }
                    }}
                    aria-label="Select all rows"
                    className="inline-flex items-center justify-center text-slate-500 hover:text-blue-600 cursor-pointer"
                  >
                    {allFilteredSelected ? (
                      <CheckSquare className="w-4 h-4 text-blue-600" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>
                <th className="py-2.5 px-2 w-8 text-center font-mono">#</th>
                {visibleColumns.name && (
                  <th className="py-2.5 px-3 min-w-[180px]">
                    <button
                      type="button"
                      onClick={() => handleHeaderSort('name')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      <span>Business Name</span>
                      {sortBy === 'name' ? (
                        sortOrder === 'asc' ? (
                          <ArrowUp className="w-3 h-3 text-blue-600" />
                        ) : (
                          <ArrowDown className="w-3 h-3 text-blue-600" />
                        )
                      ) : (
                        <ArrowUpDown className="w-3 h-3 opacity-50" />
                      )}
                    </button>
                  </th>
                )}
                {visibleColumns.category && (
                  <th className="py-2.5 px-3 min-w-[120px]">Category</th>
                )}
                {visibleColumns.rating && (
                  <th className="py-2.5 px-3 text-right w-24">
                    <button
                      type="button"
                      onClick={() => handleHeaderSort('rating')}
                      className="inline-flex items-center justify-end gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer ml-auto"
                    >
                      <span>Rating</span>
                      {sortBy === 'rating' ? (
                        sortOrder === 'asc' ? (
                          <ArrowUp className="w-3 h-3 text-blue-600" />
                        ) : (
                          <ArrowDown className="w-3 h-3 text-blue-600" />
                        )
                      ) : (
                        <ArrowUpDown className="w-3 h-3 opacity-50" />
                      )}
                    </button>
                  </th>
                )}
                {visibleColumns.userRatingCount && (
                  <th className="py-2.5 px-3 text-right w-24">
                    <button
                      type="button"
                      onClick={() => handleHeaderSort('userRatingCount')}
                      className="inline-flex items-center justify-end gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer ml-auto"
                    >
                      <span>Reviews</span>
                      {sortBy === 'userRatingCount' ? (
                        sortOrder === 'asc' ? (
                          <ArrowUp className="w-3 h-3 text-blue-600" />
                        ) : (
                          <ArrowDown className="w-3 h-3 text-blue-600" />
                        )
                      ) : (
                        <ArrowUpDown className="w-3 h-3 opacity-50" />
                      )}
                    </button>
                  </th>
                )}
                {visibleColumns.address && (
                  <th className="py-2.5 px-3 min-w-[210px]">Address</th>
                )}
                {visibleColumns.phone && (
                  <th className="py-2.5 px-3 min-w-[130px]">Phone</th>
                )}
                {visibleColumns.website && (
                  <th className="py-2.5 px-3 min-w-[140px]">Website</th>
                )}
                {visibleColumns.coordinates && (
                  <th className="py-2.5 px-3 min-w-[140px] text-right">Coordinates</th>
                )}
                <th className="py-2.5 px-3 text-right w-20">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 text-xs">
              {paginatedPlaces.map((place, idx) => {
                const rowNumber = (safePage - 1) * pageSize + idx + 1;
                const isSelected = place.id === selectedPlaceId;
                const isChecked = Boolean(checkedPlaceIds[place.id]);

                return (
                  <tr
                    key={place.id}
                    onClick={() => onSelectPlace(place.id)}
                    className={`transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/90 dark:bg-blue-950/50'
                        : isChecked
                        ? 'bg-emerald-50/40 dark:bg-emerald-950/20 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <td
                      className="py-2.5 px-3 text-center"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleCheckPlace(place.id);
                      }}
                    >
                      {isChecked ? (
                        <CheckSquare className="w-4 h-4 text-blue-600 mx-auto" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 hover:text-slate-600 mx-auto" />
                      )}
                    </td>
                    <td className="py-2.5 px-2 text-center font-mono tabular-nums text-slate-400">
                      {rowNumber}
                    </td>
                    {visibleColumns.name && (
                      <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-white">
                        <div className="truncate max-w-[220px]" title={place.name}>
                          {place.name}
                        </div>
                      </td>
                    )}
                    {visibleColumns.category && (
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                        <span className="truncate block max-w-[140px]">
                          {place.category}
                        </span>
                      </td>
                    )}
                    {visibleColumns.rating && (
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-amber-600 dark:text-amber-400">
                        {place.rating !== null ? `${place.rating.toFixed(1)} ★` : '—'}
                      </td>
                    )}
                    {visibleColumns.userRatingCount && (
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                        {place.userRatingCount !== null
                          ? place.userRatingCount.toLocaleString()
                          : '—'}
                      </td>
                    )}
                    {visibleColumns.address && (
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                        <div className="truncate max-w-[240px]" title={place.address}>
                          {place.address || '—'}
                        </div>
                      </td>
                    )}
                    {visibleColumns.phone && (
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {place.phone || '—'}
                      </td>
                    )}
                    {visibleColumns.website && (
                      <td
                        className="py-2.5 px-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {place.website ? (
                          <a
                            href={place.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline truncate max-w-[140px]"
                          >
                            <span className="truncate">
                              {place.website.replace(/^https?:\/\//, '')}
                            </span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    )}
                    {visibleColumns.coordinates && (
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-500 whitespace-nowrap">
                        {place.lat.toFixed(4)}, {place.lng.toFixed(4)}
                      </td>
                    )}
                    <td
                      className="py-2.5 px-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onInspectDetails(place)}
                        className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Spreadsheet Footer & Pagination */}
      <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2 font-mono tabular-nums">
          <span>
            Showing {filteredAndSortedPlaces.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
            {Math.min(safePage * pageSize, filteredAndSortedPlaces.length)} of{' '}
            {filteredAndSortedPlaces.length} results
          </span>
          {selectedCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-blue-600 dark:text-blue-400 font-semibold">
                {selectedCount} selected
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="p-1 rounded border border-slate-200 dark:border-slate-800 disabled:opacity-40 hover:bg-white dark:hover:bg-slate-900 cursor-pointer"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono tabular-nums">
            Page {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="p-1 rounded border border-slate-200 dark:border-slate-800 disabled:opacity-40 hover:bg-white dark:hover:bg-slate-900 cursor-pointer"
            aria-label="Next page"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
