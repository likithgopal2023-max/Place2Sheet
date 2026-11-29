import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

// Shared Server-Side Gemini Client Utility (User-Agent: 'aistudio-build' required for telemetry)
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Simple in-memory rate limiter per IP
const rateLimitWindowMs = 60 * 1000;
const maxRequestsPerMinute = 60;
const ipRequestCounts: Record<string, { count: number; resetAt: number }> = {};

function rateLimiter(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || 'local';
  const now = Date.now();
  const entry = ipRequestCounts[ip];
  if (!entry || now > entry.resetAt) {
    ipRequestCounts[ip] = { count: 1, resetAt: now + rateLimitWindowMs };
    return next();
  }
  entry.count += 1;
  if (entry.count > maxRequestsPerMinute) {
    return res.status(429).json({
      error: 'RATE_LIMIT_EXCEEDED',
      message: 'Search is temporarily unavailable because the application rate limit has been reached. Please wait a moment and try again.',
    });
  }
  return next();
}

// Supported Places API (New) Table A categories
const SUPPORTED_CATEGORIES = [
  'restaurant',
  'cafe',
  'gym',
  'hospital',
  'doctor',
  'dentist',
  'pharmacy',
  'car_repair',
  'coworking_space',
  'real_estate_agency',
  'lodging',
  'shopping_mall',
  'supermarket',
  'bank',
  'school',
  'park',
  'bakery',
  'bar',
  'book_store',
  'clothing_store',
  'electronics_store',
];

