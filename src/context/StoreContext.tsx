import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  CATALOGUE,
  STITCH_IMAGES,
  type BulkOrderRecord,
  type CartItem,
  type CatalogueProductRecord,
  type ContactMessage,
  type CustomHamperRecord,
  type OrderStatus,
  type QuotationRecord,
  type UserProfileRecord,
  type UserRole,
} from '../data/catalogue';
import {
  auth,
  BLUEPRINT_LIMITS,
  BOOTSTRAPPED_ADMIN_EMAIL,
  clampStr,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  sanitizeId,
} from '../firebase';

export interface QuotePrefill {
  productId?: string;
  productPrice?: number;
  qty?: number;
  occasion?: string;
  customLabel?: string;
}

export interface SubmitQuoteInput {
  productId: string;
  qty: number;
  packagingOptionId: 'kraft' | 'linen' | 'palm';
  customizationOptionId: 'none' | 'card' | 'band' | 'tag';
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  occasion: string;
  deliveryCity: string;
  expectedDate: string;
  notes: string;
}

export interface SubmitHamperInput {
  occasion: string;
  boxId: string;
  batchQty: number;
  companyCity: string;
  brandingOptions: string[];
  giftMessage: string;
  items: { id: string; qty: number }[];
}

export interface SubmitContactInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface StoreContextValue {
  route: string;
  navigate: (to: string) => void;
  user: User | null;
  authReady: boolean;
  userProfile: UserProfileRecord | null;
  role: UserRole | null;
  isAdmin: boolean;
  authBusy: boolean;
  authError: string | null;
  clearAuthError: () => void;
  registerCustomer: (params: {
    name: string;
    email: string;
    password: string;
  }) => Promise<User>;
  loginWithEmail: (params: {
    email: string;
    password: string;
  }) => Promise<{ user: User; isAdmin: boolean }>;
  signInWithGoogle: () => Promise<User | null>;
  sendVerificationEmail: () => Promise<void>;
  refreshCurrentUser: () => Promise<User | null>;
  sendPasswordReset: (email: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  updateCustomerProfile: (params: {
    displayName: string;
    companyName: string;
    city: string;
    phone: string;
  }) => Promise<void>;
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  updateCartQty: (id: string, delta: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  totalCartItems: number;
  orders: BulkOrderRecord[];
  ordersLoading: boolean;
  quotes: QuotationRecord[];
  quotesLoading: boolean;
  hampers: CustomHamperRecord[];
  contacts: ContactMessage[];
  catalogueProducts: CatalogueProductRecord[];
  refreshOrders: () => Promise<void>;
  submitBulkOrder: (payload: {
    productId?: string;
    items: string;
    total: number;
    city: string;
    quoteRef?: string;
    client?: string;
  }) => Promise<BulkOrderRecord>;
  updateOrder: (
    id: string,
    patch: { status?: OrderStatus; quoteApproved?: boolean },
  ) => Promise<BulkOrderRecord>;
  submitQuote: (payload: SubmitQuoteInput) => Promise<QuotationRecord>;
  approveQuote: (ref: string, approvedTotal: number) => Promise<void>;
  submitCustomHamper: (payload: SubmitHamperInput) => Promise<CustomHamperRecord>;
  submitContact: (payload: SubmitContactInput) => Promise<void>;
  seedSampleOrders: () => Promise<void>;
  seedCatalogueToFirestore: () => Promise<void>;
  saveCatalogueProduct: (product: CatalogueProductRecord) => Promise<void>;
  deleteCatalogueProduct: (id: string) => Promise<void>;
  quotePrefill: QuotePrefill | null;
  setQuotePrefill: (prefill: QuotePrefill | null) => void;
  shopCategoryFilter: string;
  setShopCategoryFilter: (cat: string) => void;
  shopSearchQuery: string;
  setShopSearchQuery: (q: string) => void;
  hamperInitialItems: { id: string; name: string; price: number; qty: number }[] | null;
  setHamperInitialItems: (
    items: { id: string; name: string; price: number; qty: number }[] | null,
  ) => void;
}

const DEFAULT_CART: CartItem[] = [
  {
    id: 'kulhad-set',
    name: 'Terracotta Chai Kulhad Set',
    category: 'Home & Living',
    price: 1250,
    qty: 25,
    moq: 25,
    img: STITCH_IMAGES.catHomeLiving,
  },
  {
    id: 'wellness-box',
    name: 'Mindful Wellness Box',
    category: 'Wellness',
    price: 1490,
    qty: 50,
    moq: 25,
    img: STITCH_IMAGES.catWellness,
  },
  {
    id: 'runner-set',
    name: 'Handloom Table Runner Set',
    category: 'Textiles',
    price: 1850,
    qty: 20,
    moq: 20,
    img: STITCH_IMAGES.catTextiles,
  },
];

const DEFAULT_CATALOGUE_PRODUCTS: CatalogueProductRecord[] = CATALOGUE.map((p) => ({
  id: p.id,
  sku: p.sku,
  name: p.name,
  category: p.category,
  price: p.price,
  moq: p.moq,
  inStock: true,
  shortDesc: p.shortDesc,
  materials: p.materials,
  leadTime: p.leadTime,
}));

const CART_STORAGE_KEY = 'kottravai_cart_v1';

const StoreContext = createContext<StoreContextValue | null>(null);

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (
    val &&
    typeof val === 'object' &&
    'toMillis' in val &&
    typeof (val as { toMillis: () => number }).toMillis === 'function'
  ) {
    return (val as { toMillis: () => number }).toMillis();
  }
  return 0;
}

function formatCreatedAt(val: unknown): string {
  const ms = toMillis(val);
  return ms ? new Date(ms).toISOString() : new Date().toISOString();
}

function formatAuthErrorMessage(err: unknown, fallback: string): string {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';

  if (code === 'auth/unauthorized-domain') {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
    return `Google Sign-In is blocked for "${host}". Add "${host}" in Firebase Console → Authentication → Settings → Authorized domains.`;
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Google sign-in popup was closed before finishing. Please try again.';
  }
  if (code === 'auth/cancelled-popup-request') {
    return 'Previous sign-in popup was cancelled. Please try again.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Browser blocked the Google sign-in popup. Please allow popups for this site and try again.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Google Sign-In is not enabled in Firebase Authentication providers.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error while connecting to Google authentication. Check your connection and retry.';
  }

  return err instanceof Error ? err.message : fallback;
}

async function resolveAdminStatus(nextUser: User): Promise<boolean> {
  if (!nextUser.emailVerified) return false;
  let hasAdminClaim = false;
  try {
    const tokenResult = await nextUser.getIdTokenResult();
    hasAdminClaim = tokenResult.claims?.admin === true;
  } catch {
    hasAdminClaim = false;
  }

  let hasAdminDoc = false;
  try {
    const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
    hasAdminDoc = adminSnap.exists();
  } catch {
    hasAdminDoc = false;
  }

  const isBootstrappedEmail = nextUser.email === BOOTSTRAPPED_ADMIN_EMAIL;
  return hasAdminClaim || hasAdminDoc || isBootstrappedEmail;
}

async function ensureCustomerProfileDoc(nextUser: User): Promise<UserProfileRecord | null> {
  if (!nextUser.email) return null;
  const userRef = doc(db, 'users', nextUser.uid);
  const safeName = clampStr(
    nextUser.displayName,
    BLUEPRINT_LIMITS.maxNameLen,
    nextUser.email.split('@')[0] || 'Customer',
  );
  const safeEmail = clampStr(nextUser.email, BLUEPRINT_LIMITS.maxEmailLen);
  const safePhoto = clampStr(nextUser.photoURL, 500);

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const profilePayload = {
        uid: nextUser.uid,
        displayName: safeName,
        email: safeEmail,
        role: 'customer' as const,
        ...(safePhoto ? { photoURL: safePhoto } : {}),
      };
      await setDoc(userRef, {
        ...profilePayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return profilePayload;
    }
    const data = snap.data();
    return {
      uid: String(data.uid || nextUser.uid),
      displayName: String(data.displayName || safeName),
      email: String(data.email || safeEmail),
      role: (data.role as UserRole) === 'admin' ? 'admin' : 'customer',
      companyName: typeof data.companyName === 'string' ? data.companyName : undefined,
      city: typeof data.city === 'string' ? data.city : undefined,
      phone: typeof data.phone === 'string' ? data.phone : undefined,
      photoURL: typeof data.photoURL === 'string' ? data.photoURL : undefined,
    };
  } catch (err) {
    console.warn('Customer profile sync skipped:', err);
    return {
      uid: nextUser.uid,
      displayName: safeName,
      email: safeEmail,
      role: 'customer',
    };
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<string>(() => window.location.pathname || '/');

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [userProfile, setUserProfile] = useState<UserProfileRecord | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [authBusy, setAuthBusy] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to default cart
    }
    return DEFAULT_CART;
  });

  const [orders, setOrders] = useState<BulkOrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState<boolean>(false);
  const [quotes, setQuotes] = useState<QuotationRecord[]>([]);
  const [quotesLoading, setQuotesLoading] = useState<boolean>(false);
  const [hampers, setHampers] = useState<CustomHamperRecord[]>([]);
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [catalogueProducts, setCatalogueProducts] =
    useState<CatalogueProductRecord[]>(DEFAULT_CATALOGUE_PRODUCTS);

  const [quotePrefill, setQuotePrefill] = useState<QuotePrefill | null>(null);
  const [shopCategoryFilter, setShopCategoryFilter] = useState<string>('All');
  const [shopSearchQuery, setShopSearchQuery] = useState<string>('');
  const [hamperInitialItems, setHamperInitialItems] = useState<
    { id: string; name: string; price: number; qty: number }[] | null
  >(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const syncUserSession = useCallback(async (nextUser: User | null) => {
    setUser(nextUser);
    if (!nextUser) {
      setIsAdmin(false);
      setUserProfile(null);
      setOrders([]);
      setQuotes([]);
      setHampers([]);
      setContacts([]);
      setOrdersLoading(false);
      setQuotesLoading(false);
      setAuthReady(true);
      return;
    }

    const adminFlag = await resolveAdminStatus(nextUser);
    setIsAdmin(adminFlag);

    const profile = await ensureCustomerProfileDoc(nextUser);
    if (profile) {
      setUserProfile({
        ...profile,
        role: adminFlag ? 'admin' : 'customer',
      });
    }

    if (nextUser.emailVerified) {
      try {
        const cartSnap = await getDoc(doc(db, 'carts', nextUser.uid));
        if (cartSnap.exists()) {
          const cloudItems = cartSnap.data()?.items;
          if (Array.isArray(cloudItems) && cloudItems.length > 0) {
            setCart(cloudItems as CartItem[]);
          }
        }
      } catch {
        // Keep localStorage cart if none saved in Firestore yet
      }
    }

    setAuthReady(true);
  }, []);

  useEffect(() => {
    void getRedirectResult(auth)
      .then((result) => {
        if (result?.user) {
          void syncUserSession(result.user);
        }
      })
      .catch((err) => {
        setAuthError(formatAuthErrorMessage(err, 'Unable to complete Google sign-in'));
      });

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      void syncUserSession(nextUser);
    });
    return unsubscribe;
  }, [syncUserSession]);

  // Orders real-time listener (ownerUid scoped for customers, all for verified admins)
  useEffect(() => {
    if (!authReady || !user) {
      setOrders([]);
      setOrdersLoading(false);
      return;
    }

    setOrdersLoading(true);
    const ordersRef = collection(db, 'orders');
    const ordersQuery = isAdmin
      ? query(ordersRef, orderBy('createdAt', 'desc'), limit(100))
      : query(ordersRef, where('ownerUid', '==', user.uid), limit(50));

    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const mapped = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              id: String(data.id || d.id),
              ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
              quoteRef: String(data.quoteRef || 'Direct Request'),
              client: String(data.client || 'Corporate Client'),
              city: String(data.city || 'Bengaluru'),
              items: String(data.items || ''),
              quoteApproved: Boolean(data.quoteApproved),
              total: Number(data.total) || 0,
              status: (data.status as OrderStatus) || 'Submitted',
              date: String(data.date || ''),
              _ts: toMillis(data.createdAt),
            };
          })
          .sort((a, b) => b._ts - a._ts)
          .map(({ _ts: _ignored, ...rest }) => rest);
        setOrders(mapped);
        setOrdersLoading(false);
      },
      (error) => {
        setOrdersLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'orders');
      },
    );

    return unsubscribe;
  }, [authReady, user, isAdmin]);

  // Quotes real-time listener (ownerUid scoped for customers, all for verified admins)
  useEffect(() => {
    if (!authReady || !user) {
      setQuotes([]);
      setQuotesLoading(false);
      return;
    }

    setQuotesLoading(true);
    const quotesRef = collection(db, 'quotes');
    const quotesQuery = isAdmin
      ? query(quotesRef, orderBy('createdAt', 'desc'), limit(100))
      : query(quotesRef, where('ownerUid', '==', user.uid), limit(50));

    const unsubscribe = onSnapshot(
      quotesQuery,
      (snapshot) => {
        const mapped = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              ref: String(data.ref || d.id),
              ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
              productId: typeof data.productId === 'string' ? data.productId : undefined,
              companyName: String(data.companyName || ''),
              contactPerson: String(data.contactPerson || ''),
              email: String(data.email || ''),
              phone: String(data.phone || ''),
              occasion: String(data.occasion || ''),
              productName: String(data.productName || ''),
              unitPrice: Number(data.unitPrice) || 0,
              qty: Number(data.qty) || 20,
              packagingPrice: Number(data.packagingPrice) || 0,
              packagingLabel: String(data.packagingLabel || ''),
              customPrice: Number(data.customPrice) || 0,
              customLabel: String(data.customLabel || ''),
              deliveryCity: String(data.deliveryCity || ''),
              expectedDate: String(data.expectedDate || ''),
              notes: String(data.notes || ''),
              subtotal: Number(data.subtotal) || 0,
              discountRate: Number(data.discountRate) || 0,
              discountAmount: Number(data.discountAmount) || 0,
              total: Number(data.total) || 0,
              perGift: Number(data.perGift) || 0,
              status: (data.status as 'Estimated' | 'Approved') || 'Estimated',
              approvedTotal:
                typeof data.approvedTotal === 'number' ? data.approvedTotal : undefined,
              approvedBy: typeof data.approvedBy === 'string' ? data.approvedBy : undefined,
              createdAt: formatCreatedAt(data.createdAt),
              _ts: toMillis(data.createdAt),
            };
          })
          .sort((a, b) => b._ts - a._ts)
          .map(({ _ts: _ignored, ...rest }) => rest);
        setQuotes(mapped);
        setQuotesLoading(false);
      },
      (error) => {
        setQuotesLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'quotes');
      },
    );

    return unsubscribe;
  }, [authReady, user, isAdmin]);

  // Hampers, Catalogue Products & Admin Enquiries one-time bounded fetch on auth change
  useEffect(() => {
    if (!authReady || !user) {
      setHampers([]);
      setContacts([]);
      return;
    }

    const hampersQ = isAdmin
      ? query(collection(db, 'hampers'), orderBy('createdAt', 'desc'), limit(100))
      : query(collection(db, 'hampers'), where('ownerUid', '==', user.uid), limit(50));

    getDocs(hampersQ)
      .then((snap) => {
        const list = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: String(data.id || d.id),
              ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
              occasion: String(data.occasion || ''),
              boxName: String(data.boxName || ''),
              boxPrice: Number(data.boxPrice) || 0,
              batchQty: Number(data.batchQty) || 20,
              companyCity: String(data.companyCity || ''),
              brandingOptions: Array.isArray(data.brandingOptions)
                ? (data.brandingOptions as string[])
                : [],
              giftMessage: String(data.giftMessage || ''),
              items: Array.isArray(data.items)
                ? (data.items as { id: string; name: string; price: number; qty: number }[])
                : [],
              perHamper: Number(data.perHamper) || 0,
              total: Number(data.total) || 0,
              quoteRef: String(data.quoteRef || ''),
              createdAt: formatCreatedAt(data.createdAt),
              _ts: toMillis(data.createdAt),
            };
          })
          .sort((a, b) => b._ts - a._ts)
          .map(({ _ts: _ignored, ...rest }) => rest);
        setHampers(list);
      })
      .catch((err) => handleFirestoreError(err, OperationType.LIST, 'hampers'));

    getDocs(query(collection(db, 'products'), limit(150)))
      .then((snap) => {
        if (!snap.empty) {
          const byId = new Map<string, CatalogueProductRecord>(
            DEFAULT_CATALOGUE_PRODUCTS.map((p) => [p.id, p]),
          );
          for (const d of snap.docs) {
            const data = d.data();
            const item: CatalogueProductRecord = {
              id: String(data.id || d.id),
              sku: String(data.sku || ''),
              name: String(data.name || ''),
              category: String(data.category || ''),
              price: Number(data.price) || 0,
              moq: Number(data.moq) || 20,
              inStock: data.inStock !== false,
              shortDesc: typeof data.shortDesc === 'string' ? data.shortDesc : undefined,
              materials: typeof data.materials === 'string' ? data.materials : undefined,
              leadTime: typeof data.leadTime === 'string' ? data.leadTime : undefined,
            };
            byId.set(item.id, item);
          }
          setCatalogueProducts(Array.from(byId.values()));
        }
      })
      .catch((err) => handleFirestoreError(err, OperationType.LIST, 'products'));

    if (isAdmin) {
      getDocs(query(collection(db, 'contacts'), orderBy('createdAt', 'desc'), limit(100)))
        .then((snap) => {
          const list = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: String(data.id || d.id),
              ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
              name: String(data.name || ''),
              email: String(data.email || ''),
              subject: String(data.subject || ''),
              message: String(data.message || ''),
              createdAt: formatCreatedAt(data.createdAt),
            };
          });
          setContacts(list);
        })
        .catch((err) => handleFirestoreError(err, OperationType.LIST, 'contacts'));
    } else {
      setContacts([]);
    }
  }, [authReady, user, isAdmin]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const registerCustomer = useCallback(
    async ({ name, email, password }: { name: string; email: string; password: string }) => {
      setAuthBusy(true);
      setAuthError(null);
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const safeName = clampStr(name, BLUEPRINT_LIMITS.maxNameLen, 'Customer');
        await updateProfile(cred.user, { displayName: safeName });
        await sendEmailVerification(cred.user);

        // Enforce strictly customer role on registration
        await setDoc(doc(db, 'users', cred.user.uid), {
          uid: cred.user.uid,
          displayName: safeName,
          email: clampStr(cred.user.email, BLUEPRINT_LIMITS.maxEmailLen, email.trim()),
          role: 'customer',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await syncUserSession(cred.user);
        return cred.user;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Registration failed';
        setAuthError(msg);
        throw err;
      } finally {
        setAuthBusy(false);
      }
    },
    [syncUserSession],
  );

  const loginWithEmail = useCallback(
    async ({ email, password }: { email: string; password: string }) => {
      setAuthBusy(true);
      setAuthError(null);
      try {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        await reload(cred.user);
        const adminFlag = await resolveAdminStatus(cred.user);
        await syncUserSession(cred.user);
        return { user: cred.user, isAdmin: adminFlag };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Login failed';
        setAuthError(msg);
        throw err;
      } finally {
        setAuthBusy(false);
      }
    },
    [syncUserSession],
  );

  const signInWithGoogle = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await syncUserSession(cred.user);
      return cred.user;
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-blocked') {
        try {
          await signInWithRedirect(auth, googleProvider);
          return null;
        } catch (redirectErr) {
          setAuthError(formatAuthErrorMessage(redirectErr, 'Unable to sign in with Google'));
          return null;
        }
      }
      setAuthError(formatAuthErrorMessage(err, 'Unable to sign in with Google'));
      return null;
    } finally {
      setAuthBusy(false);
    }
  }, [syncUserSession]);

  const sendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) {
      throw new Error('No authenticated user session found.');
    }
    await sendEmailVerification(auth.currentUser);
  }, []);

  const refreshCurrentUser = useCallback(async () => {
    if (!auth.currentUser) return null;
    await reload(auth.currentUser);
    await auth.currentUser.getIdToken(true);
    await syncUserSession(auth.currentUser);
    return auth.currentUser;
  }, [syncUserSession]);

  const sendPasswordReset = useCallback(async (email: string) => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send password reset email';
      setAuthError(msg);
      throw err;
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOut(auth);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const updateCustomerProfile = useCallback(
    async (params: { displayName: string; companyName: string; city: string; phone: string }) => {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('Sign in required to update your profile.');

      const safeName = clampStr(params.displayName, BLUEPRINT_LIMITS.maxNameLen, 'Customer');
      const safeCompany = clampStr(params.companyName, BLUEPRINT_LIMITS.maxCompanyLen);
      const safeCity = clampStr(params.city, 80);
      const safePhone = clampStr(params.phone, BLUEPRINT_LIMITS.maxPhoneLen);

      await updateProfile(currentUser, { displayName: safeName });
      const path = `users/${currentUser.uid}`;
      try {
        await updateDoc(doc(db, 'users', currentUser.uid), {
          displayName: safeName,
          companyName: safeCompany,
          city: safeCity,
          phone: safePhone,
          updatedAt: serverTimestamp(),
        });
        setUserProfile((prev) =>
          prev
            ? {
                ...prev,
                displayName: safeName,
                companyName: safeCompany,
                city: safeCity,
                phone: safePhone,
              }
            : null,
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [],
  );

  const navigate = useCallback((to: string) => {
    const [rawPath, hashPart] = to.split('#');
    const cleanPath = rawPath || '/';
    if (window.location.pathname !== cleanPath) {
      window.history.pushState({}, '', to);
      setRoute(cleanPath);
    }
    if (hashPart) {
      setTimeout(() => {
        const el = document.getElementById(hashPart);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const persistCartToFirestore = useCallback(async (nextCart: CartItem[]) => {
    const uid = auth.currentUser?.uid;
    if (!uid || !auth.currentUser?.emailVerified) return;
    const path = `carts/${uid}`;
    try {
      await setDoc(doc(db, 'carts', uid), {
        ownerUid: uid,
        items: nextCart.slice(0, BLUEPRINT_LIMITS.maxCartItems).map((c) => ({
          id: clampStr(c.id, 64),
          name: clampStr(c.name, 140),
          category: clampStr(c.category, 60),
          price: Number(c.price) || 0,
          qty: Math.max(1, Number(c.qty) || 1),
          moq: Math.max(1, Number(c.moq) || 1),
          img: clampStr(c.img, 500),
        })),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }, []);

  const addToCart = useCallback(
    (item: CartItem) => {
      setCart((prev) => {
        const existing = prev.find((c) => c.id === item.id);
        const next = existing
          ? prev.map((c) => (c.id === item.id ? { ...c, qty: c.qty + item.qty } : c))
          : [...prev, item].slice(0, BLUEPRINT_LIMITS.maxCartItems);
        void persistCartToFirestore(next);
        return next;
      });
    },
    [persistCartToFirestore],
  );

  const updateCartQty = useCallback(
    (id: string, delta: number) => {
      setCart((prev) => {
        const next = prev.map((item) => {
          if (item.id !== id) return item;
          const nextQty = Math.max(item.moq, item.qty + delta);
          return { ...item, qty: nextQty };
        });
        void persistCartToFirestore(next);
        return next;
      });
    },
    [persistCartToFirestore],
  );

  const removeFromCart = useCallback(
    (id: string) => {
      setCart((prev) => {
        const next = prev.filter((item) => item.id !== id);
        void persistCartToFirestore(next);
        return next;
      });
    },
    [persistCartToFirestore],
  );

  const clearCart = useCallback(() => {
    setCart([]);
    void persistCartToFirestore([]);
  }, [persistCartToFirestore]);

  const refreshOrders = useCallback(async () => {
    // onSnapshot keeps orders synced live when signed in
  }, []);

  const submitBulkOrder = useCallback(
    async (payload: {
      productId?: string;
      items: string;
      total: number;
      city: string;
      quoteRef?: string;
      client?: string;
    }): Promise<BulkOrderRecord> => {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error('Please sign in to submit a bulk order request.');
      }
      if (!currentUser.emailVerified) {
        throw new Error('Please verify your email address before submitting a bulk order.');
      }

      const orderId = sanitizeId(`ORD-2026-${Math.floor(1050 + Math.random() * 8900)}`, 'ORD');
      const dateStr = formatShortDate(new Date());
      const clientFallback = currentUser.displayName || 'Corporate Client';
      const newOrder: BulkOrderRecord = {
        id: orderId,
        ownerUid: currentUser.uid,
        quoteRef: clampStr(payload.quoteRef, 64, 'Direct Request'),
        client: clampStr(payload.client, BLUEPRINT_LIMITS.maxCompanyLen, clientFallback),
        city: clampStr(payload.city, 80, 'Bengaluru'),
        items: clampStr(payload.items, BLUEPRINT_LIMITS.maxItemsSummaryLen, 'Custom Bulk Order'),
        quoteApproved: false,
        total: Math.max(0, Number(payload.total) || 0),
        status: 'Submitted',
        date: dateStr,
      };

      const path = `orders/${orderId}`;
      try {
        await setDoc(doc(db, 'orders', orderId), {
          ...newOrder,
          ownerUid: currentUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
      return newOrder;
    },
    [],
  );

  const updateOrder = useCallback(
    async (
      id: string,
      patch: { status?: OrderStatus; quoteApproved?: boolean },
    ): Promise<BulkOrderRecord> => {
      const currentUser = auth.currentUser;
      if (!currentUser || !isAdmin) {
        throw new Error('Authorized administrator sign-in is required to update orders.');
      }

      const target = orders.find((o) => o.id === id);
      if (!target) {
        throw new Error(`Order ${id} was not found.`);
      }

      const nextStatus: OrderStatus =
        patch.status ??
        (patch.quoteApproved && target.status === 'Submitted' ? 'Under Review' : target.status);
      const nextApproved =
        typeof patch.quoteApproved === 'boolean' ? patch.quoteApproved : target.quoteApproved;

      const updatePayload: Record<string, unknown> = {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      };
      if (typeof patch.quoteApproved === 'boolean') {
        updatePayload.quoteApproved = nextApproved;
      }

      const path = `orders/${id}`;
      try {
        await updateDoc(doc(db, 'orders', id), updatePayload);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }

      return {
        ...target,
        status: nextStatus,
        quoteApproved: nextApproved,
      };
    },
    [isAdmin, orders],
  );

  // Server-authoritative quotation request via Express (/api/quotes) + Bearer ID token
  const submitQuote = useCallback(async (payload: SubmitQuoteInput): Promise<QuotationRecord> => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('Please sign in before submitting a quotation request.');
    }
    if (!currentUser.emailVerified) {
      throw new Error('Please verify your email address before submitting a quotation request.');
    }

    const idToken = await currentUser.getIdToken(true);
    const res = await fetch('/api/quotes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json()) as { quote?: QuotationRecord; error?: string };
    if (!res.ok || !data.quote) {
      throw new Error(data.error || 'Failed to calculate and submit quotation.');
    }
    return data.quote;
  }, []);

  const approveQuote = useCallback(
    async (ref: string, approvedTotal: number): Promise<void> => {
      const currentUser = auth.currentUser;
      if (!currentUser || !isAdmin) {
        throw new Error('Authorized administrator sign-in is required to approve quotations.');
      }

      const path = `quotes/${ref}`;
      try {
        await updateDoc(doc(db, 'quotes', ref), {
          status: 'Approved',
          approvedTotal: Math.max(0, Number(approvedTotal) || 0),
          approvedBy: clampStr(currentUser.email, BLUEPRINT_LIMITS.maxEmailLen, BOOTSTRAPPED_ADMIN_EMAIL),
        });

        const matchingOrder = orders.find((o) => o.quoteRef === ref && !o.quoteApproved);
        if (matchingOrder) {
          await updateDoc(doc(db, 'orders', matchingOrder.id), {
            quoteApproved: true,
            status: matchingOrder.status === 'Submitted' ? 'Under Review' : matchingOrder.status,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [isAdmin, orders],
  );

  // Server-authoritative custom hamper request via Express (/api/hampers) + Bearer ID token
  const submitCustomHamper = useCallback(
    async (payload: SubmitHamperInput): Promise<CustomHamperRecord> => {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error('Please sign in before saving a custom hamper quotation.');
      }
      if (!currentUser.emailVerified) {
        throw new Error('Please verify your email address before saving a custom hamper.');
      }

      const idToken = await currentUser.getIdToken(true);
      const res = await fetch('/api/hampers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { hamper?: CustomHamperRecord; error?: string };
      if (!res.ok || !data.hamper) {
        throw new Error(data.error || 'Failed to save custom hamper.');
      }
      setHampers((prev) => [data.hamper!, ...prev]);
      return data.hamper;
    },
    [],
  );

  const submitContact = useCallback(async (payload: SubmitContactInput): Promise<void> => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('Please sign in to send an enquiry.');
    }
    if (!currentUser.emailVerified) {
      throw new Error('Please verify your email address before sending an enquiry.');
    }

    const contactId = sanitizeId(`MSG-${Date.now()}`, 'MSG');
    const path = `contacts/${contactId}`;
    try {
      await setDoc(doc(db, 'contacts', contactId), {
        id: contactId,
        ownerUid: currentUser.uid,
        name: clampStr(payload.name, BLUEPRINT_LIMITS.maxNameLen),
        email: clampStr(payload.email, BLUEPRINT_LIMITS.maxEmailLen),
        subject: clampStr(payload.subject, 180, 'Corporate Gifting Enquiry'),
        message: clampStr(payload.message, BLUEPRINT_LIMITS.maxMessageLen),
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  }, []);

  const seedSampleOrders = useCallback(async (): Promise<void> => {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.emailVerified) {
      throw new Error('Verified sign-in is required to load sample orders.');
    }

    const samples = [
      {
        id: sanitizeId(`ORD-2026-1045-${currentUser.uid.slice(0, 4)}`, 'ORD'),
        quoteRef: 'QT-2026-4810',
        client: 'Veda Mobility Pvt Ltd',
        city: 'Hyderabad',
        items: 'Terracotta Chai Kulhad Set (45 units)',
        total: 56250,
      },
      {
        id: sanitizeId(`ORD-2026-1044-${currentUser.uid.slice(0, 4)}`, 'ORD'),
        quoteRef: 'QT-2026-4803',
        client: 'Kaveri FinTech',
        city: 'Chennai',
        items: 'Mindful Wellness Box (80 units)',
        total: 113240,
      },
      {
        id: sanitizeId(`ORD-2026-1042-${currentUser.uid.slice(0, 4)}`, 'ORD'),
        quoteRef: 'QT-2026-4702',
        client: 'Aarav Ventures',
        city: 'Bengaluru',
        items: 'Festive Woven Hamper (60 units)',
        total: 136800,
      },
      {
        id: sanitizeId(`ORD-2026-1038-${currentUser.uid.slice(0, 4)}`, 'ORD'),
        quoteRef: 'QT-2026-4655',
        client: 'Sahyadri Advisory',
        city: 'Mumbai',
        items: 'Executive Eco Desk Kit (120 units)',
        total: 178200,
      },
    ];

    const batch = writeBatch(db);
    const dateStr = formatShortDate(new Date());
    for (const s of samples) {
      batch.set(doc(db, 'orders', s.id), {
        ...s,
        ownerUid: currentUser.uid,
        quoteApproved: false,
        status: 'Submitted',
        date: dateStr,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'orders');
    }
  }, []);

  const seedCatalogueToFirestore = useCallback(async (): Promise<void> => {
    if (!auth.currentUser || !isAdmin) {
      throw new Error('Admin privileges required to manage the product catalogue.');
    }

    const batch = writeBatch(db);
    for (const item of DEFAULT_CATALOGUE_PRODUCTS) {
      batch.set(doc(db, 'products', item.id), {
        ...item,
        updatedAt: serverTimestamp(),
      });
    }
    try {
      await batch.commit();
      setCatalogueProducts(DEFAULT_CATALOGUE_PRODUCTS);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    }
  }, [isAdmin]);

  const saveCatalogueProduct = useCallback(
    async (product: CatalogueProductRecord): Promise<void> => {
      if (!auth.currentUser || !isAdmin) {
        throw new Error('Admin privileges required to modify catalogue products.');
      }

      const id = sanitizeId(product.id, 'PROD');
      const cleaned: CatalogueProductRecord = {
        id,
        sku: clampStr(product.sku, 64, `SKU-${id.toUpperCase()}`),
        name: clampStr(product.name, 140),
        category: clampStr(product.category, 60, 'Corporate Gifts'),
        price: Math.max(0, Number(product.price) || 0),
        moq: Math.max(1, Math.floor(Number(product.moq) || 20)),
        inStock: Boolean(product.inStock),
        shortDesc: clampStr(product.shortDesc, 300),
        materials: clampStr(product.materials, 240),
        leadTime: clampStr(product.leadTime, 120),
      };

      const path = `products/${id}`;
      try {
        await setDoc(doc(db, 'products', id), {
          ...cleaned,
          updatedAt: serverTimestamp(),
        });
        setCatalogueProducts((prev) => {
          const exists = prev.some((p) => p.id === id);
          return exists ? prev.map((p) => (p.id === id ? cleaned : p)) : [cleaned, ...prev];
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [isAdmin],
  );

  const deleteCatalogueProduct = useCallback(
    async (id: string): Promise<void> => {
      if (!auth.currentUser || !isAdmin) {
        throw new Error('Admin privileges required to remove catalogue products.');
      }
      const path = `products/${id}`;
      try {
        await deleteDoc(doc(db, 'products', id));
        setCatalogueProducts((prev) => prev.filter((p) => p.id !== id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [isAdmin],
  );

  const totalCartItems = cart.length;
  const role: UserRole | null = user ? (isAdmin ? 'admin' : 'customer') : null;

  return (
    <StoreContext.Provider
      value={{
        route,
        navigate,
        user,
        authReady,
        userProfile,
        role,
        isAdmin,
        authBusy,
        authError,
        clearAuthError,
        registerCustomer,
        loginWithEmail,
        signInWithGoogle,
        sendVerificationEmail,
        refreshCurrentUser,
        sendPasswordReset,
        signOutUser,
        updateCustomerProfile,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        totalCartItems,
        orders,
        ordersLoading,
        quotes,
        quotesLoading,
        hampers,
        contacts,
        catalogueProducts,
        refreshOrders,
        submitBulkOrder,
        updateOrder,
        submitQuote,
        approveQuote,
        submitCustomHamper,
        submitContact,
        seedSampleOrders,
        seedCatalogueToFirestore,
        saveCatalogueProduct,
        deleteCatalogueProduct,
        quotePrefill,
        setQuotePrefill,
        shopCategoryFilter,
        setShopCategoryFilter,
        shopSearchQuery,
        setShopSearchQuery,
        hamperInitialItems,
        setHamperInitialItems,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
