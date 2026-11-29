/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Search,
  MapPin,
  Bookmark,
  History,
  FolderKanban,
  BarChart3,
  Activity,
  CreditCard,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Moon,
  LogOut,
  User as UserIcon,
  Mic,
  SlidersHorizontal,
  Play,
  LayoutDashboard,
  ChevronDown,
  Menu,
  X,
  FileSpreadsheet,
  HelpCircle,
} from 'lucide-react';
import {
  AIAnalysisResult,
  AIInterpretation,
  AppRoute,
  PlaceRecord,
  SavedSearchRecord,
  SearchHistoryRecord,
  SearchParameters,
  UserProfile,
  WorkspaceRecord,
} from './types';
import { DEMO_PLACES, filterDemoPlaces } from './data/demoPlaces';
import {
  auth,
  db,
  onAuthStateChanged,
  ensureUserProfile,
  signOutUser,
  collection,
  query,
  where,
  onSnapshot,
  handleFirestoreError,
  OperationType,
  createSavedSearchInFirestore,
  deleteSavedSearchFromFirestore,
  logSearchHistoryInFirestore,
  deleteSearchHistoryFromFirestore,
  createWorkspaceInFirestore,
  updateWorkspaceNotesInFirestore,
  deleteWorkspaceFromFirestore,
  incrementUserSearchCount,
  updateUserPlanInFirestore,
  FirebaseUser,
} from './lib/firebase';
import { LandingPage } from './components/LandingPage';
import { AuthView } from './components/AuthView';
import { MapPanel } from './components/MapPanel';
import { ResultsTable } from './components/ResultsTable';
import {
  ExportModal,
  AiAssistantDrawer,
  AddToWorkspaceModal,
  ComparePlacesModal,
  PlaceDetailsModal,
  OnboardingModal,
} from './components/ModalsAndPanels';
import {
  SavedSearchesView,
  SearchHistoryView,
  WorkspacesView,
  InsightsView,
  UsageDashboardView,
  PricingView,
  SettingsView,
  AdminDashboardView,
} from './components/SecondaryViews';

const DEFAULT_LOCATION_COORDS: Record<string, { lat: number; lng: number }> = {
  koramangala: { lat: 12.9352, lng: 77.6245 },
  indiranagar: { lat: 12.9784, lng: 77.6408 },
  whitefield: { lat: 12.9698, lng: 77.7500 },
  'electronic city': { lat: 12.8452, lng: 77.6602 },
  bengaluru: { lat: 12.9716, lng: 77.5946 },
};

function getCoordsForLocation(loc: string): { lat: number; lng: number } {
  const lower = (loc || '').toLowerCase();
  for (const [k, coords] of Object.entries(DEFAULT_LOCATION_COORDS)) {
    if (lower.includes(k)) return coords;
  }
  return { lat: 12.9352, lng: 77.6245 };
}