// Deterministic fallback parser used when Gemini key is absent or as baseline enrichment
function deterministicParseQuery(rawPrompt: string) {
  const lower = rawPrompt.toLowerCase();

  let location = 'Koramangala, Bengaluru';
  const knownLocations = [
    { match: 'koramangala', label: 'Koramangala, Bengaluru' },
    { match: 'indiranagar', label: 'Indiranagar, Bengaluru' },
    { match: 'whitefield', label: 'Whitefield, Bengaluru' },
    { match: 'electronic city', label: 'Electronic City, Bengaluru' },
    { match: 'hsr layout', label: 'HSR Layout, Bengaluru' },
    { match: 'jayanagar', label: 'Jayanagar, Bengaluru' },
    { match: 'mg road', label: 'MG Road, Bengaluru' },
    { match: 'bengaluru', label: 'Bengaluru, Karnataka' },
    { match: 'bangalore', label: 'Bengaluru, Karnataka' },
  ];
  for (const loc of knownLocations) {
    if (lower.includes(loc.match)) {
      location = loc.label;
      break;
    }
  }
  const inNearMatch = rawPrompt.match(/(?:in|near|around|of)\s+([A-Za-z0-9\s,]+?)(?:\s+with|\s+having|\.|$)/i);
  if (inNearMatch && inNearMatch[1] && inNearMatch[1].trim().length >= 3) {
    const candidate = inNearMatch[1].trim();
    if (!knownLocations.some((k) => lower.includes(k.match))) {
      location = candidate;
    }
  }

  let radius = 3000;
  let searchType: 'text' | 'nearby' = 'text';
  const kmMatch = lower.match(/(\d+(?:\.\d+)?)\s*km/);
  const mMatch = lower.match(/(\d+)\s*(?:m|meters)\b/);
  if (kmMatch) {
    radius = Math.min(50000, Math.max(500, Math.round(parseFloat(kmMatch[1]) * 1000)));
    searchType = 'nearby';
  } else if (mMatch) {
    radius = Math.min(50000, Math.max(500, parseInt(mMatch[1], 10)));
    searchType = 'nearby';
  }

  let minRating = 0;
  if (
    lower.includes('highly rated') ||
    lower.includes('high rated') ||
    lower.includes('top rated') ||
    lower.includes('good rating') ||
    lower.includes('best')
  ) {
    minRating = 4.0;
  }
  const explicitRating = lower.match(/(\d(?:\.\d)?)\s*\+?\s*(?:star|rating)/);
  if (explicitRating) {
    minRating = Math.min(5.0, Math.max(0, parseFloat(explicitRating[1])));
  }

  let category = 'restaurant';
  let cleanedSubject = rawPrompt
    .replace(/^(?:find|show\s+me|show|search\s+for|search|looking\s+for|list|get)\s+/i, '')
    .replace(/\b(?:highly\s+rated|high\s+rated|top\s+rated|best|good\s+ratings?)\b/gi, '')
    .replace(/\bwithin\s+\d+(?:\.\d+)?\s*(?:km|m|meters)\s+(?:of|from|around)\s+[A-Za-z0-9\s,]+$/i, '')
    .replace(/\b(?:in|near|around|at)\s+[A-Za-z0-9\s,]+$/i, '')
    .replace(/\bwith\s+good\s+ratings?\b/gi, '')
    .replace(/[.?!]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  let query = cleanedSubject || rawPrompt.trim();

  if (lower.includes('cafe') || lower.includes('café') || lower.includes('coffee')) {
    category = 'cafe';
    if (!cleanedSubject) query = lower.includes('specialty') ? 'specialty coffee cafes' : 'cafes and coffee shops';
  } else if (lower.includes('vegetarian') || lower.includes('veg ')) {
    category = 'restaurant';
    if (!cleanedSubject) query = 'vegetarian restaurants';
  } else if (lower.includes('restaurant') || lower.includes('dining') || lower.includes('food')) {
    category = 'restaurant';
    if (!cleanedSubject) query = 'restaurants';
  } else if (lower.includes('gym') || lower.includes('fitness')) {
    category = 'gym';
    if (!cleanedSubject) query = 'gyms and fitness centers';
  } else if (lower.includes('automobile') || lower.includes('car service') || lower.includes('service center') || lower.includes('mechanic')) {
    category = 'car_repair';
    if (!cleanedSubject) query = 'automobile service centers';
  } else if (lower.includes('hospital') || lower.includes('clinic') || lower.includes('medical') || lower.includes('healthcare')) {
    category = 'hospital';
    if (!cleanedSubject) query = lower.includes('clinic') ? 'medical clinics' : 'hospitals and clinics';
  } else if (lower.includes('dentist') || lower.includes('dental')) {
    category = 'dentist';
  } else if (lower.includes('pharmacy') || lower.includes('chemist')) {
    category = 'pharmacy';
  } else if (lower.includes('bakery') || lower.includes('bakeries')) {
    category = 'bakery';
  } else if (lower.includes('hotel') || lower.includes('lodging') || lower.includes('resort')) {
    category = 'lodging';
  } else if (lower.includes('supermarket') || lower.includes('grocery')) {
    category = 'supermarket';
  } else if (lower.includes('book')) {
    category = 'book_store';
  } else if (lower.includes('coworking') || lower.includes('co-working') || lower.includes('office')) {
    category = 'coworking_space';
    if (!cleanedSubject) query = 'co-working spaces';
  } else if (lower.includes('real estate') || lower.includes('property')) {
    category = 'real_estate_agency';
    if (!cleanedSubject) query = 'real estate agencies';
  }

  const openNow = lower.includes('open now') || lower.includes('currently open');

  return {
    query,
    location,
    searchType,
    radius,
    minRating,
    category,
    openNow,
    explanation: `Converted natural language request into a ${searchType === 'nearby' ? 'Nearby Search' : 'Text Search'} for "${query}" in ${location}${minRating > 0 ? ` with minimum rating ${minRating.toFixed(1)}` : ''}.`,
  };
}

// Known coordinate centers for Bengaluru hubs & major cities for Nearby Search / locationBias
const LOCATION_COORDINATES: Record<string, { lat: number; lng: number }> = {
  koramangala: { lat: 12.9352, lng: 77.6245 },
  indiranagar: { lat: 12.9784, lng: 77.6408 },
  whitefield: { lat: 12.9698, lng: 77.7500 },
  'electronic city': { lat: 12.8452, lng: 77.6602 },
  'hsr layout': { lat: 12.9121, lng: 77.6446 },
  jayanagar: { lat: 12.9308, lng: 77.5838 },
  'mg road': { lat: 12.9756, lng: 77.6066 },
  bengaluru: { lat: 12.9716, lng: 77.5946 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
};

function resolveLocationCoordinates(locationText: string): { lat: number; lng: number } {
  const lower = (locationText || '').toLowerCase();
  for (const [key, coords] of Object.entries(LOCATION_COORDINATES)) {
    if (lower.includes(key)) {
      return coords;
    }
  }
  return { lat: 12.9352, lng: 77.6245 }; // Default to Koramangala, Bengaluru
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // 1. Runtime capability config endpoint (never exposes GEMINI_API_KEY)
  app.get('/api/config', (_req: Request, res: Response) => {
    const mapsKey = process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '';
    const hasMapsKey = Boolean(mapsKey && mapsKey !== 'MY_GOOGLE_MAPS_API_KEY');
    const hasGeminiKey = Boolean(getGeminiClient());
    res.json({
      hasMapsKey,
      hasGeminiKey,
      mapsApiKey: hasMapsKey ? mapsKey : '',
    });
  });

  // 2. POST /api/ai/interpret — Gemini natural language query interpretation
  app.post('/api/ai/interpret', rateLimiter, async (req: Request, res: Response) => {
    try {
      const { prompt } = req.body as { prompt?: string };
      if (!prompt || typeof prompt !== 'string' || prompt.trim().length < 2) {
        return res.status(400).json({
          error: 'INVALID_REQUEST',
          message: 'Please provide a valid natural-language search query.',
        });
      }

      const ai = getGeminiClient();
      if (!ai) {
        // Fallback deterministic parser when GEMINI_API_KEY is not set
        const fallback = deterministicParseQuery(prompt);
        return res.json({
          ...fallback,
          source: 'deterministic_fallback',
        });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Convert this user location search request into structured Google Places API (New) parameters: "${prompt.trim()}"`,
        config: {
          systemInstruction: `You are Place2Sheet's query interpreter for Google Places API (New).
Convert the user's natural-language request into structured search parameters.
Rules:
1. Only output fields supported by Google Places API (New) Text Search / Nearby Search.
2. Do not invent place listings or fake filter parameters.
3. Choose category from valid Google Places primary types such as: ${SUPPORTED_CATEGORIES.join(', ')}.
4. If the user specifies a distance radius (e.g., "within 5 km"), set searchType to "nearby" and radius in meters (between 500 and 50000). Otherwise set searchType to "text" and radius to 3000.
5. If the user asks for "highly rated", "good ratings", "best", or "top rated" without a number, set minRating to 4.0. Otherwise use the requested number (0 to 5 in 0.5 increments).`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              query: {
                type: Type.STRING,
                description: 'Core search keyword or business type (e.g., vegetarian restaurants, cafes, automobile service centers).',
              },
              location: {
                type: Type.STRING,
                description: 'Geographic neighborhood or city (e.g., Koramangala, Bengaluru).',
              },
              searchType: {
                type: Type.STRING,
                description: 'Either "text" for Text Search or "nearby" for radius-based Nearby Search.',
              },
              radius: {
                type: Type.NUMBER,
                description: 'Radius in meters between 500 and 50000.',
              },
              minRating: {
                type: Type.NUMBER,
                description: 'Minimum rating filter (0, 3.0, 3.5, 4.0, 4.5).',
              },
              category: {
                type: Type.STRING,
                description: 'Primary Google Places type identifier (e.g., restaurant, cafe, gym, hospital, car_repair, coworking_space).',
              },
              openNow: {
                type: Type.BOOLEAN,
                description: 'True only if the user explicitly asked for places open right now.',
              },
              explanation: {
                type: Type.STRING,
                description: 'Concise 1-sentence explanation of how the request was structured.',
              },
            },
            required: ['query', 'location', 'searchType', 'radius', 'minRating', 'category', 'openNow', 'explanation'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json({
        query: parsed.query || prompt.trim(),
        location: parsed.location || 'Koramangala, Bengaluru',
        searchType: parsed.searchType === 'nearby' ? 'nearby' : 'text',
        radius: typeof parsed.radius === 'number' ? Math.min(50000, Math.max(500, parsed.radius)) : 3000,
        minRating: typeof parsed.minRating === 'number' ? Math.min(5, Math.max(0, parsed.minRating)) : 0,
        category: parsed.category || 'restaurant',
        openNow: Boolean(parsed.openNow),
        explanation: parsed.explanation || 'Structured parameters extracted by Gemini.',
        source: 'gemini',
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      console.error('Gemini interpret error:', msg);
      // Graceful fallback so user flow is never blocked, while reporting notice
      const fallback = deterministicParseQuery(req.body?.prompt || '');
      return res.json({
        ...fallback,
        source: 'fallback_on_error',
        warning: msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')
          ? 'Gemini API quota reached; used built-in structured parser.'
          : undefined,
      });
    }
  });

  // 3. POST /api/ai/analyze — Gemini grounded dataset analysis & smart filtering
  app.post('/api/ai/analyze', rateLimiter, async (req: Request, res: Response) => {
    try {
      const { query, location, places, userQuestion } = req.body as {
        query?: string;
        location?: string;
        places?: Array<{
          id: string;
          name: string;
          category: string;
          address: string;
          rating?: number | null;
          userRatingCount?: number | null;
          phone?: string | null;
          website?: string | null;
          openNow?: boolean | null;
        }>;
        userQuestion?: string;
      };

      if (!Array.isArray(places)) {
        return res.status(400).json({
          error: 'INVALID_REQUEST',
          message: 'A valid array of places from the current search result set is required.',
        });
      }

      // Compute strictly factual statistics from the actual returned dataset
      const totalCount = places.length;
      const ratedPlaces = places.filter((p) => typeof p.rating === 'number' && p.rating > 0);
      const avgRating =
        ratedPlaces.length > 0
          ? Number((ratedPlaces.reduce((acc, p) => acc + (p.rating || 0), 0) / ratedPlaces.length).toFixed(2))
          : null;
      const highRatedCount = ratedPlaces.filter((p) => (p.rating || 0) >= 4.5).length;
      const withWebsiteCount = places.filter((p) => Boolean(p.website)).length;
      const withPhoneCount = places.filter((p) => Boolean(p.phone)).length;

      const categoryCounts: Record<string, number> = {};
      for (const p of places) {
        const cat = p.category || 'general';
        categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
      }

      const ai = getGeminiClient();
      if (!ai || totalCount === 0) {
        const defaultObservations =
          totalCount === 0
            ? ['No places are currently in the dataset to analyze.']
            : [
                `${totalCount} places found for "${query || 'current search'}" around ${location || 'selected area'}.`,
                avgRating !== null
                  ? `Average rating across ${ratedPlaces.length} rated results is ${avgRating} ★ (${highRatedCount} places rated 4.5 ★ or higher).`
                  : 'Rating metrics are not available for the displayed listings.',
                `${withWebsiteCount} of ${totalCount} businesses include a website link, and ${withPhoneCount} provide a contact phone number.`,
              ];

        // Interpret simple smart filter requests deterministically if no Gemini key
        const lowerQ = (userQuestion || '').toLowerCase();
        const suggestedFilters: {
          minRating?: number | null;
          category?: string | null;
          sortBy?: 'rating' | 'userRatingCount' | 'name' | null;
          sortOrder?: 'asc' | 'desc' | null;
          onlyWithWebsite?: boolean | null;
          onlyWithPhone?: boolean | null;
        } = {};

        if (lowerQ.includes('highly rated') || lowerQ.includes('top rated') || lowerQ.includes('above 4.5')) {
          suggestedFilters.minRating = 4.5;
          suggestedFilters.sortBy = 'rating';
          suggestedFilters.sortOrder = 'desc';
        } else if (lowerQ.includes('sort') && lowerQ.includes('rating')) {
          suggestedFilters.sortBy = 'rating';
          suggestedFilters.sortOrder = 'desc';
        } else if (lowerQ.includes('review') || lowerQ.includes('popular')) {
          suggestedFilters.sortBy = 'userRatingCount';
          suggestedFilters.sortOrder = 'desc';
        } else if (lowerQ.includes('website')) {
          suggestedFilters.onlyWithWebsite = true;
        } else if (lowerQ.includes('phone')) {
          suggestedFilters.onlyWithPhone = true;
        }

        return res.json({
          summary:
            totalCount === 0
              ? 'No places available in the current view.'
              : `Analyzed ${totalCount} returned places in ${location || 'the selected area'}${avgRating ? ` with an average rating of ${avgRating} ★` : ''}.`,
          observations: defaultObservations,
          aiAnswer: userQuestion
            ? `Based strictly on the ${totalCount} currently loaded results: ${defaultObservations.join(' ')}`
            : null,
          suggestedFilters,
          stats: {
            totalCount,
            avgRating,
            highRatedCount,
            withWebsiteCount,
            withPhoneCount,
            categoryCounts,
          },
          isAiGenerated: true,
        });
      }

      // Condense dataset for prompt grounding (only real fields present)
      const datasetPreview = places.slice(0, 30).map((p) => ({
        name: p.name,
        category: p.category,
        address: p.address,
        rating: p.rating ?? null,
        reviews: p.userRatingCount ?? null,
        hasWebsite: Boolean(p.website),
        hasPhone: Boolean(p.phone),
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: JSON.stringify({
          searchContext: { query, location },
          verifiedMetrics: {
            totalCount,
            avgRating,
            highRatedCount,
            withWebsiteCount,
            withPhoneCount,
            categoryCounts,
          },
          userQuestion: userQuestion || 'Summarize this search result set and highlight key patterns.',
          placesSample: datasetPreview,
        }),
        config: {
          systemInstruction: `You are Place2Sheet's Location Intelligence Analyst.
CRITICAL POLICY:
1. Only analyze the exact places and verifiedMetrics provided in the JSON input.
2. NEVER fabricate facts, operating hours, revenue, or details that are not present in the input data.
3. If the user asks to filter or sort (e.g., "Show me only the highly rated places", "Sort these by rating", "Show places with websites"), populate suggestedFilters accordingly so the UI can apply those filters automatically.
4. Keep observations concise, factual, and grounded in street/corridor patterns visible in the address strings and rating statistics.`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: '1-2 sentence executive summary of the current result set.',
              },
              observations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 to 4 factual bullet observations calculated strictly from the available dataset.',
              },
              aiAnswer: {
                type: Type.STRING,
                description: 'Direct response to the userQuestion grounded in the dataset.',
              },
              suggestedFilters: {
                type: Type.OBJECT,
                properties: {
                  minRating: {
                    type: Type.NUMBER,
                    description: 'Minimum rating filter to apply (e.g. 4.0 or 4.5), or 0 if not requested.',
                  },
                  category: {
                    type: Type.STRING,
                    description: 'Specific category string to filter on, or empty string if none.',
                  },
                  sortBy: {
                    type: Type.STRING,
                    description: 'One of "rating", "userRatingCount", "name", or empty string.',
                  },
                  sortOrder: {
                    type: Type.STRING,
                    description: 'Either "desc" or "asc".',
                  },
                  onlyWithWebsite: {
                    type: Type.BOOLEAN,
                    description: 'True if user asked to filter to places that have a website.',
                  },
                  onlyWithPhone: {
                    type: Type.BOOLEAN,
                    description: 'True if user asked to filter to places that have a phone number.',
                  },
                },
              },
            },
            required: ['summary', 'observations', 'aiAnswer', 'suggestedFilters'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json({
        summary: parsed.summary || `Analyzed ${totalCount} places in ${location}.`,
        observations: Array.isArray(parsed.observations) ? parsed.observations : [],
        aiAnswer: parsed.aiAnswer || null,
        suggestedFilters: parsed.suggestedFilters || {},
        stats: {
          totalCount,
          avgRating,
          highRatedCount,
          withWebsiteCount,
          withPhoneCount,
          categoryCounts,
        },
        isAiGenerated: true,
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      console.error('Gemini analyze error:', msg);
      return res.status(500).json({
        error: 'AI_ANALYSIS_ERROR',
        message: 'Unable to complete AI analysis right now. Please try again.',
      });
    }
  });

  // 4. POST /api/search — Official Google Maps Platform Places API (New) Server Endpoint
  app.post('/api/search', rateLimiter, async (req: Request, res: Response) => {
    try {
      const {
        query,
        location,
        searchType = 'text',
        radius = 3000,
        minRating = 0,
        category = '',
        openNow = false,
      } = req.body as {
        query?: string;
        location?: string;
        searchType?: 'text' | 'nearby';
        radius?: number;
        minRating?: number;
        category?: string;
        openNow?: boolean;
      };

      const apiKey = process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY;
      if (!apiKey || apiKey === 'MY_GOOGLE_MAPS_API_KEY') {
        return res.status(400).json({
          error: 'API_KEY_MISSING',
          message: "Google Maps integration isn't configured yet. Switch to Demo Mode or configure a Google Maps Platform key.",
        });
      }

      if (!query && !category) {
        return res.status(400).json({
          error: 'INVALID_REQUEST',
          message: 'Please provide a valid search query and location.',
        });
      }

      const center = resolveLocationCoordinates(location || 'Koramangala, Bengaluru');
      const clampedRadius = Math.min(50000, Math.max(500, Number(radius) || 3000));

      // Explicit X-Goog-FieldMask requesting only permitted fields used by the Place2Sheet table & map
      const fieldMask = [
        'places.id',
        'places.displayName',
        'places.formattedAddress',
        'places.location',
        'places.rating',
        'places.userRatingCount',
        'places.primaryType',
        'places.primaryTypeDisplayName',
        'places.nationalPhoneNumber',
        'places.websiteUri',
        'places.businessStatus',
        'places.googleMapsUri',
        'places.priceLevel',
      ].join(',');

      let endpoint = 'https://places.googleapis.com/v1/places:searchText';
      let bodyPayload: Record<string, unknown> = {};

      if (searchType === 'nearby') {
        endpoint = 'https://places.googleapis.com/v1/places:searchNearby';
        bodyPayload = {
          maxResultCount: 20,
          locationRestriction: {
            circle: {
              center: {
                latitude: center.lat,
                longitude: center.lng,
              },
              radius: clampedRadius,
            },
          },
        };
        if (category && SUPPORTED_CATEGORIES.includes(category)) {
          bodyPayload.includedTypes = [category];
        }
      } else {
        endpoint = 'https://places.googleapis.com/v1/places:searchText';
        const fullTextQuery = location ? `${query || category} in ${location}` : `${query || category}`;
        bodyPayload = {
          textQuery: fullTextQuery,
          pageSize: 20,
          locationBias: {
            circle: {
              center: {
                latitude: center.lat,
                longitude: center.lng,
              },
              radius: clampedRadius,
            },
          },
        };
        if (category && SUPPORTED_CATEGORIES.includes(category)) {
          bodyPayload.includedType = category;
        }
        if (typeof minRating === 'number' && minRating > 0) {
          // Google Places API (New) supports 0.5 increments
          bodyPayload.minRating = Math.round(minRating * 2) / 2;
        }
        if (openNow) {
          bodyPayload.openNow = true;
        }
      }

      const gmpResponse = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': fieldMask,
          'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
        },
        body: JSON.stringify(bodyPayload),
      });

      const rawData = await gmpResponse.json();

      if (!gmpResponse.ok) {
        const errStatus = rawData?.error?.status || '';
        const errMessage = rawData?.error?.message || 'Google Places API request failed.';
        if (gmpResponse.status === 429 || errStatus === 'RESOURCE_EXHAUSTED') {
          return res.status(429).json({
            error: 'RESOURCE_EXHAUSTED',
            message: "Search is temporarily unavailable because the application's API usage limit has been reached.",
          });
        }
        return res.status(gmpResponse.status).json({
          error: errStatus || 'PLACES_API_ERROR',
          message: errMessage,
        });
      }

      const rawPlaces = Array.isArray(rawData?.places) ? rawData.places : [];
      const mappedPlaces = rawPlaces
        .map((p: Record<string, any>) => ({
          id: p.id || '',
          name: p.displayName?.text || 'Unnamed Place',
          category: p.primaryTypeDisplayName?.text || p.primaryType || category || 'business',
          primaryType: p.primaryType || category || 'establishment',
          address: p.formattedAddress || '',
          lat: typeof p.location?.latitude === 'number' ? p.location.latitude : center.lat,
          lng: typeof p.location?.longitude === 'number' ? p.location.longitude : center.lng,
          rating: typeof p.rating === 'number' ? p.rating : null,
          userRatingCount: typeof p.userRatingCount === 'number' ? p.userRatingCount : null,
          phone: p.nationalPhoneNumber || null,
          website: p.websiteUri || null,
          businessStatus: p.businessStatus || 'OPERATIONAL',
          googleMapsUri: p.googleMapsUri || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.displayName?.text || '')}&query_place_id=${encodeURIComponent(p.id || '')}`,
          priceLevel: p.priceLevel || null,
          isDemo: false,
        }))
        .filter((p: { rating: number | null }) => {
          if (searchType === 'nearby' && minRating > 0 && p.rating !== null) {
            return p.rating >= minRating;
          }
          return true;
        });

      return res.json({
        places: mappedPlaces,
        center,
        searchType,
        totalReturned: mappedPlaces.length,
        attribution: 'Powered by Google',
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      console.error('Places search proxy error:', msg);
      return res.status(500).json({
        error: 'NETWORK_ERROR',
        message: 'Something went wrong while contacting Google Places API. Please try again.',
      });
    }
  });

  // 5. POST /api/export — Policy-compliant CSV / TSV spreadsheet generation
  app.post('/api/export', rateLimiter, (req: Request, res: Response) => {
    try {
      const { places, fields, format = 'csv', title = 'Place2Sheet_Export' } = req.body as {
        places?: Array<Record<string, any>>;
        fields?: string[];
        format?: 'csv' | 'tsv';
        title?: string;
      };

      if (!Array.isArray(places) || places.length === 0) {
        return res.status(400).json({
          error: 'INVALID_REQUEST',
          message: 'Please select at least one place result to generate a spreadsheet.',
        });
      }

      // Permitted exportable fields from the active user session
      const allowedFieldMap: Record<string, { header: string; extractor: (p: Record<string, any>) => string }> = {
        id: { header: 'Place ID', extractor: (p) => String(p.id ?? '') },
        name: { header: 'Business Name', extractor: (p) => String(p.name ?? '') },
        category: { header: 'Category', extractor: (p) => String(p.category ?? '') },
        address: { header: 'Address', extractor: (p) => String(p.address ?? '') },
        rating: { header: 'Rating', extractor: (p) => (p.rating !== null && p.rating !== undefined ? String(p.rating) : '') },
        userRatingCount: { header: 'Rating Count', extractor: (p) => (p.userRatingCount !== null && p.userRatingCount !== undefined ? String(p.userRatingCount) : '') },
        phone: { header: 'Phone', extractor: (p) => String(p.phone ?? '') },
        website: { header: 'Website', extractor: (p) => String(p.website ?? '') },
        coordinates: { header: 'Coordinates (Lat, Lng)', extractor: (p) => (p.lat && p.lng ? `${p.lat}, ${p.lng}` : '') },
        googleMapsUri: { header: 'Google Maps Link', extractor: (p) => String(p.googleMapsUri ?? '') },
        sourceMode: { header: 'Data Source', extractor: (p) => (p.isDemo ? 'Demo Sample Data' : 'Google Places API (Session Export)') },
      };

      const selectedKeys = (Array.isArray(fields) && fields.length > 0 ? fields : Object.keys(allowedFieldMap)).filter(
        (k) => k in allowedFieldMap
      );

      const delimiter = format === 'tsv' ? '\t' : ',';
      const escapeCell = (val: string) => {
        const cleaned = val.replace(/\r?\n/g, ' ').trim();
        if (format === 'tsv') {
          return cleaned.replace(/\t/g, ' ');
        }
        if (cleaned.includes(',') || cleaned.includes('"')) {
          return `"${cleaned.replace(/"/g, '""')}"`;
        }
        return cleaned;
      };

      const headerRow = selectedKeys.map((k) => escapeCell(allowedFieldMap[k].header)).join(delimiter);
      const dataRows = places.map((place) =>
        selectedKeys.map((k) => escapeCell(allowedFieldMap[k].extractor(place))).join(delimiter)
      );

      const content = [headerRow, ...dataRows].join('\n');
      const normalizedBase = (title || 'Place2Sheet_Export')
        .replace(/\.(csv|tsv)$/i, '')
        .replace(/[^a-zA-Z0-9_\-]/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_|_$/g, '');
      const safeFilename = `${normalizedBase || 'Place2Sheet_Export'}.${format === 'tsv' ? 'tsv' : 'csv'}`;

      return res.json({
        filename: safeFilename,
        format,
        rowCount: places.length,
        content,
        policyNotice:
          'Generated from active session data in accordance with Google Maps Platform Service Specific Terms. Place IDs may be stored; non-Place-ID attributes are provided for active workflow use and must not be used for model training or permanent bulk indexing.',
      });
    } catch (error: unknown) {
      console.error('Export error:', error);
      return res.status(500).json({
        error: 'EXPORT_ERROR',
        message: 'Failed to generate spreadsheet output.',
      });
    }
  });

  // Vite middleware in development, static assets in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Place2Sheet server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
