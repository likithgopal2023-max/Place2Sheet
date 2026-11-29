import React, { useState, useEffect } from 'react';
import {
  X,
  Sparkles,
  FileSpreadsheet,
  Download,
  ShieldCheck,
  ExternalLink,
  Phone,
  Globe,
  MapPin,
  Star,
  FolderPlus,
  Send,
  Check,
} from 'lucide-react';
import { AIAnalysisResult, PlaceRecord } from '../types';

// 1. Export / Create Spreadsheet Modal
interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  places: PlaceRecord[];
  defaultTitle: string;
}

const EXPORTABLE_FIELDS = [
  { key: 'name', label: 'Business Name', description: 'Localized display name returned by Places API' },
  { key: 'category', label: 'Category', description: 'Primary business classification' },
  { key: 'address', label: 'Address', description: 'Formatted street address' },
  { key: 'rating', label: 'Rating', description: 'Aggregate user star rating (1.0–5.0)' },
  { key: 'userRatingCount', label: 'Rating Count', description: 'Total number of user ratings' },
  { key: 'phone', label: 'Phone', description: 'National phone number if returned' },
  { key: 'website', label: 'Website', description: 'Official business website URI' },
  { key: 'coordinates', label: 'Location Coordinates', description: 'Latitude and Longitude (session use)' },
  { key: 'googleMapsUri', label: 'Google Maps Link', description: 'Direct attribution link to Google Maps' },
  { key: 'id', label: 'Place ID', description: 'Permitted Google Place identifier for reference' },
];

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  places,
  defaultTitle,
}) => {
  const [selectedFields, setSelectedFields] = useState<Record<string, boolean>>({
    name: true,
    category: true,
    address: true,
    rating: true,
    userRatingCount: true,
    phone: true,
    website: true,
    coordinates: true,
    googleMapsUri: true,
    id: true,
  });
  const [format, setFormat] = useState<'csv' | 'tsv'>('csv');
  const [title, setTitle] = useState(defaultTitle || 'Place2Sheet_Research');
  const [exporting, setExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  // Automatically update filename whenever the user's search query/location changes or modal opens
  useEffect(() => {
    if (defaultTitle) {
      setTitle(defaultTitle);
    }
  }, [defaultTitle, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setExportSuccess(null);
    }
  }, [isOpen, defaultTitle]);

  if (!isOpen) return null;

  const previewFilename = `${(title || defaultTitle || 'Place2Sheet_Export')
    .replace(/\.(csv|tsv)$/i, '')
    .replace(/[^a-zA-Z0-9_\-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '') || 'Place2Sheet_Export'}.${format}`;

  const handleGenerateSpreadsheet = async () => {
    setExporting(true);
    setExportSuccess(null);
    try {
      const activeFields = Object.keys(selectedFields).filter((k) => selectedFields[k]);
      const response = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          places,
          fields: activeFields,
          format,
          title: title.trim() || defaultTitle || 'Place2Sheet_Export',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Export failed.');
      }

      const mimeType =
        format === 'tsv'
          ? 'text/tab-separated-values;charset=utf-8;'
          : 'text/csv;charset=utf-8;';
      const blob = new Blob([data.content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = data.filename || previewFilename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setExportSuccess(
        `Generated ${data.filename || previewFilename} with ${data.rowCount} rows (${activeFields.length} columns).`
      );
    } catch (err: unknown) {
      console.error('Export error:', err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-lg w-full p-6 shadow-xl">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
              Create Spreadsheet
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Spreadsheet Filename (Auto-named from search)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg font-mono"
              />
              <p className="text-[11px] text-slate-500 mt-1 font-mono truncate">
                File: {previewFilename}
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                File Format
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as 'csv' | 'tsv')}
                className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer"
              >
                <option value="csv">CSV (.csv)</option>
                <option value="tsv">Excel / Sheets TSV (.tsv)</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Choose Available Fields ({places.length} rows ready)
              </span>
              <button
                type="button"
                onClick={() => {
                  const allOn = Object.values(selectedFields).every(Boolean);
                  const next: Record<string, boolean> = {};
                  EXPORTABLE_FIELDS.forEach((f) => {
                    next[f.key] = !allOn;
                  });
                  next.name = true;
                  setSelectedFields(next);
                }}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Toggle All
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
              {EXPORTABLE_FIELDS.map((field) => (
                <label
                  key={field.key}
                  className="flex items-start gap-2 text-xs p-1.5 rounded hover:bg-white dark:hover:bg-slate-900 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(selectedFields[field.key])}
                    onChange={() =>
                      setSelectedFields((prev) => ({
                        ...prev,
                        [field.key]: !prev[field.key],
                      }))
                    }
                    className="mt-0.5 rounded border-slate-300 text-blue-600"
                  />
                  <div>
                    <p className="font-medium text-slate-800 dark:text-slate-200">
                      {field.label}
                    </p>
                    <p className="text-[11px] text-slate-500">{field.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Google Maps Platform Policy Explanation Box */}
          <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>Google Maps Platform Export &amp; Caching Compliance</span>
            </div>
            <p>
              Only fields actually returned by the official Places API (New) in your active session are included. Unpermitted bulk fields (such as raw third-party customer review text, photo binaries, or scraped HTML attributes) are excluded in compliance with Google Maps Platform Service Specific Terms.
            </p>
          </div>

          {exportSuccess && (
            <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 rounded-lg text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{exportSuccess}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              disabled={exporting || places.length === 0}
              onClick={handleGenerateSpreadsheet}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{exporting ? 'Generating...' : 'Generate Spreadsheet'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// 2. Ask AI Smart Filtering & Analysis Drawer
interface AiAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  analysis: AIAnalysisResult | null;
  isAnalyzing: boolean;
  onAskQuestion: (question: string) => void;
}

export const AiAssistantDrawer: React.FC<AiAssistantDrawerProps> = ({
  isOpen,
  onClose,
  analysis,
  isAnalyzing,
  onAskQuestion,
}) => {
  const [question, setQuestion] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    onAskQuestion(question.trim());
    setQuestion('');
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display">
              Ask AI · Smart Filtering &amp; Analysis
            </h3>
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            AI-generated analysis grounded strictly in the current returned dataset
          </p>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Quick Prompt Suggestions */}
        <div>
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Try an AI filter or dataset question:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {[
              'Show me only the highly rated places.',
              'Sort these by rating.',
              'Show places with websites.',
              'Which locations appear most relevant to my search?',
            ].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => onAskQuestion(prompt)}
                className="text-left text-xs px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
              >
                “{prompt}”
              </button>
            ))}
          </div>
        </div>

        {isAnalyzing ? (
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 animate-pulse">
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-full" />
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-4/5" />
          </div>
        ) : analysis ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900">
              <div className="flex items-center justify-between text-[11px] text-blue-700 dark:text-blue-300 font-semibold mb-1.5">
                <span>AI-Generated Dataset Summary</span>
                <span className="font-mono tabular-nums">
                  {analysis.stats.totalCount} places
                </span>
              </div>
              <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                {analysis.summary}
              </p>
            </div>

            {analysis.aiAnswer && (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] font-semibold text-slate-500 mb-1">
                  AI Response (Grounded in Active Results)
                </p>
                <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                  {analysis.aiAnswer}
                </p>
              </div>
            )}

            <div>
              <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">
                Top Observations
              </h4>
              <ul className="space-y-2">
                {analysis.observations.map((obs, i) => (
                  <li
                    key={i}
                    className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    {obs}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask AI to filter, sort, or summarize..."
            className="flex-1 px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-600"
          />
          <button
            type="submit"
            disabled={isAnalyzing || !question.trim()}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Ask</span>
          </button>
        </div>
      </form>
    </div>
  );
};

// 3. Save to Workspace Modal
interface AddToWorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPlaces: PlaceRecord[];
  defaultQuery: string;
  defaultLocation: string;
  aiSummary: string;
  onSaveWorkspace: (payload: { name: string; notes: string }) => Promise<void>;
}

export const AddToWorkspaceModal: React.FC<AddToWorkspaceModalProps> = ({
  isOpen,
  onClose,
  selectedPlaces,
  defaultLocation,
  defaultQuery,
  onSaveWorkspace,
}) => {
  const [name, setName] = useState(
    `${defaultLocation.split(',')[0].trim()} ${defaultQuery || 'Location'} Research`
  );
  const [notes, setNotes] = useState(
    `Shortlisted ${selectedPlaces.length} places for outreach and territory evaluation.`
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName(`${defaultLocation.split(',')[0].trim()} ${defaultQuery || 'Location'} Research`);
      setNotes(`Shortlisted ${selectedPlaces.length} places for outreach and territory evaluation.`);
    }
  }, [isOpen, defaultLocation, defaultQuery, selectedPlaces.length]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveWorkspace({ name, notes });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-6 shadow-xl">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <FolderPlus className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display">
              Create Research Workspace
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Workspace Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Koramangala Restaurant Research"
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Research Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
            />
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs text-slate-600 dark:text-slate-400">
            <p className="font-medium text-slate-800 dark:text-slate-200 mb-1">
              {selectedPlaces.length} Selected Places Included
            </p>
            <p className="text-[11px]">
              Stores permitted Google Place IDs, search parameters, and your custom notes in Firestore.
            </p>
          </div>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              {saving ? 'Saving Workspace...' : 'Save Workspace'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// 4. Compare Selected Places Modal
export const ComparePlacesModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  places: PlaceRecord[];
}> = ({ isOpen, onClose, places }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-4xl w-full p-6 shadow-xl max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display">
            Side-by-Side Place Comparison ({places.length} selected)
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-auto flex-1">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 px-3 font-medium">Business Name</th>
                <th className="py-2 px-3 font-medium">Category</th>
                <th className="py-2 px-3 font-medium text-right">Rating</th>
                <th className="py-2 px-3 font-medium text-right">Reviews</th>
                <th className="py-2 px-3 font-medium">Phone</th>
                <th className="py-2 px-3 font-medium">Website</th>
                <th className="py-2 px-3 font-medium">Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {places.map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">
                    {p.name}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{p.category}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-amber-600 font-semibold">
                    {p.rating ? `${p.rating.toFixed(1)} ★` : '—'}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                    {p.userRatingCount ?? '—'}
                  </td>
                  <td className="py-2.5 px-3 font-mono">{p.phone || '—'}</td>
                  <td className="py-2.5 px-3">
                    {p.website ? (
                      <a
                        href={p.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        Visit
                      </a>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-slate-500 max-w-xs truncate">{p.address}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// 5. Place Details Modal
export const PlaceDetailsModal: React.FC<{
  place: PlaceRecord | null;
  onClose: () => void;
  isChecked: boolean;
  onToggleCheck: (id: string) => void;
}> = ({ place, onClose, isChecked, onToggleCheck }) => {
  if (!place) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mb-1">
              {place.category} · {place.isDemo ? 'Demo Mode Sample' : 'Google Places API'}
            </p>
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
              {place.name}
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300 mb-6">
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span>{place.address}</span>
          </div>
          {place.rating !== null && (
            <div className="flex items-center gap-2.5">
              <Star className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="font-mono tabular-nums font-semibold">
                {place.rating.toFixed(1)} ★ ({place.userRatingCount ?? 0} user ratings)
              </span>
            </div>
          )}
          {place.phone && (
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="font-mono">{place.phone}</span>
            </div>
          )}
          {place.website && (
            <div className="flex items-center gap-2.5">
              <Globe className="w-4 h-4 text-slate-400 shrink-0" />
              <a
                href={place.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 dark:text-blue-400 hover:underline truncate"
              >
                {place.website}
              </a>
            </div>
          )}
          <div className="pt-2 text-[11px] font-mono text-slate-500">
            Coordinates: {place.lat.toFixed(5)}, {place.lng.toFixed(5)} · ID: {place.id}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => onToggleCheck(place.id)}
            className="px-3.5 py-2 text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            {isChecked ? 'Remove from Selection' : 'Add to Selection'}
          </button>
          {place.googleMapsUri && (
            <a
              href={place.googleMapsUri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

// 6. 3-Step First-Time Onboarding Modal
export const OnboardingModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onPickExample: (query: string) => void;
}> = ({ isOpen, onClose, onPickExample }) => {
  const [step, setStep] = useState(1);

  if (!isOpen) return null;

  const examples = [
    'Find cafés in Indiranagar',
    'Find gyms near Whitefield',
    'Find hospitals near Electronic City',
    'Find restaurants in Koramangala',
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-lg w-full p-6 shadow-xl">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
          <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
            Welcome to Place2Sheet · Step {step} of 3
          </span>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-5">
          {[
            { num: 1, title: '1. Search', desc: 'Ask in natural language' },
            { num: 2, title: '2. Explore', desc: 'Sync map & spreadsheet' },
            { num: 3, title: '3. Organize', desc: 'Filter, analyze & export' },
          ].map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => setStep(s.num)}
              className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                step === s.num
                  ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/40'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <p className="text-xs font-bold text-slate-900 dark:text-white">{s.title}</p>
              <p className="text-[11px] text-slate-500">{s.desc}</p>
            </button>
          ))}
        </div>

        <div className="mb-6">
          <h3 className="text-base font-bold text-slate-900 dark:text-white font-display mb-1">
            What would you like to find?
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            Click any example below to populate the search box and run your first search:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {examples.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  onPickExample(ex);
                  onClose();
                }}
                className="p-2.5 text-left text-xs font-medium bg-slate-50 dark:bg-slate-950 hover:border-blue-500 border border-slate-200 dark:border-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                “{ex}”
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            Skip tour
          </button>
          <button
            type="button"
            onClick={() => {
              if (step < 3) setStep(step + 1);
              else onClose();
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
          >
            {step < 3 ? 'Next Step' : 'Start your first search'}
          </button>
        </div>
      </div>
    </div>
  );
};