export default function App() {
  // Theme state synced with document.documentElement.classList ('dark')
  const [darkMode, setDarkMode] = useState<boolean>(false);
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Mandatory Google Maps Platform Quota Defense Banner state (Section 8 Case A)
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  useEffect(() => {
    const handleQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  // Runtime server capability config
  const [mapsApiKey, setMapsApiKey] = useState<string>(
    (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || ''
  );
  const [hasMapsKey, setHasMapsKey] = useState<boolean>(false);
  const [hasGeminiKey, setHasGeminiKey] = useState<boolean>(false);

  // Demo Mode vs Live Mode state
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);

  useEffect(() => {
    fetch('/api/config')
      .then((r) => r.json())
      .then((cfg) => {
        setHasMapsKey(Boolean(cfg.hasMapsKey));
        setHasGeminiKey(Boolean(cfg.hasGeminiKey));
        if (cfg.mapsApiKey) {
          setMapsApiKey(cfg.mapsApiKey);
        }
      })
      .catch(() => {
        // Keep defaults
      });
  }, []);

  // Route & Navigation State
  const [route, setRoute] = useState<AppRoute>('landing');
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileSplitTab, setMobileSplitTab] = useState<'map' | 'results'>('map');

  // Resizable Split View percentage (Desktop Map vs Table width)
  const [mapPanelWidthPct, setMapPanelWidthPct] = useState<number>(42);
  const isResizingRef = useRef<boolean>(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizingRef.current) return;
      const pct = Math.min(65, Math.max(28, (e.clientX / window.innerWidth) * 100));
      setMapPanelWidthPct(Math.round(pct));
    };
    const handleMouseUp = () => {
      isResizingRef.current = false;
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  // Authentication & User Profile State
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    uid: 'demo_user',
    name: 'Likith Gopal',
    email: 'likith.gopal2023@gmail.com',
    plan: 'Pro',
    searchesThisMonth: 4,
    createdAt: new Date().toISOString(),
  });

  // Saved Searches, History & Workspaces (Firestore when signed in + local fallback)
  const [savedSearches, setSavedSearches] = useState<SavedSearchRecord[]>([
    {
      id: 'preset_ind_cafes',
      userId: 'demo_user',
      name: 'High-rated cafés in Indiranagar',
      query: 'cafés',
      location: 'Indiranagar, Bengaluru',
      searchType: 'text',
      radius: 3000,
      minRating: 4.0,
      category: 'cafe',
      openNow: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'preset_kor_veg',
      userId: 'demo_user',
      name: 'Koramangala Vegetarian Dining',
      query: 'vegetarian restaurants',
      location: 'Koramangala, Bengaluru',
      searchType: 'text',
      radius: 3000,
      minRating: 4.0,
      category: 'restaurant',
      openNow: false,
      createdAt: new Date().toISOString(),
    },
  ]);
  const [searchHistory, setSearchHistory] = useState<SearchHistoryRecord[]>([
    {
      id: 'hist_sample_1',
      userId: 'demo_user',
      query: 'Gyms in Whitefield',
      location: 'Whitefield, Bengaluru',
      resultCount: 3,
      mode: 'demo',
      createdAt: new Date().toISOString(),
    },
  ]);
  const [workspaces, setWorkspaces] = useState<WorkspaceRecord[]>([
    {
      id: 'ws_sample_1',
      userId: 'demo_user',
      name: 'Koramangala Restaurant & Café Research',
      query: 'highly rated cafés and vegetarian restaurants',
      location: 'Koramangala, Bengaluru',
      notes: 'Comparing 80 Feet Road vs 100 Feet Road high-footfall specialty coffee and dining locations.',
      aiSummary:
        'High concentration of 4.5+ ★ cafés and vegetarian kitchens along 80 Feet Road and 100 Feet Road in 4th and 5th Block Koramangala.',
      placeIds: ['demo_kor_cafe_01', 'demo_kor_cafe_02', 'demo_kor_rest_01'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ]);

  // Listen to Firebase Auth state and attach Firestore listeners when verified user is signed in
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const profile = await ensureUserProfile(user);
          setUserProfile(profile);
        } catch (err) {
          console.error('Error loading user profile:', err);
        }
      }
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;

    const savedQ = query(
      collection(db, 'savedSearches'),
      where('userId', '==', firebaseUser.uid)
    );
    const unsubSaved = onSnapshot(
      savedQ,
      (snap) => {
        const items: SavedSearchRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: data.userId,
            name: data.name,
            query: data.query,
            location: data.location,
            searchType: data.searchType || 'text',
            radius: data.radius || 3000,
            minRating: data.minRating || 0,
            category: data.category || 'restaurant',
            openNow: Boolean(data.openNow),
            createdAt: data.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
          };
        });
        if (items.length > 0) setSavedSearches(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'savedSearches')
    );

    const histQ = query(
      collection(db, 'searchHistory'),
      where('userId', '==', firebaseUser.uid)
    );
    const unsubHist = onSnapshot(
      histQ,
      (snap) => {
        const items: SearchHistoryRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: data.userId,
            query: data.query,
            location: data.location,
            resultCount: data.resultCount || 0,
            mode: data.mode || 'demo',
            createdAt: data.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
          };
        });
        if (items.length > 0) setSearchHistory(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'searchHistory')
    );

    const wsQ = query(
      collection(db, 'workspaces'),
      where('userId', '==', firebaseUser.uid)
    );
    const unsubWs = onSnapshot(
      wsQ,
      (snap) => {
        const items: WorkspaceRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: data.userId,
            name: data.name,
            query: data.query,
            location: data.location,
            notes: data.notes || '',
            aiSummary: data.aiSummary || '',
            placeIds: Array.isArray(data.placeIds) ? data.placeIds : [],
            createdAt: data.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
            updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
          };
        });
        if (items.length > 0) setWorkspaces(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'workspaces')
    );

    return () => {
      unsubSaved();
      unsubHist();
      unsubWs();
    };
  }, [firebaseUser]);

  // Natural Language Search & Configuration State
  const [naturalInput, setNaturalInput] = useState<string>(
    'Find highly rated cafés in Koramangala Bangalore.'
  );
  const [lastSubmittedPrompt, setLastSubmittedPrompt] = useState<string>(
    'Find highly rated cafés in Koramangala Bangalore.'
  );
  const [isInterpreting, setIsInterpreting] = useState<boolean>(false);
  const [interpretedBanner, setInterpretedBanner] = useState<AIInterpretation | null>({
    query: 'cafes and coffee shops',
    location: 'Koramangala, Bengaluru',
    searchType: 'text',
    radius: 3000,
    minRating: 4.0,
    category: 'cafe',
    openNow: false,
    explanation:
      'Converted natural language request into a Text Search for "cafes and coffee shops" in Koramangala, Bengaluru with minimum rating 4.0.',
  });
  const [showConfigPanel, setShowConfigPanel] = useState<boolean>(true);
  const [searchParams, setSearchParams] = useState<SearchParameters>({
    query: 'cafes and coffee shops',
    location: 'Koramangala, Bengaluru',
    searchType: 'text',
    radius: 3000,
    minRating: 4.0,
    category: 'cafe',
    openNow: false,
  });

  // Search Results, Map & Table Synchronization State
  const [places, setPlaces] = useState<PlaceRecord[]>(() =>
    filterDemoPlaces({
      query: 'cafes',
      location: 'Koramangala',
      minRating: 4.0,
      category: 'cafe',
    })
  );
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>({
    lat: 12.9352,
    lng: 77.6245,
  });
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [checkedPlaceIds, setCheckedPlaceIds] = useState<Record<string, boolean>>({});

  // Table client-side filters (also controlled by Ask AI)
  const [tableFilterText, setTableFilterText] = useState<string>('');
  const [minRatingFilter, setMinRatingFilter] = useState<number>(0);
  const [onlyWithWebsite, setOnlyWithWebsite] = useState<boolean>(false);
  const [onlyWithPhone, setOnlyWithPhone] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'rating' | 'userRatingCount' | 'name'>('rating');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // AI Summary & Assistant State
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  // Modals & Drawers State
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState<boolean>(false);
  const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = useState<boolean>(false);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState<boolean>(false);
  const [inspectedPlace, setInspectedPlace] = useState<PlaceRecord | null>(null);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setStatusToast(msg);
    setTimeout(() => {
      setStatusToast((prev) => (prev === msg ? null : prev));
    }, 4000);
  }, []);

  // Run AI analysis on a dataset
  const triggerAiAnalysis = useCallback(
    async (
      dataset: PlaceRecord[],
      params: SearchParameters,
      userQuestion?: string
    ) => {
      setIsAnalyzing(true);
      try {
        const res = await fetch('/api/ai/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: params.query,
            location: params.location,
            places: dataset,
            userQuestion,
          }),
        });
        const data: AIAnalysisResult = await res.json();
        if (res.ok) {
          setAiAnalysis(data);
          // Apply AI-suggested table filters when user asks AI to filter/sort
          if (userQuestion && data.suggestedFilters) {
            const sf = data.suggestedFilters;
            if (typeof sf.minRating === 'number' && sf.minRating > 0) {
              setMinRatingFilter(sf.minRating);
            }
            if (sf.sortBy && ['rating', 'userRatingCount', 'name'].includes(sf.sortBy)) {
              setSortBy(sf.sortBy as 'rating' | 'userRatingCount' | 'name');
              setSortOrder(sf.sortOrder === 'asc' ? 'asc' : 'desc');
            }
            if (typeof sf.onlyWithWebsite === 'boolean' && sf.onlyWithWebsite) {
              setOnlyWithWebsite(true);
            }
            if (typeof sf.onlyWithPhone === 'boolean' && sf.onlyWithPhone) {
              setOnlyWithPhone(true);
            }
          }
        }
      } catch (err) {
        console.error('AI analysis error:', err);
      } finally {
        setIsAnalyzing(false);
      }
    },
    []
  );

  // Trigger initial summary on mount
  useEffect(() => {
    triggerAiAnalysis(places, searchParams);
  }, []);

  // Step 1: Interpret natural-language query via Gemini (/api/ai/interpret)
  const handleInterpretNaturalQuery = async (e?: React.FormEvent, customPrompt?: string) => {
    if (e) e.preventDefault();
    const promptToUse = (customPrompt ?? naturalInput).trim();
    if (!promptToUse) {
      setSearchError('Please provide a valid search and location.');
      return;
    }

    setIsInterpreting(true);
    setSearchError(null);
    try {
      const res = await fetch('/api/ai/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptToUse }),
      });
      const data: AIInterpretation = await res.json();
      if (!res.ok) {
        setSearchError(data.explanation || 'Please provide a valid search and location.');
        return;
      }
      const nextParams: SearchParameters = {
        query: data.query,
        location: data.location,
        searchType: data.searchType,
        radius: data.radius,
        minRating: data.minRating,
        category: data.category,
        openNow: data.openNow,
      };
      setInterpretedBanner(data);
      setSearchParams(nextParams);
      setLastSubmittedPrompt(promptToUse);
      setShowConfigPanel(true);

      // Immediately execute the search so the user sees smooth end-to-end flow
      await executePlacesSearch(nextParams);
    } catch {
      setSearchError('Something went wrong. Please try again.');
    } finally {
      setIsInterpreting(false);
    }
  };

  // Step 2: Execute Search (Demo Mode or Live Google Places API New)
  const executePlacesSearch = async (paramsToRun: SearchParameters = searchParams) => {
    setIsSearching(true);
    setSearchError(null);
    setSelectedPlaceId(null);
    setCheckedPlaceIds({});

    try {
      let returnedPlaces: PlaceRecord[] = [];
      let resolvedCenter = getCoordsForLocation(paramsToRun.location);

      if (isDemoMode) {
        //Clearly labeled Demo Mode dataset
        returnedPlaces = filterDemoPlaces({
          query: paramsToRun.query,
          location: paramsToRun.location,
          minRating: paramsToRun.minRating,
          category: paramsToRun.category,
        });
        if (returnedPlaces.length > 0) {
          resolvedCenter = { lat: returnedPlaces[0].lat, lng: returnedPlaces[0].lng };
        }
      } else {
        // Live Mode: Prefer browser Google Maps JavaScript SDK Places Library (New) when available
        // to respect HTTP referrer restrictions on browser keys, falling back to /api/search server proxy
        const gMaps = (window as any).google?.maps;
        let usedBrowserSdk = false;

        if (gMaps?.importLibrary) {
          try {
            const placesLib = await gMaps.importLibrary('places');
            const PlaceClass = placesLib?.Place;
            if (PlaceClass && typeof PlaceClass.searchByText === 'function') {
              usedBrowserSdk = true;
              const fields = [
                'id',
                'displayName',
                'formattedAddress',
                'location',
                'rating',
                'userRatingCount',
                'primaryType',
                'primaryTypeDisplayName',
                'nationalPhoneNumber',
                'websiteUri',
                'businessStatus',
                'googleMapsUri',
                'priceLevel',
              ];

              let sdkPlaces: any[] = [];
              if (paramsToRun.searchType === 'nearby' && typeof PlaceClass.searchNearby === 'function') {
                const resp = await PlaceClass.searchNearby({
                  fields,
                  locationRestriction: {
                    center: resolvedCenter,
                    radius: Math.min(50000, Math.max(500, paramsToRun.radius)),
                  },
                  includedPrimaryTypes: paramsToRun.category ? [paramsToRun.category] : ['restaurant'],
                  maxResultCount: 20,
                });
                sdkPlaces = resp?.places || [];
              } else {
                const textQuery = paramsToRun.location
                  ? `${paramsToRun.query} in ${paramsToRun.location}`
                  : paramsToRun.query;
                const reqObj: Record<string, any> = {
                  textQuery,
                  fields,
                  maxResultCount: 20,
                  locationBias: {
                    center: resolvedCenter,
                    radius: Math.min(50000, Math.max(500, paramsToRun.radius)),
                  },
                };
                if (paramsToRun.minRating > 0) {
                  reqObj.minRating = Math.round(paramsToRun.minRating * 2) / 2;
                }
                if (paramsToRun.openNow) {
                  reqObj.isOpenNow = true;
                }
                const resp = await PlaceClass.searchByText(reqObj);
                sdkPlaces = resp?.places || [];
              }

              returnedPlaces = sdkPlaces.map((p: any) => {
                const latVal =
                  typeof p.location?.lat === 'function'
                    ? p.location.lat()
                    : p.location?.lat ?? resolvedCenter.lat;
                const lngVal =
                  typeof p.location?.lng === 'function'
                    ? p.location.lng()
                    : p.location?.lng ?? resolvedCenter.lng;
                return {
                  id: p.id || '',
                  name: p.displayName || 'Unnamed Place',
                  category: p.primaryTypeDisplayName || p.primaryType || paramsToRun.category || 'Business',
                  primaryType: p.primaryType || paramsToRun.category || 'establishment',
                  address: p.formattedAddress || '',
                  lat: latVal,
                  lng: lngVal,
                  rating: typeof p.rating === 'number' ? p.rating : null,
                  userRatingCount: typeof p.userRatingCount === 'number' ? p.userRatingCount : null,
                  phone: p.nationalPhoneNumber || null,
                  website: p.websiteURI || p.websiteUri || null,
                  businessStatus: p.businessStatus || 'OPERATIONAL',
                  googleMapsUri:
                    p.googleMapsURI ||
                    p.googleMapsUri ||
                    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.displayName || '')}&query_place_id=${encodeURIComponent(p.id || '')}`,
                  priceLevel: p.priceLevel || null,
                  isDemo: false,
                };
              });
            }
          } catch (sdkErr: unknown) {
            const sdkMsg = sdkErr instanceof Error ? sdkErr.message : String(sdkErr);
            if (
              sdkMsg.includes('RESOURCE_EXHAUSTED') ||
              sdkMsg.includes('OVER_QUERY_LIMIT') ||
              sdkMsg.includes('QuotaExceededError')
            ) {
              window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
              setSearchError(
                "Search is temporarily unavailable because the application's API usage limit has been reached."
              );
              return;
            }
            // Fall through to /api/search proxy if browser SDK was not initialized yet
            usedBrowserSdk = false;
          }
        }

        if (!usedBrowserSdk) {
          const response = await fetch('/api/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(paramsToRun),
          });
          const data = await response.json();

          if (response.status === 429 || data.error === 'RESOURCE_EXHAUSTED') {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
            setSearchError(
              "Search is temporarily unavailable because the application's API usage limit has been reached."
            );
            return;
          }

          if (!response.ok) {
            setSearchError(
              data.message || "Google Maps integration isn't configured yet."
            );
            return;
          }

          returnedPlaces = Array.isArray(data.places) ? data.places : [];
          if (data.center) {
            resolvedCenter = data.center;
          }
        }
      }

      setPlaces(returnedPlaces);
      setMapCenter(resolvedCenter);

      // Update usage counter and log search history
      setUserProfile((prev) => ({
        ...prev,
        searchesThisMonth: prev.searchesThisMonth + 1,
      }));

      const newHistItem: SearchHistoryRecord = {
        id: `hist_${Date.now()}`,
        userId: firebaseUser?.uid || userProfile.uid,
        query: paramsToRun.query,
        location: paramsToRun.location,
        resultCount: returnedPlaces.length,
        mode: isDemoMode ? 'demo' : 'live',
        createdAt: new Date().toISOString(),
      };
      setSearchHistory((prev) => [newHistItem, ...prev]);

      if (firebaseUser && firebaseUser.emailVerified) {
        incrementUserSearchCount(firebaseUser.uid).catch(() => {});
        logSearchHistoryInFirestore(firebaseUser.uid, {
          query: paramsToRun.query,
          location: paramsToRun.location,
          resultCount: returnedPlaces.length,
          mode: isDemoMode ? 'demo' : 'live',
        }).catch(() => {});
      }

      // Generate grounded AI search summary
      triggerAiAnalysis(returnedPlaces, paramsToRun);
    } catch {
      setSearchError('Something went wrong. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  // Voice input support if Web Speech API is available
  const handleVoiceInput = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast('Voice input is not supported in this browser environment.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setNaturalInput(transcript);
        handleInterpretNaturalQuery(undefined, transcript);
      }
    };
    recognition.start();
    showToast('Listening for your place search query...');
  };

  // Save current search configuration
  const handleSaveSearchConfig = async () => {
    const label = `${searchParams.query} in ${searchParams.location.split(',')[0]}`;
    const newRecord: SavedSearchRecord = {
      id: `saved_${Date.now()}`,
      userId: firebaseUser?.uid || userProfile.uid,
      name: label,
      ...searchParams,
      createdAt: new Date().toISOString(),
    };
    setSavedSearches((prev) => [newRecord, ...prev]);
    if (firebaseUser && firebaseUser.emailVerified) {
      await createSavedSearchInFirestore(firebaseUser.uid, label, searchParams);
    }
    showToast(`Saved search configuration: "${label}"`);
  };

  // Selection helpers
  const selectedPlacesList = places.filter((p) => checkedPlaceIds[p.id]);
  const placesForExport = selectedPlacesList.length > 0 ? selectedPlacesList : places;

  // Dynamic export filename automatically derived from what the user searched
  const dynamicExportTitle = (() => {
    const trimmedNatural = naturalInput.trim();
    const hasUnrunNaturalEdit =
      trimmedNatural.length > 0 && trimmedNatural !== lastSubmittedPrompt.trim();

    if (hasUnrunNaturalEdit) {
      const cleanedPrompt = trimmedNatural
        .replace(/^(?:find|show\s+me|show|search\s+for|search|looking\s+for|list|get)\s+/i, '')
        .replace(/[.?!]+$/g, '')
        .trim();
      const slug = cleanedPrompt
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]+/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_|_$/g, '');
      if (slug) return slug;
    }

    const rawQuery = (searchParams.query || searchParams.category || 'places')
      .replace(/^(?:find|show\s+me|show|search\s+for|search|looking\s+for|list|get)\s+/i, '')
      .replace(/[.?!]+$/g, '')
      .trim();
    const primaryLocation = (searchParams.location || '').split(',')[0].trim();

    const combined =
      primaryLocation && !rawQuery.toLowerCase().includes(primaryLocation.toLowerCase())
        ? `${rawQuery}_${primaryLocation}`
        : rawQuery;

    const slug = combined
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');

    return slug || 'Place2Sheet_Export';
  })();

  // Render Landing or Auth pages when on those routes
  if (route === 'landing') {
    return (
      <>
        {gmpQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}
        <LandingPage
          onNavigate={setRoute}
          onStartDemoWithQuery={(q) => {
            setNaturalInput(q);
            setRoute('dashboard');
            handleInterpretNaturalQuery(undefined, q);
          }}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
        />
      </>
    );
  }

  if (route === 'login' || route === 'signup' || route === 'forgot-password') {
    return (
      <AuthView
        mode={route}
        onNavigate={setRoute}
        onAuthenticated={() => {
          setRoute('dashboard');
          setIsOnboardingOpen(true);
        }}
        onContinueAsGuestDemo={(name, email) => {
          setUserProfile((prev) => ({
            ...prev,
            name: name || prev.name,
            email: email || prev.email,
          }));
          setRoute('dashboard');
          setIsOnboardingOpen(true);
        }}
      />
    );
  }

  const sidebarItems: Array<{ id: AppRoute; label: string; icon: React.ComponentType<any> }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'search', label: 'New Search', icon: Search },
    { id: 'saved-searches', label: 'Saved Searches', icon: Bookmark },
    { id: 'history', label: 'Search History', icon: History },
    { id: 'workspaces', label: 'Workspaces', icon: FolderKanban },
    { id: 'insights', label: 'Insights', icon: BarChart3 },
    { id: 'usage', label: 'Usage', icon: Activity },
    { id: 'pricing', label: 'Pricing', icon: CreditCard },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'admin', label: 'Admin', icon: ShieldCheck },
  ];

  const isMainSearchWorkspace = route === 'dashboard' || route === 'search';

  return (
    <div className="min-h-screen h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      {/* Required Google Maps Platform Quota Defense Banner (Tier 1 & Tier 2) */}
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm shrink-0">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Top Demo Mode / Live Mode Banner */}
      <div className="bg-slate-900 text-slate-100 px-4 py-1.5 text-xs flex flex-wrap items-center justify-between gap-2 shrink-0 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-white">
            {isDemoMode ? 'Demo Mode' : 'Live Mode (Google Maps Platform API)'}
          </span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <span className="text-slate-300 text-[11px]">
            {isDemoMode
              ? 'Displaying clearly-labeled fictional sample businesses for Koramangala, Indiranagar, Whitefield & Electronic City.'
              : 'Querying real-time Google Places API (New) with official attribution.'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Demo Mode / Live Mode Segmented Toggle */}
          <div className="inline-flex items-center bg-slate-800 p-0.5 rounded-md border border-slate-700">
            <button
              type="button"
              onClick={() => {
                setIsDemoMode(true);
                const demoRes = filterDemoPlaces({
                  query: searchParams.query,
                  location: searchParams.location,
                  minRating: searchParams.minRating,
                  category: searchParams.category,
                });
                setPlaces(demoRes);
                setSearchError(null);
              }}
              className={`px-2.5 py-0.5 text-[11px] font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                isDemoMode ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              Demo Mode
            </button>
            <button
              type="button"
              onClick={() => {
                setIsDemoMode(false);
                if (!hasMapsKey && !mapsApiKey) {
                  setSearchError("Google Maps integration isn't configured yet.");
                } else {
                  setSearchError(null);
                }
              }}
              className={`px-2.5 py-0.5 text-[11px] font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                !isDemoMode ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Live Mode
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsOnboardingOpen(true)}
            className="text-slate-300 hover:text-white inline-flex items-center gap-1 text-[11px] cursor-pointer whitespace-nowrap"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Quick Tour</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {statusToast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 dark:bg-blue-600 text-white text-xs font-medium px-4 py-2.5 rounded-lg shadow-lg border border-slate-700">
          {statusToast}
        </div>
      )}

      {/* Workspace Body: Sidebar + Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Navigation (240px desktop, drawer on mobile) */}
        <aside
          className={`${
            sidebarMobileOpen ? 'fixed inset-y-0 left-0 z-50 flex' : 'hidden lg:flex'
          } w-60 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex-col justify-between shrink-0`}
        >
          <div>
            {/* Brand Logo Header */}
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setRoute('landing')}
                className="text-lg font-bold tracking-tight text-slate-900 dark:text-white font-display cursor-pointer"
              >
                Place2Sheet
              </button>
              <button
                type="button"
                onClick={() => setSidebarMobileOpen(false)}
                className="lg:hidden text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Navigation Links */}
            <nav className="p-3 space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const isActive = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setRoute(item.id);
                      setSidebarMobileOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom User Profile Menu */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-800 relative">
            <button
              type="button"
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              className="w-full p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {userProfile.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {userProfile.name}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {userProfile.plan} Plan
                  </p>
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

            {profileMenuOpen && (
              <div className="absolute bottom-16 left-3 right-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg p-1.5 z-40 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setRoute('settings');
                    setProfileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Account &amp; Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRoute('usage');
                    setProfileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Usage
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRoute('saved-searches');
                    setProfileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Saved Searches
                </button>
                <div className="my-1 border-t border-slate-200 dark:border-slate-800" />
                <button
                  type="button"
                  onClick={async () => {
                    setProfileMenuOpen(false);
                    await signOutUser().catch(() => {});
                    setRoute('landing');
                  }}
                  className="w-full text-left px-3 py-1.5 rounded text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Main Viewport */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Workspace Top Bar */}
          <header className="px-4 py-2.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarMobileOpen(true)}
                className="lg:hidden p-1.5 rounded-lg border border-slate-200 dark:border-slate-800"
                aria-label="Open menu"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Good morning, {userProfile.name.split(' ')[0]}
                </span>
                <span aria-hidden="true">·</span>
                <span className="hidden sm:inline">What are you looking for today?</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Toggle theme"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={handleSaveSearchConfig}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>Save Search</span>
              </button>
              <button
                type="button"
                onClick={() => setIsExportModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Create Spreadsheet</span>
              </button>
            </div>
          </header>

          {/* Route Switcher */}
          {!isMainSearchWorkspace ? (
            <div className="flex-1 overflow-y-auto">
              {route === 'saved-searches' && (
                <SavedSearchesView
                  savedSearches={savedSearches}
                  onRunSavedSearch={(s) => {
                    const nextP: SearchParameters = {
                      query: s.query,
                      location: s.location,
                      searchType: s.searchType,
                      radius: s.radius,
                      minRating: s.minRating,
                      category: s.category,
                      openNow: s.openNow,
                    };
                    setSearchParams(nextP);
                    const nextPrompt = `Find ${s.query} in ${s.location}`;
                    setNaturalInput(nextPrompt);
                    setLastSubmittedPrompt(nextPrompt);
                    setRoute('dashboard');
                    executePlacesSearch(nextP);
                  }}
                  onDeleteSavedSearch={(id) => {
                    setSavedSearches((prev) => prev.filter((x) => x.id !== id));
                    if (firebaseUser?.emailVerified) {
                      deleteSavedSearchFromFirestore(id).catch(() => {});
                    }
                  }}
                  onSaveCurrentSearch={handleSaveSearchConfig}
                />
              )}
              {route === 'history' && (
                <SearchHistoryView
                  history={searchHistory}
                  onRunHistoryItem={(h) => {
                    const qText = `Find ${h.query} in ${h.location}`;
                    setNaturalInput(qText);
                    setRoute('dashboard');
                    handleInterpretNaturalQuery(undefined, qText);
                  }}
                  onDeleteHistoryItem={(id) => {
                    setSearchHistory((prev) => prev.filter((x) => x.id !== id));
                    if (firebaseUser?.emailVerified) {
                      deleteSearchHistoryFromFirestore(id).catch(() => {});
                    }
                  }}
                />
              )}
              {route === 'workspaces' && (
                <WorkspacesView
                  workspaces={workspaces}
                  allKnownPlaces={[...DEMO_PLACES, ...places]}
                  onUpdateWorkspace={async (id, notes, summary) => {
                    setWorkspaces((prev) =>
                      prev.map((w) =>
                        w.id === id ? { ...w, notes, aiSummary: summary } : w
                      )
                    );
                    if (firebaseUser?.emailVerified) {
                      await updateWorkspaceNotesInFirestore(id, notes, summary);
                    }
                  }}
                  onDeleteWorkspace={async (id) => {
                    setWorkspaces((prev) => prev.filter((w) => w.id !== id));
                    if (firebaseUser?.emailVerified) {
                      await deleteWorkspaceFromFirestore(id);
                    }
                  }}
                  onOpenWorkspaceInSearch={(ws) => {
                    const nextChecked: Record<string, boolean> = {};
                    ws.placeIds.forEach((pid) => {
                      nextChecked[pid] = true;
                    });
                    setCheckedPlaceIds(nextChecked);
                    setRoute('dashboard');
                  }}
                  onNavigate={setRoute}
                />
              )}
              {route === 'insights' && (
                <InsightsView
                  places={places}
                  analysis={aiAnalysis}
                  searchParams={searchParams}
                  onRefreshAnalysis={() => triggerAiAnalysis(places, searchParams)}
                />
              )}
              {route === 'usage' && (
                <UsageDashboardView
                  userProfile={userProfile}
                  historyCount={searchHistory.length}
                  savedCount={savedSearches.length}
                  workspaceCount={workspaces.length}
                  onNavigate={setRoute}
                />
              )}
              {route === 'pricing' && (
                <PricingView
                  currentPlan={userProfile.plan}
                  onChangePlan={(plan) => {
                    setUserProfile((prev) => ({ ...prev, plan }));
                    if (firebaseUser?.emailVerified) {
                      updateUserPlanInFirestore(firebaseUser.uid, plan).catch(() => {});
                    }
                    showToast(`Switched active subscription tier to ${plan}.`);
                  }}
                />
              )}
              {route === 'settings' && (
                <SettingsView
                  userProfile={userProfile}
                  darkMode={darkMode}
                  onToggleDarkMode={() => setDarkMode(!darkMode)}
                  hasMapsKey={hasMapsKey || Boolean(mapsApiKey)}
                  hasGeminiKey={hasGeminiKey}
                  isAdmin={userProfile.email === 'likith.gopal2023@gmail.com'}
                />
              )}
              {route === 'admin' && (
                <AdminDashboardView
                  userProfile={userProfile}
                  historyCount={searchHistory.length}
                  savedCount={savedSearches.length}
                  workspaceCount={workspaces.length}
                  hasMapsKey={hasMapsKey || Boolean(mapsApiKey)}
                  hasGeminiKey={hasGeminiKey}
                />
              )}
            </div>
          ) : (
            /* Main Dashboard: Natural Language Search + Configuration + AI Summary + Split Map/Table */
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Top Search & Configuration Strip */}
              <div className="p-3.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0">
                {/* Large AI Natural Language Search Box */}
                <form
                  onSubmit={(e) => handleInterpretNaturalQuery(e)}
                  className="flex flex-wrap sm:flex-nowrap items-center gap-2"
                >
                  <div className="relative flex-1 min-w-[240px]">
                    <Search className="w-4 h-4 text-blue-600 absolute left-3.5 top-2.5" />
                    <input
                      type="text"
                      value={naturalInput}
                      onChange={(e) => setNaturalInput(e.target.value)}
                      placeholder="Find highly rated gyms within 5 km of Whitefield..."
                      className="w-full pl-10 pr-10 py-2 text-xs md:text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                    <button
                      type="button"
                      onClick={handleVoiceInput}
                      title="Voice Search"
                      aria-label="Voice Search"
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-blue-600 cursor-pointer"
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={isInterpreting || isSearching}
                    className="px-4 py-2 text-xs md:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {isInterpreting ? 'Interpreting...' : isSearching ? 'Searching...' : 'Search'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowConfigPanel(!showConfigPanel)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Configure</span>
                  </button>
                </form>

                {/* Quick Prompt Examples */}
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                  <span>Examples:</span>
                  {[
                    'Find highly rated cafés in Koramangala Bangalore.',
                    'Find vegetarian restaurants in Koramangala.',
                    'Find automobile service centers within 5 km of Electronic City.',
                    'Find gyms near Whitefield.',
                  ].map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => {
                        setNaturalInput(ex);
                        handleInterpretNaturalQuery(undefined, ex);
                      }}
                      className="hover:text-blue-600 dark:hover:text-blue-400 hover:underline cursor-pointer"
                    >
                      “{ex}”
                    </button>
                  ))}
                </div>

                {/* AI Interpreted & Search Configuration Panel */}
                {showConfigPanel && (
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5">
                    {interpretedBanner && (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs pb-2 border-b border-slate-200/70 dark:border-slate-800/70">
                        <div className="flex flex-wrap items-center gap-2 text-slate-600 dark:text-slate-300">
                          <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span className="font-semibold text-slate-900 dark:text-white">
                            AI understood:
                          </span>
                          <span>Category: {searchParams.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>Location: {searchParams.location}</span>
                          <span aria-hidden="true">·</span>
                          <span>Search intent: {searchParams.query}</span>
                        </div>
                        <span className="text-[11px] text-slate-400">
                          Edit any parameter below and click Run Search
                        </span>
                      </div>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 items-end text-xs">
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          What are you looking for?
                        </label>
                        <input
                          type="text"
                          value={searchParams.query}
                          onChange={(e) => {
                            setSearchParams({ ...searchParams, query: e.target.value });
                            setLastSubmittedPrompt(naturalInput);
                          }}
                          className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Location
                        </label>
                        <input
                          type="text"
                          value={searchParams.location}
                          onChange={(e) => {
                            setSearchParams({ ...searchParams, location: e.target.value });
                            setLastSubmittedPrompt(naturalInput);
                          }}
                          className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Search Type
                        </label>
                        <select
                          value={searchParams.searchType}
                          onChange={(e) =>
                            setSearchParams({
                              ...searchParams,
                              searchType: e.target.value as 'text' | 'nearby',
                            })
                          }
                          className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md cursor-pointer"
                        >
                          <option value="text">Text Search</option>
                          <option value="nearby">Nearby Search</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Radius (meters)
                        </label>
                        <input
                          type="number"
                          min={500}
                          max={50000}
                          step={500}
                          value={searchParams.radius}
                          onChange={(e) =>
                            setSearchParams({
                              ...searchParams,
                              radius: Number(e.target.value) || 3000,
                            })
                          }
                          className="w-full px-2.5 py-1.5 font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Minimum Rating
                        </label>
                        <select
                          value={searchParams.minRating}
                          onChange={(e) =>
                            setSearchParams({
                              ...searchParams,
                              minRating: Number(e.target.value),
                            })
                          }
                          className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md cursor-pointer"
                        >
                          <option value={0}>Any Rating</option>
                          <option value={3.5}>3.5 ★ &amp; above</option>
                          <option value={4.0}>4.0 ★ &amp; above</option>
                          <option value={4.5}>4.5 ★ &amp; above</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => executePlacesSearch(searchParams)}
                          disabled={isSearching}
                          className="w-full py-1.5 px-3 bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white font-semibold rounded-md inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Play className="w-3 h-3" />
                          <span>Run Search</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Concise AI Search Summary Bar */}
                {aiAnalysis && places.length > 0 && (
                  <div className="px-3 py-2 rounded-lg bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/70 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2 text-slate-700 dark:text-slate-200">
                      <span className="font-semibold text-blue-800 dark:text-blue-300">
                        Search Summary ({places.length} places found):
                      </span>
                      <span>{aiAnalysis.summary}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsAiDrawerOpen(true)}
                      className="text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer whitespace-nowrap"
                    >
                      View Top Observations →
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile MAP / RESULTS Switcher Tabs */}
              <div className="flex lg:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileSplitTab('map')}
                  className={`flex-1 py-2.5 text-center border-b-2 cursor-pointer ${
                    mobileSplitTab === 'map'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-slate-500'
                  }`}
                >
                  MAP ({places.length})
                </button>
                <button
                  type="button"
                  onClick={() => setMobileSplitTab('results')}
                  className={`flex-1 py-2.5 text-center border-b-2 cursor-pointer ${
                    mobileSplitTab === 'results'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-slate-500'
                  }`}
                >
                  RESULTS ({places.length})
                </button>
              </div>

              {/* Desktop Resizable Map + Table Split View / Mobile Tab View */}
              <div className="flex-1 flex overflow-hidden relative">
                {/* Left Panel: Interactive Map */}
                <div
                  style={{ width: `${mapPanelWidthPct}%` }}
                  className={`${
                    mobileSplitTab === 'map' ? 'flex w-full' : 'hidden'
                  } lg:flex flex-col h-full border-r border-slate-200 dark:border-slate-800`}
                >
                  <MapPanel
                    places={places}
                    selectedPlaceId={selectedPlaceId}
                    onSelectPlace={(id) => setSelectedPlaceId(id)}
                    checkedPlaceIds={checkedPlaceIds}
                    onToggleCheckPlace={(id) =>
                      setCheckedPlaceIds((prev) => ({ ...prev, [id]: !prev[id] }))
                    }
                    center={mapCenter}
                    radius={searchParams.radius}
                    isDemoMode={isDemoMode}
                    mapsApiKey={mapsApiKey}
                    onInspectDetails={(p) => setInspectedPlace(p)}
                  />
                </div>

                {/* Desktop Drag Resizer Handle */}
                <div
                  onMouseDown={() => {
                    isResizingRef.current = true;
                  }}
                  title="Drag to resize Map and Table panels"
                  className="hidden lg:flex w-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-blue-500 cursor-col-resize items-center justify-center transition-colors shrink-0"
                />

                {/* Right Panel: Spreadsheet Results Table */}
                <div
                  className={`${
                    mobileSplitTab === 'results' ? 'flex w-full' : 'hidden'
                  } lg:flex flex-1 flex-col h-full min-w-0`}
                >
                  <ResultsTable
                    places={places}
                    isLoading={isSearching}
                    error={searchError}
                    selectedPlaceId={selectedPlaceId}
                    onSelectPlace={(id) => setSelectedPlaceId(id)}
                    checkedPlaceIds={checkedPlaceIds}
                    onToggleCheckPlace={(id) =>
                      setCheckedPlaceIds((prev) => ({ ...prev, [id]: !prev[id] }))
                    }
                    onSelectAllPlaces={(ids) => {
                      const next: Record<string, boolean> = {};
                      ids.forEach((id) => {
                        next[id] = true;
                      });
                      setCheckedPlaceIds(next);
                    }}
                    onClearSelection={() => setCheckedPlaceIds({})}
                    onOpenExportModal={() => setIsExportModalOpen(true)}
                    onOpenWorkspaceModal={() => setIsWorkspaceModalOpen(true)}
                    onOpenCompareModal={() => setIsCompareModalOpen(true)}
                    onOpenAiPanel={() => setIsAiDrawerOpen(true)}
                    onInspectDetails={(p) => setInspectedPlace(p)}
                    tableFilterText={tableFilterText}
                    onChangeTableFilterText={setTableFilterText}
                    minRatingFilter={minRatingFilter}
                    onChangeMinRatingFilter={setMinRatingFilter}
                    onlyWithWebsite={onlyWithWebsite}
                    onChangeOnlyWithWebsite={setOnlyWithWebsite}
                    onlyWithPhone={onlyWithPhone}
                    onChangeOnlyWithPhone={setOnlyWithPhone}
                    sortBy={sortBy}
                    sortOrder={sortOrder}
                    onChangeSort={(f, o) => {
                      setSortBy(f);
                      setSortOrder(o);
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals & Drawers */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        places={placesForExport}
        defaultTitle={dynamicExportTitle}
      />

      <AiAssistantDrawer
        isOpen={isAiDrawerOpen}
        onClose={() => setIsAiDrawerOpen(false)}
        analysis={aiAnalysis}
        isAnalyzing={isAnalyzing}
        onAskQuestion={(q) => triggerAiAnalysis(places, searchParams, q)}
      />

      <AddToWorkspaceModal
        isOpen={isWorkspaceModalOpen}
        onClose={() => setIsWorkspaceModalOpen(false)}
        selectedPlaces={selectedPlacesList}
        defaultQuery={searchParams.query}
        defaultLocation={searchParams.location}
        aiSummary={aiAnalysis?.summary || ''}
        onSaveWorkspace={async ({ name, notes }) => {
          const newWs: WorkspaceRecord = {
            id: `ws_${Date.now()}`,
            userId: firebaseUser?.uid || userProfile.uid,
            name,
            query: searchParams.query,
            location: searchParams.location,
            notes,
            aiSummary: aiAnalysis?.summary || '',
            placeIds: selectedPlacesList.map((p) => p.id),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          setWorkspaces((prev) => [newWs, ...prev]);
          if (firebaseUser?.emailVerified) {
            await createWorkspaceInFirestore(firebaseUser.uid, {
              name,
              query: searchParams.query,
              location: searchParams.location,
              notes,
              aiSummary: aiAnalysis?.summary || '',
              placeIds: selectedPlacesList.map((p) => p.id),
            });
          }
          showToast(`Created workspace "${name}" with ${selectedPlacesList.length} places.`);
        }}
      />

      <ComparePlacesModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        places={selectedPlacesList}
      />

      <PlaceDetailsModal
        place={inspectedPlace}
        onClose={() => setInspectedPlace(null)}
        isChecked={Boolean(inspectedPlace && checkedPlaceIds[inspectedPlace.id])}
        onToggleCheck={(id) =>
          setCheckedPlaceIds((prev) => ({ ...prev, [id]: !prev[id] }))
        }
      />

      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        onPickExample={(ex) => {
          setNaturalInput(ex);
          handleInterpretNaturalQuery(undefined, ex);
        }}
      />
    </div>
  );
}
