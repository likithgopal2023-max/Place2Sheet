import React from 'react';
import {
  Search,
  MapPin,
  Table2,
  SlidersHorizontal,
  FileSpreadsheet,
  ArrowRight,
  Star,
  Check,
  Sparkles,
  Sun,
  Moon,
  ExternalLink,
} from 'lucide-react';
import { AppRoute } from '../types';

interface LandingPageProps {
  onNavigate: (route: AppRoute) => void;
  onStartDemoWithQuery: (query: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const USE_CASES = [
  {
    index: '01',
    title: 'Sales Research',
    outcome: 'Build territories of verified local merchants with rating counts, websites, and phone contact availability.',
  },
  {
    index: '02',
    title: 'Local Market Research',
    outcome: 'Evaluate neighborhood saturation and customer rating distributions before launching new services.',
  },
  {
    index: '03',
    title: 'Real Estate Research',
    outcome: 'Analyze surrounding commercial amenities, healthcare access, and transit corridors around candidate sites.',
  },
  {
    index: '04',
    title: 'Restaurant Discovery',
    outcome: 'Compare dining hubs by minimum rating thresholds, review volume, and cuisine specialization.',
  },
  {
    index: '05',
    title: 'Travel Planning',
    outcome: 'Curate structured itineraries of accommodations, specialty cafés, and landmarks within defined radii.',
  },
  {
    index: '06',
    title: 'Competitor Research',
    outcome: 'Benchmark nearby competitors by user rating velocity and geographic clustering along high streets.',
  },
  {
    index: '07',
    title: 'Event Planning',
    outcome: 'Locate venues, catering partners, and logistics services within a strict distance of your event center.',
  },
  {
    index: '08',
    title: 'Business Expansion',
    outcome: 'Identify underserved commercial zones by cross-referencing category density across city neighborhoods.',
  },
  {
    index: '09',
    title: 'Location Analysis',
    outcome: 'Transform raw geospatial queries into clean, policy-compliant CSV and spreadsheet tables.',
  },
];

const AI_FEATURES = [
  {
    title: 'Natural Language Search',
    description:
      'Type conversational requests like "Find highly rated vegetarian restaurants in Koramangala" and convert them into valid Google Places API parameters.',
  },
  {
    title: 'Smart Filters',
    description:
      'Ask the assistant to narrow results by minimum rating, review count, category, or contact availability without building complex rules.',
  },
  {
    title: 'AI Categorization',
    description:
      'Automatically map user intent to official Google Places Table A primary types (`restaurant`, `cafe`, `gym`, `hospital`, `car_repair`).',
  },
  {
    title: 'Duplicate Detection',
    description:
      'Deduplicate overlapping search results by canonical Google Place ID when aggregating multi-query research workspaces.',
  },
  {
    title: 'Location Insights',
    description:
      'Surface street-level concentration corridors and rating averages calculated strictly from the active returned dataset.',
  },
  {
    title: 'Search Summaries',
    description:
      'Receive immediate, non-hallucinated executive observations summarizing total places found, average ratings, and website coverage.',
  },
  {
    title: 'Custom Search Queries',
    description:
      'Inspect and refine every AI-interpreted parameter (Text Search vs. Nearby Search, radius in meters, minimum rating) prior to execution.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigate,
  onStartDemoWithQuery,
  darkMode,
  onToggleDarkMode,
}) => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Bar Contract: 3 Zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-8 px-6 py-4">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 font-display"
          >
            Place2Sheet
          </a>

          {/* Zone 2: 4 concise single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#how-it-works"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#use-cases"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Use Cases
            </a>
            <a
              href="#ai-features"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              AI Features
            </a>
            <a
              href="#pricing"
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Pricing
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start Searching
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800">
        {/* Subtle map coordinate grid background */}
        <div
          className="absolute inset-0 opacity-35 dark:opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(148, 163, 184, 0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.16) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        <div className="max-w-7xl mx-auto px-6 pt-14 pb-20 relative">
          {/* Theme & Quick Access Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10 pb-4 border-b border-slate-200/70 dark:border-slate-800/70 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span>Search Places. Organize Data. Discover Opportunities.</span>
              <span aria-hidden="true">·</span>
              <span>Official Google Maps Platform &amp; Gemini API</span>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => onNavigate('login')}
                className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-medium whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In
              </button>
              <span aria-hidden="true">·</span>
              <button
                onClick={onToggleDarkMode}
                className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-medium whitespace-nowrap shrink-0 cursor-pointer"
                aria-label="Toggle color theme"
              >
                {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{darkMode ? 'Light Theme' : 'Dark Theme'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            {/* Left Column: Core Proposition */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-3 tracking-wide">
                AI-Powered Location Intelligence Platform
              </p>
              <h1
                className="font-display font-bold tracking-tight text-slate-900 dark:text-white mb-5"
                style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)', lineHeight: 1.12, textWrap: 'balance' }}
              >
                Turn Local Search Into Structured Business Intelligence
              </h1>
              <p className="text-base md:text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-4 max-w-xl">
                Search places with natural language, explore results on a map, organize them intelligently, and build structured location-based workflows.
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 max-w-xl">
                Place2Sheet turns location-based searches into structured research workflows using AI and Google Maps Platform.
              </p>

              <div className="flex flex-wrap items-center gap-3 mb-8">
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Start Searching</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>See How It Works</span>
                </a>
                <button
                  onClick={() =>
                    onStartDemoWithQuery('Find highly rated cafés in Koramangala Bangalore.')
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore Demo</span>
                </button>
              </div>

              {/* Interactive Sample Query Triggers */}
              <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-2.5">
                  Try an instant natural-language query in the workspace:
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Find highly rated cafés in Koramangala Bangalore.',
                    'Find vegetarian restaurants in Koramangala.',
                    'Find gyms within 5 km of Whitefield.',
                  ].map((sample) => (
                    <button
                      key={sample}
                      onClick={() => onStartDemoWithQuery(sample)}
                      className="text-left text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 hover:border-blue-500 dark:hover:border-blue-500 border border-slate-200 dark:border-slate-800 rounded-md px-3 py-1.5 transition-colors cursor-pointer"
                    >
                      “{sample}”
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Place2Sheet Dashboard Preview */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
                {/* Preview Window Header */}
                <div className="flex items-center justify-between px-4 py-3 bg-slate-100/80 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs">
                  <div className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                    <span>Place2Sheet Workspace Preview</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-500 dark:text-slate-400">Koramangala, Bengaluru</span>
                  </div>
                  <button
                    onClick={() =>
                      onStartDemoWithQuery('Find highly rated cafés in Koramangala Bangalore.')
                    }
                    className="text-blue-600 dark:text-blue-400 font-medium hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Open Live Workspace →
                  </button>
                </div>

                {/* Natural Language Search Bar inside Preview */}
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
                  <div className="flex items-center justify-between gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 truncate">
                      <Search className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="truncate">
                        “Find highly rated cafés in Koramangala Bangalore.”
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        onStartDemoWithQuery('Find highly rated cafés in Koramangala Bangalore.')
                      }
                      className="px-2.5 py-1 text-xs font-medium text-white bg-blue-600 rounded whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Run Search
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-2.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-700 dark:text-slate-300">Gemini Interpreted:</span>
                    <span>Category: Cafés</span>
                    <span aria-hidden="true">·</span>
                    <span>Location: Koramangala</span>
                    <span aria-hidden="true">·</span>
                    <span>Rating ≥ 4.0 ★</span>
                  </div>
                </div>

                {/* Split Map + Table Preview */}
                <div className="grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
                  {/* Map Visual Slot */}
                  <div className="sm:col-span-5 relative min-h-[210px] bg-slate-900 overflow-hidden">
                    <img
                      src="/src/assets/images/hero_location_intelligence_1795947774687.jpg"
                      alt="Urban location intelligence map view of commercial district"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent p-3.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-xs text-white/90">
                        <span className="font-mono tabular-nums">12.9352° N, 77.6245° E</span>
                        <span className="font-mono tabular-nums">Radius: 3.0 km</span>
                      </div>

                      {/* Simulated Interactive Map Pins */}
                      <div className="my-auto flex items-center justify-around py-4">
                        <div className="bg-blue-600 text-white text-xs font-mono px-2 py-1 rounded shadow-md flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          <span>4.8 ★</span>
                        </div>
                        <div className="bg-slate-900/90 text-white border border-white/20 text-xs font-mono px-2 py-1 rounded shadow-md flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-blue-400" />
                          <span>4.6 ★</span>
                        </div>
                      </div>

                      <div className="text-xs text-slate-200">
                        <p className="font-medium text-white">100 Feet Rd Corridor</p>
                        <p className="text-slate-300">4 matching cafés in active bounds</p>
                      </div>
                    </div>
                  </div>

                  {/* Spreadsheet Results Table Preview */}
                  <div className="sm:col-span-7 p-3.5 flex flex-col justify-between bg-white dark:bg-slate-900">
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pb-2 mb-2 border-b border-slate-200 dark:border-slate-800">
                        <span className="font-medium text-slate-800 dark:text-slate-200">Structured Results</span>
                        <span className="font-mono tabular-nums">Avg 4.65 ★ · 3 Selected</span>
                      </div>
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="text-xs text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800">
                            <th className="py-1.5 font-medium">Business Name</th>
                            <th className="py-1.5 font-medium text-right">Rating</th>
                            <th className="py-1.5 font-medium text-right">Reviews</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-xs">
                          <tr>
                            <td className="py-2 pr-2 font-medium text-slate-800 dark:text-slate-200 truncate max-w-[140px]">
                              Araku Craft Roastery
                            </td>
                            <td className="py-2 text-right font-mono tabular-nums text-amber-600 dark:text-amber-400">
                              4.8 ★
                            </td>
                            <td className="py-2 text-right font-mono tabular-nums text-slate-500">
                              642
                            </td>
                          </tr>
                          <tr>
                            <td className="py-2 pr-2 font-medium text-slate-800 dark:text-slate-200 truncate max-w-[140px]">
                              Monsoon Bean Atelier
                            </td>
                            <td className="py-2 text-right font-mono tabular-nums text-amber-600 dark:text-amber-400">
                              4.6 ★
                            </td>
                            <td className="py-2 text-right font-mono tabular-nums text-slate-500">
                              418
                            </td>
                          </tr>
                          <tr>
                            <td className="py-2 pr-2 font-medium text-slate-800 dark:text-slate-200 truncate max-w-[140px]">
                              Banyan Courtyard Brews
                            </td>
                            <td className="py-2 text-right font-mono tabular-nums text-amber-600 dark:text-amber-400">
                              4.5 ★
                            </td>
                            <td className="py-2 text-right font-mono tabular-nums text-slate-500">
                              289
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Preview Footer AI Insight & Export */}
                    <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-500 dark:text-slate-400 truncate">
                        AI Summary: Concentrated along 80 Ft &amp; 100 Ft Rd
                      </span>
                      <button
                        onClick={() => onNavigate('dashboard')}
                        className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-medium whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                        <span>Export CSV</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">
              5-Stage Workflow Architecture
            </p>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-display mb-3">
              From a simple question to structured intelligence.
            </h2>
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300">
              Every query passes through Gemini natural-language interpretation, official Google Places API (New) retrieval, interactive map-table synchronization, and policy-compliant spreadsheet export.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {[
              {
                step: '01. Describe what you need',
                detail: 'Type a natural prompt such as "Find highly rated cafés around Indiranagar."',
                icon: Search,
              },
              {
                step: '02. AI understands request',
                detail: 'Gemini converts your prompt into structured Places API parameters (category, location, radius, rating).',
                icon: Sparkles,
              },
              {
                step: '03. Explore on Map & Table',
                detail: 'Inspect permitted Places API results with synchronized markers and a configurable spreadsheet grid.',
                icon: MapPin,
              },
              {
                step: '04. Organize & Filter',
                detail: 'Sort, multi-select, ask AI to filter the dataset, and save selections into dedicated workspaces.',
                icon: SlidersHorizontal,
              },
              {
                step: '05. Export / Use',
                detail: 'Choose permitted fields and generate clean CSV or TSV spreadsheets aligned with Google API policies.',
                icon: FileSpreadsheet,
              },
            ].map((item) => {
              const IconComponent = item.icon;
              return (
                <div
                  key={item.step}
                  className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col justify-between"
                >
                  <div>
                    <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                      {item.step}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Use Cases Section (Asymmetric Grid + Editorial Photography) */}
      <section id="use-cases" className="py-20 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch mb-12">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">
                Industry Workflows
              </p>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-display mb-4">
                Your map. Your research. Your workflow.
              </h2>
              <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                Whether you are evaluating retail storefronts in Bengaluru, building a local B2B partner list, or comparing healthcare accessibility across neighborhoods, Place2Sheet structures permitted Google Places data into actionable tables.
              </p>
              <div className="flex flex-wrap items-center gap-6 text-xs text-slate-500 dark:text-slate-400">
                <span>Official Places API (New) Field Masks</span>
                <span aria-hidden="true">·</span>
                <span>Zero HTML Scraping</span>
                <span aria-hidden="true">·</span>
                <span>Transparent Attribution</span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[240px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 relative bg-slate-900">
                <img
                  src="/src/assets/images/usecase_market_research_1795947774764.jpg"
                  alt="Specialty coffee shop and retail storefront in a modern commercial district"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-5 flex flex-col justify-end">
                  <p className="text-xs text-slate-300 mb-1">Field Research Example</p>
                  <p className="text-sm font-semibold text-white">
                    Evaluating Specialty Café &amp; Retail Density Across High-Footfall Corridors
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 9 Use Case Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {USE_CASES.map((uc) => (
              <div
                key={uc.index}
                className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                  {uc.index}. {uc.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
                  {uc.outcome}
                </p>
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  Open template in workspace →
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Features + Claim-to-Proof Testimonial Section */}
      <section id="ai-features" className="py-20 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">
              Grounded Gemini Intelligence
            </p>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-display mb-3">
              Ask naturally. Search intelligently.
            </h2>
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300">
              Gemini interprets natural queries into valid search parameters and summarizes only the actual fields returned by the API—never inventing listings or unverified metrics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
            {AI_FEATURES.map((feat, idx) => (
              <div
                key={feat.title}
                className={`p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl ${
                  idx === 0 ? 'lg:col-span-2' : ''
                }`}
              >
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                  0{idx + 1}. {feat.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feat.description}
                </p>
              </div>
            ))}
          </div>

          {/* Attributable Proof / Testimonial Card adjacent to AI capability claims */}
          <div className="p-6 md:p-8 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              <img
                src="/src/assets/images/avatar_growth_director_1795947775461.jpg"
                alt="Ananya Rao, Director of Market Expansion at Southern Retail Group"
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-full object-cover border border-slate-200 dark:border-slate-800 shrink-0"
              />
              <div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed max-w-2xl mb-2">
                  “Before Place2Sheet, our regional expansion team spent 6 hours per neighborhood manually copying location details into spreadsheets. Using Gemini query parsing with Places API tables cut our site-selection research cycle to 25 minutes per corridor across 14 Bengaluru micro-markets.”
                </p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-900 dark:text-white">Ananya Rao</span>
                  <span aria-hidden="true">·</span>
                  <span>Director of Market Expansion, Southern Retail Group</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-blue-600 dark:text-blue-400">
                    -88% Research Turnaround Time
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Launch Workspace
            </button>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">
              Transparent Application Tiers
            </p>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-display mb-3">
              Predictable workspace plans built for responsible API usage.
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Application plans govern workspace features and monthly query budgets. Actual Google Maps Platform API billing is usage-dependent and governed by official Google Cloud SKUs—we never promise unlimited scraping.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                tier: 'Free',
                audience: 'For individual exploration & evaluation',
                price: '₹0',
                cadence: '/month',
                limit: '50 application searches / month',
                features: [
                  'Natural language search & configuration',
                  'Interactive Google Maps & results table',
                  'Basic rating & category filters',
                  'Demo Mode & session CSV export',
                ],
                cta: 'Start Free',
                highlighted: false,
              },
              {
                tier: 'Pro',
                audience: 'For analysts & growth operators',
                price: '₹399',
                cadence: '/month',
                limit: '500 application searches / month',
                features: [
                  'Advanced Gemini dataset analysis & Q&A',
                  'Unlimited saved search configurations',
                  'Multi-workspace research notes & compare',
                  'Configurable CSV & TSV spreadsheet workflows',
                ],
                cta: 'Start with Pro',
                highlighted: true,
              },
              {
                tier: 'Business',
                audience: 'For market expansion & operations teams',
                price: '₹999',
                cadence: '/month',
                limit: '2,500 application searches / month',
                features: [
                  'Shared team research workspaces',
                  'Admin usage & system health console',
                  'Custom field-mask cost optimization controls',
                  'Priority rate limits & compliance audit logs',
                ],
                cta: 'Choose Business',
                highlighted: false,
              },
            ].map((plan) => (
              <div
                key={plan.tier}
                className={`p-6 rounded-xl border flex flex-col justify-between ${
                  plan.highlighted
                    ? 'bg-white dark:bg-slate-900 border-blue-600 dark:border-blue-500 shadow-sm'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white font-display">
                      {plan.tier}
                    </h3>
                    {plan.highlighted && (
                      <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
                    {plan.audience}
                  </p>
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      {plan.price}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {plan.cadence}
                    </span>
                  </div>
                  <p className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 pb-5 mb-5 border-b border-slate-200 dark:border-slate-800">
                    {plan.limit}
                  </p>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                        <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => onNavigate('dashboard')}
                  className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    plan.highlighted
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white'
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="py-12 bg-white dark:bg-slate-950 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-bold text-slate-900 dark:text-white font-display text-sm mb-1">
              Place2Sheet
            </p>
            <p>
              Search places. Organize data. Discover opportunities. Built with official Google Maps Platform APIs &amp; Gemini.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <button
              onClick={() => onNavigate('dashboard')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Dashboard
            </button>
            <button
              onClick={() => onNavigate('pricing')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Pricing
            </button>
            <button
              onClick={() => onNavigate('login')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Sign In
            </button>
            <a
              href="https://cloud.google.com/maps-platform/terms?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
            >
              <span>Google Maps Platform Terms</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
