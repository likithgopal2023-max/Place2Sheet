import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  increment,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  SavedSearchRecord,
  SearchHistoryRecord,
  SearchParameters,
  UserProfile,
  WorkspaceRecord,
} from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Mandatory startup connection check per firebase-integration-rpc skill
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Defensive string boundary helper matching firebase-blueprint.json maxLengths
function clampString(val: string, maxLen: number, fallback = 'N/A'): string {
  const trimmed = (val || '').trim();
  if (!trimmed) return fallback.slice(0, maxLen);
  return trimmed.slice(0, maxLen);
}

export async function signInWithGoogle(): Promise<FirebaseUser> {
  const result = await signInWithPopup(auth, googleProvider);
  await ensureUserProfile(result.user);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await firebaseSignOut(auth);
}

export async function ensureUserProfile(user: FirebaseUser): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: data.uid,
        name: data.name,
        email: data.email,
        plan: data.plan || 'Free',
        searchesThisMonth: typeof data.searchesThisMonth === 'number' ? data.searchesThisMonth : 0,
        createdAt: data.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
      };
    }
    const newProfile = {
      uid: user.uid,
      name: clampString(user.displayName || user.email?.split('@')[0] || 'User', 100, 'User'),
      email: clampString(user.email || 'user@example.com', 254, 'user@example.com'),
      plan: 'Free' as const,
      searchesThisMonth: 0,
      createdAt: serverTimestamp(),
    };
    await setDoc(userRef, newProfile);
    return {
      uid: newProfile.uid,
      name: newProfile.name,
      email: newProfile.email,
      plan: 'Free',
      searchesThisMonth: 0,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function incrementUserSearchCount(uid: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      searchesThisMonth: increment(1),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserPlanInFirestore(
  uid: string,
  plan: 'Free' | 'Pro' | 'Business'
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), { plan });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createSavedSearchInFirestore(
  uid: string,
  name: string,
  params: SearchParameters
): Promise<void> {
  const path = 'savedSearches';
  try {
    await addDoc(collection(db, path), {
      userId: uid,
      name: clampString(name, 120, 'Saved Search'),
      query: clampString(params.query, 200, 'places'),
      location: clampString(params.location, 200, 'Bengaluru'),
      searchType: params.searchType === 'nearby' ? 'nearby' : 'text',
      radius: Math.min(50000, Math.max(100, Number(params.radius) || 3000)),
      minRating: Math.min(5, Math.max(0, Number(params.minRating) || 0)),
      category: clampString(params.category, 64, 'restaurant'),
      openNow: Boolean(params.openNow),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteSavedSearchFromFirestore(searchId: string): Promise<void> {
  const path = `savedSearches/${searchId}`;
  try {
    await deleteDoc(doc(db, 'savedSearches', searchId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function logSearchHistoryInFirestore(
  uid: string,
  params: { query: string; location: string; resultCount: number; mode: 'demo' | 'live' }
): Promise<void> {
  const path = 'searchHistory';
  try {
    await addDoc(collection(db, path), {
      userId: uid,
      query: clampString(params.query, 200, 'places'),
      location: clampString(params.location, 200, 'Bengaluru'),
      resultCount: Math.min(1000, Math.max(0, Number(params.resultCount) || 0)),
      mode: params.mode === 'live' ? 'live' : 'demo',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteSearchHistoryFromFirestore(historyId: string): Promise<void> {
  const path = `searchHistory/${historyId}`;
  try {
    await deleteDoc(doc(db, 'searchHistory', historyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createWorkspaceInFirestore(
  uid: string,
  payload: {
    name: string;
    query: string;
    location: string;
    notes: string;
    aiSummary: string;
    placeIds: string[];
  }
): Promise<void> {
  const path = 'workspaces';
  try {
    const safePlaceIds = (payload.placeIds || [])
      .slice(0, 20)
      .map((id) => String(id).slice(0, 128));
    await addDoc(collection(db, path), {
      userId: uid,
      name: clampString(payload.name, 140, 'Research Workspace'),
      query: clampString(payload.query, 200, 'places'),
      location: clampString(payload.location, 200, 'Bengaluru'),
      notes: (payload.notes || '').slice(0, 2000),
      aiSummary: (payload.aiSummary || '').slice(0, 2000),
      placeIds: safePlaceIds,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateWorkspaceNotesInFirestore(
  workspaceId: string,
  notes: string,
  aiSummary: string
): Promise<void> {
  const path = `workspaces/${workspaceId}`;
  try {
    await updateDoc(doc(db, 'workspaces', workspaceId), {
      notes: (notes || '').slice(0, 2000),
      aiSummary: (aiSummary || '').slice(0, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteWorkspaceFromFirestore(workspaceId: string): Promise<void> {
  const path = `workspaces/${workspaceId}`;
  try {
    await deleteDoc(doc(db, 'workspaces', workspaceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export {
  onAuthStateChanged,
  collection,
  query,
  where,
  onSnapshot,
  doc,
};
export type { FirebaseUser, SavedSearchRecord, SearchHistoryRecord, WorkspaceRecord };
