import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType, authFetch } from './firebase';
import type {
  ActivityEntry,
  CollectionAccent,
  FashionRecommendation,
  PhotoType,
  SavedCollection,
  SavedCollectionItem,
  UploadedImageRecord,
  UserPreferences,
  UserProfile,
} from '../types/stylemate';

function safeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  return `${prefix}_${rand}`.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 64);
}

function clamp(str: string | undefined, max: number): string {
  return (str ?? '').trim().slice(0, max);
}

export function formatFirestoreDate(value: unknown): string {
  if (!value) return 'Just now';
  try {
    if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
      return (value as { toDate: () => Date }).toDate().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
    if (value instanceof Date) {
      return value.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
    if (typeof value === 'string') {
      const parsed = new Date(value);
      if (!Number.isNaN(parsed.getTime())) {
        return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      }
    }
  } catch {
    // ignore formatting errors
  }
  return 'Recent';
}

export async function syncUserProfile(user: User): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const photoURL = user.photoURL && user.photoURL.startsWith('https://') ? clamp(user.photoURL, 1000) : '';
  const displayName = clamp(user.displayName || user.email?.split('@')[0] || 'Stylemate Member', 120);
  const email = clamp(user.email || '', 200);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const payload = {
        uid: user.uid,
        displayName,
        email,
        photoURL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, payload);
      return { uid: user.uid, displayName, email, photoURL };
    } else {
      await updateDoc(ref, {
        displayName,
        email,
        photoURL,
        updatedAt: serverTimestamp(),
      });
      return { ...(snap.data() as UserProfile), displayName, email, photoURL };
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function logActivity(
  uid: string,
  action: ActivityEntry['action'],
  summary: string,
): Promise<void> {
  const id = safeId('act');
  const path = `users/${uid}/activity/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'activity', id), {
      id,
      userId: uid,
      action,
      summary: clamp(summary, 200) || 'Updated style profile',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchPreferences(uid: string): Promise<UserPreferences | null> {
  const path = `users/${uid}/preferences/default`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'preferences', 'default'));
    return snap.exists() ? (snap.data() as UserPreferences) : null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function savePreferences(
  uid: string,
  prefs: Omit<UserPreferences, 'userId' | 'updatedAt'>,
): Promise<UserPreferences> {
  const path = `users/${uid}/preferences/default`;
  const ref = doc(db, 'users', uid, 'preferences', 'default');
  const cleanData = {
    userId: uid,
    preferredStyle: clamp(prefs.preferredStyle, 120),
    preferredColors: clamp(prefs.preferredColors, 300),
    budgetRange: clamp(prefs.budgetRange, 80),
    preferredOccasions: clamp(prefs.preferredOccasions, 300),
    clothingPreferences: clamp(prefs.clothingPreferences, 400),
    updatedAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        preferredStyle: cleanData.preferredStyle,
        preferredColors: cleanData.preferredColors,
        budgetRange: cleanData.budgetRange,
        preferredOccasions: cleanData.preferredOccasions,
        clothingPreferences: cleanData.clothingPreferences,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, cleanData);
    }
    await logActivity(uid, 'preferences', 'Updated fashion preferences');
    return {
      userId: uid,
      preferredStyle: cleanData.preferredStyle,
      preferredColors: cleanData.preferredColors,
      budgetRange: cleanData.budgetRange,
      preferredOccasions: cleanData.preferredOccasions,
      clothingPreferences: cleanData.clothingPreferences,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveUploadedImageMeta(
  uid: string,
  meta: Omit<UploadedImageRecord, 'userId' | 'uploadedAt'>,
): Promise<UploadedImageRecord> {
  if (!meta.id || typeof meta.id !== 'string' || !/^[a-zA-Z0-9_\-]+$/.test(meta.id)) {
    throw new Error('Upload succeeded without a valid image identifier. Please try uploading again.');
  }
  const path = `users/${uid}/images/${meta.id}`;
  const clean = {
    id: meta.id,
    userId: uid,
    fileName: clamp(meta.fileName, 200) || 'photo.jpg',
    mimeType: meta.mimeType,
    sizeBytes: Math.min(Math.max(Number(meta.sizeBytes) || 1, 1), 10485760),
    imageType: meta.imageType as PhotoType,
    uploadedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'users', uid, 'images', meta.id), clean);
    await logActivity(uid, 'upload', `Uploaded a ${meta.imageType} photo (${clean.fileName})`);
    return clean;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchUserImages(uid: string): Promise<UploadedImageRecord[]> {
  const path = `users/${uid}/images`;
  try {
    const q = query(
      collection(db, 'users', uid, 'images'),
      where('userId', '==', uid),
      orderBy('uploadedAt', 'desc'),
      limit(40),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UploadedImageRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function deleteUserImage(uid: string, imageId: string): Promise<void> {
  const path = `users/${uid}/images/${imageId}`;
  try {
    await authFetch(`/api/images/${encodeURIComponent(imageId)}`, { method: 'DELETE' });
    await deleteDoc(doc(db, 'users', uid, 'images', imageId));
    await logActivity(uid, 'delete', 'Removed an uploaded photograph');
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveRecommendation(
  uid: string,
  rec: Omit<FashionRecommendation, 'id' | 'userId' | 'createdAt'>,
): Promise<FashionRecommendation> {
  const id = safeId('rec');
  const path = `users/${uid}/recommendations/${id}`;
  const clean = {
    id,
    userId: uid,
    imageId: rec.imageId,
    imageType: rec.imageType,
    title: clamp(rec.title, 160) || 'Personalized Style Direction',
    summary: clamp(rec.summary, 1200) || 'Curated style recommendations tailored to your look.',
    occasion: clamp(rec.occasion, 100),
    preferredStyle: clamp(rec.preferredStyle, 100),
    budgetEstimate: clamp(rec.budgetEstimate, 160),
    observedNotes: clamp(rec.observedNotes, 1000),
    suggestedColors: (rec.suggestedColors ?? []).slice(0, 8),
    outfits: (rec.outfits ?? []).slice(0, 6),
    hairstyles: (rec.hairstyles ?? []).slice(0, 6),
    footwear: (rec.footwear ?? []).slice(0, 6),
    accessories: (rec.accessories ?? []).slice(0, 8),
    completeLooks: (rec.completeLooks ?? []).slice(0, 4),
    stylingTips: (rec.stylingTips ?? []).slice(0, 8).map((t) => clamp(t, 220)),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', uid, 'recommendations', id), clean);
    await logActivity(uid, 'analyze', `Generated "${clean.title}"`);
    return { ...clean, createdAt: new Date() };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchRecommendations(uid: string): Promise<FashionRecommendation[]> {
  const path = `users/${uid}/recommendations`;
  try {
    const q = query(
      collection(db, 'users', uid, 'recommendations'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(40),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as FashionRecommendation);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function deleteRecommendation(uid: string, recId: string): Promise<void> {
  const path = `users/${uid}/recommendations/${recId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'recommendations', recId));
    await logActivity(uid, 'delete', 'Deleted a style recommendation');
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchCollections(uid: string): Promise<SavedCollection[]> {
  const path = `users/${uid}/collections`;
  try {
    const q = query(
      collection(db, 'users', uid, 'collections'),
      where('userId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(30),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as SavedCollection);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createCollection(
  uid: string,
  name: string,
  description: string,
  colorAccent: CollectionAccent,
): Promise<SavedCollection> {
  const id = safeId('col');
  const path = `users/${uid}/collections/${id}`;
  const clean = {
    id,
    userId: uid,
    name: clamp(name, 80),
    description: clamp(description, 240),
    colorAccent,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'users', uid, 'collections', id), clean);
    await logActivity(uid, 'collection', `Created collection "${clean.name}"`);
    return { ...clean, createdAt: new Date(), updatedAt: new Date() };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function renameCollection(
  uid: string,
  collectionId: string,
  name: string,
  description: string,
  colorAccent: CollectionAccent,
): Promise<void> {
  const path = `users/${uid}/collections/${collectionId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'collections', collectionId), {
      name: clamp(name, 80),
      description: clamp(description, 240),
      colorAccent,
      updatedAt: serverTimestamp(),
    });
    await logActivity(uid, 'collection', `Renamed collection to "${clamp(name, 80)}"`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteCollection(uid: string, collectionId: string): Promise<void> {
  const path = `users/${uid}/collections/${collectionId}`;
  try {
    const itemsSnap = await getDocs(
      query(
        collection(db, 'users', uid, 'collections', collectionId, 'items'),
        where('userId', '==', uid),
        limit(100),
      ),
    );
    const batch = writeBatch(db);
    itemsSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'users', uid, 'collections', collectionId));
    await batch.commit();
    await logActivity(uid, 'delete', 'Deleted a wardrobe collection');
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchCollectionItems(
  uid: string,
  collectionId: string,
): Promise<SavedCollectionItem[]> {
  const path = `users/${uid}/collections/${collectionId}/items`;
  try {
    const q = query(
      collection(db, 'users', uid, 'collections', collectionId, 'items'),
      where('userId', '==', uid),
      orderBy('savedAt', 'desc'),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as SavedCollectionItem);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveRecommendationToCollection(
  uid: string,
  collectionId: string,
  rec: FashionRecommendation,
): Promise<SavedCollectionItem> {
  const id = `item_${rec.id}`.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 128);
  const path = `users/${uid}/collections/${collectionId}/items/${id}`;
  const clean = {
    id,
    userId: uid,
    collectionId,
    recommendationId: rec.id,
    recommendationTitle: clamp(rec.title, 160),
    occasion: clamp(rec.occasion, 100),
    savedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'users', uid, 'collections', collectionId, 'items', id), clean);
    await logActivity(uid, 'save', `Saved "${clean.recommendationTitle}" to a collection`);
    return { ...clean, savedAt: new Date() };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function removeCollectionItem(
  uid: string,
  collectionId: string,
  itemId: string,
): Promise<void> {
  const path = `users/${uid}/collections/${collectionId}/items/${itemId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'collections', collectionId, 'items', itemId));
    await logActivity(uid, 'delete', 'Removed a look from a collection');
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchRecentActivity(uid: string): Promise<ActivityEntry[]> {
  const path = `users/${uid}/activity`;
  try {
    const q = query(
      collection(db, 'users', uid, 'activity'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(15),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ActivityEntry);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function deleteAllUserAccountData(uid: string): Promise<void> {
  // 1. Delete uploaded images from backend server
  await authFetch('/api/user/files', { method: 'DELETE' });

  // 2. Delete user-scoped Firestore subcollections cleanly
  const collections = await fetchCollections(uid);
  for (const col of collections) {
    await deleteCollection(uid, col.id);
  }

  const subNames = ['images', 'recommendations', 'activity', 'preferences'] as const;
  for (const name of subNames) {
    const snap = await getDocs(
      query(collection(db, 'users', uid, name), where('userId', '==', uid), limit(100)),
    );
    if (snap.docs.length > 0) {
      const batch = writeBatch(db);
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
  }

  // 3. Delete profile doc
  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${uid}`);
  }
}
