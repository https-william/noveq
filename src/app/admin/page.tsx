'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  ExternalLink,
  RefreshCw,
  LogOut,
  TrendingUp,
  Users,
  Mail,
  PlusCircle,
  Package,
  Layers,
  FileSpreadsheet,
  Bot,
  Cloud,
  CheckCircle2,
  AlertTriangle,
  X,
} from 'lucide-react';
import { Order, Product } from '@/types/commerce';
import { Subscriber } from '@/lib/subscribers';
import { supabase } from '@/lib/supabase';
import { resizeImageToWebP } from '@/lib/imageResize';
import { GOOGLE_SHEETS_CONFIG } from '@/config/siteSettings';
import type { StudioSyncReport } from '@/app/api/admin/sync/route';
import {
  AdminTab,
  SheetsSubTab,
  SubscriberSegment,
  OfflineOrderForm,
  INITIAL_OFFLINE_FORM,
  CustomerSummary,
  StudioToast,
  isNov27Subscriber,
  isRestockSubscriber,
  formatRelativeSyncTime,
} from '@/components/Admin/adminUtils';
import { AdminAuthGate } from '@/components/Admin/AdminAuthGate';
import { AdminSyncHealthPanel } from '@/components/Admin/AdminSyncHealthPanel';
import { AdminOrdersTab } from '@/components/Admin/AdminOrdersTab';
import { AdminProductsTab } from '@/components/Admin/AdminProductsTab';
import { AdminMetricsTab } from '@/components/Admin/AdminMetricsTab';
import { AdminClientsTab } from '@/components/Admin/AdminClientsTab';
import { AdminSubscribersTab } from '@/components/Admin/AdminSubscribersTab';
import { AdminSheetsTab } from '@/components/Admin/AdminSheetsTab';
import { AdminBotStudioTab } from '@/components/Admin/AdminBotStudioTab';
import { AdminQuickStockModal } from '@/components/Admin/AdminQuickStockModal';
import { AdminProductFormModal } from '@/components/Admin/AdminProductFormModal';
import { AdminOfflineOrderModal } from '@/components/Admin/AdminOfflineOrderModal';
import { AdminOrderDetailModal } from '@/components/Admin/AdminOrderDetailModal';
import { AdminConfirmModal } from '@/components/Admin/AdminConfirmModal';

const GOOGLE_SHEET_URL = GOOGLE_SHEETS_CONFIG.tabs.orders.url;

export default function AdminDashboardPage() {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(true);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);

  // Navigation Tabs & Filter Segments
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [subscriberSegment, setSubscriberSegment] =
    useState<SubscriberSegment>('all');

  // Sculpted Toasts (replaces browser alert())
  const [toasts, setToasts] = useState<StudioToast[]>([]);

  // Live Sync Health State
  const [syncReport, setSyncReport] = useState<StudioSyncReport | null>(null);
  const [isSyncPanelOpen, setIsSyncPanelOpen] = useState<boolean>(false);
  const [isReconciling, setIsReconciling] = useState<boolean>(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const lastFetchTimestampRef = useRef<number>(0);

  // Google Sheets Hub State
  const [sheetsSubTab, setSheetsSubTab] = useState<SheetsSubTab>('orders');
  const [webhookStatus, setWebhookStatus] = useState<
    'idle' | 'testing' | 'healthy' | 'error'
  >('idle');
  const [webhookMessage, setWebhookMessage] = useState<string>('');
  const [isSyncingAll, setIsSyncingAll] = useState(false);
  const [syncSummary, setSyncSummary] = useState<{
    total: number;
    succeeded: number;
    failed: number;
  } | null>(null);
  const [syncingOrderId, setSyncingOrderId] = useState<string | null>(null);
  const [orderSyncFeedback, setOrderSyncFeedback] = useState<
    Record<string, { success: boolean; message: string }>
  >({});
  const [iframeKey, setIframeKey] = useState<number>(1);

  // Orders State
  const [orders, setOrders] = useState<Order[]>([]);
  const [metrics, setMetrics] = useState({
    totalRevenue: 0,
    totalOrdersCount: 0,
    pendingFulfillmentsCount: 0,
    currency: 'NGN',
  });
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [selectedOrderModal, setSelectedOrderModal] = useState<Order | null>(
    null
  );
  const [savingStatusId, setSavingStatusId] = useState<string | null>(null);
  const [statusSaveFeedback, setStatusSaveFeedback] = useState<
    Record<string, { ok: boolean; text: string }>
  >({});

  // Products State
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [quickStockProduct, setQuickStockProduct] = useState<Product | null>(
    null
  );
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadFeedback, setUploadFeedback] = useState<string | null>(null);

  // Offline Order Modal State
  const [isOfflineModalOpen, setIsOfflineModalOpen] = useState(false);
  const [offlineForm, setOfflineForm] =
    useState<OfflineOrderForm>(INITIAL_OFFLINE_FORM);
  const [isSubmittingOffline, setIsSubmittingOffline] = useState(false);
  const [offlineConfirmStep, setOfflineConfirmStep] = useState(false);

  // Subscribers State
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [subscribersSearch, setSubscribersSearch] = useState('');
  const [copiedAllEmails, setCopiedAllEmails] = useState(false);

  // Delete Confirmation States
  const [orderToDelete, setOrderToDelete] = useState<Order | null>(null);
  const [subscriberToDelete, setSubscriberToDelete] =
    useState<Subscriber | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const pushToast = useCallback(
    (tone: StudioToast['tone'], title: string, detail?: string) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, tone, title, detail }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Check persistent session
  useEffect(() => {
    const sessionAuth = sessionStorage.getItem('noveq_admin_auth');
    const localAuth = localStorage.getItem('noveq_admin_auth');
    if (sessionAuth === 'true' || localAuth === 'true') {
      setIsAuthenticated(true);
    }
    setIsAuthChecking(false);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = passwordInput.trim();
    if (!clean) {
      setAuthError('Enter your studio password to continue.');
      return;
    }

    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ password: clean }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        sessionStorage.setItem('noveq_admin_auth', 'true');
        localStorage.setItem('noveq_admin_auth', 'true');
        setIsAuthenticated(true);
        setAuthError(null);
      } else {
        setAuthError(
          data.error || 'That password did not match. Check for typos and try again.'
        );
      }
    } catch {
      setAuthError('Could not reach the studio server. Check your connection and try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('noveq_admin_auth');
    localStorage.removeItem('noveq_admin_auth');
    setIsAuthenticated(false);
    setPasswordInput('');
  };

  const fetchSyncDiagnostics = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/sync', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (data.success && data.report) {
        setSyncReport(data.report);
      }
    } catch {
      // Non-fatal diagnostic failure
    }
  }, []);

  const fetchAdminData = useCallback(
    async (options?: { silent?: boolean }) => {
      if (!options?.silent) {
        setLoading(true);
      }
      const errors: string[] = [];
      try {
        const [ordersRes, subsRes, prodsRes] = await Promise.all([
          fetch('/api/admin/orders', { cache: 'no-store' }),
          fetch('/api/newsletter', { cache: 'no-store' }),
          fetch('/api/admin/products', { cache: 'no-store' }),
        ]);

        if (ordersRes.ok) {
          const ordersData = await ordersRes.json();
          if (ordersData.success) {
            setOrders(ordersData.orders || []);
            setMetrics(
              ordersData.metrics || {
                totalRevenue: 0,
                totalOrdersCount: 0,
                pendingFulfillmentsCount: 0,
                currency: 'NGN',
              }
            );
          } else {
            errors.push(ordersData.error || 'Orders failed to load');
          }
        } else {
          errors.push(`Orders returned HTTP ${ordersRes.status}`);
        }

        if (subsRes.ok) {
          const subsData = await subsRes.json();
          if (Array.isArray(subsData.subscribers)) {
            setSubscribers(subsData.subscribers);
          }
        } else {
          errors.push(`Waitlists returned HTTP ${subsRes.status}`);
        }

        if (prodsRes.ok) {
          const prodsData = await prodsRes.json();
          if (prodsData.success && Array.isArray(prodsData.products)) {
            setProducts(prodsData.products);
          } else {
            errors.push(prodsData.error || 'Catalog failed to load');
          }
        } else {
          errors.push(`Catalog returned HTTP ${prodsRes.status}`);
        }

        lastFetchTimestampRef.current = Date.now();
        if (errors.length === 0) {
          setLoadError(null);
          setLastSyncedAt(new Date().toISOString());
        } else {
          setLoadError(errors.join(' · '));
        }
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Network interruption while syncing studio records.';
        setLoadError(message);
      } finally {
        if (!options?.silent) {
          setLoading(false);
        }
      }
    },
    []
  );

  const fetchProducts = useCallback(async () => {
    setProductsLoading(true);
    try {
      const res = await fetch('/api/admin/products', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success && data.products) {
        setProducts(data.products);
      }
    } catch {
      pushToast('error', 'Could not refresh catalog', 'Check your connection and retry.');
    } finally {
      setProductsLoading(false);
    }
  }, [pushToast]);

  const handleReconcileSync = async () => {
    setIsReconciling(true);
    try {
      const res = await fetch('/api/admin/sync', {
        method: 'POST',
        cache: 'no-store',
      });
      const data = await res.json();
      if (res.ok && data.success && data.report) {
        setSyncReport(data.report);
        await fetchAdminData({ silent: true });
        setLastSyncedAt(new Date().toISOString());
        pushToast(
          data.report.overall === 'healthy' ? 'success' : 'info',
          data.report.overall === 'healthy'
            ? 'Cloud & storefront synced'
            : 'Sync completed with notes',
          data.report.summary
        );
      } else {
        pushToast(
          'error',
          'Reconciliation did not complete',
          data.error || 'Retry in a few seconds.'
        );
      }
    } catch {
      pushToast('error', 'Network error during sync', 'Check your connection and try again.');
    } finally {
      setIsReconciling(false);
    }
  };

  // Initial load + Realtime + Visibility auto-sync + 60s background refresh
  useEffect(() => {
    if (!isAuthenticated) return;
    fetchAdminData();
    fetchSyncDiagnostics();

    const handleVisibilityResume = () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastFetchTimestampRef.current > 20_000) {
        fetchAdminData({ silent: true });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityResume);
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchAdminData({ silent: true });
      }
    }, 60_000);

    let cleanupRealtime: (() => void) | undefined;
    if (
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      const channel = supabase
        .channel('admin-live-updates')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'orders' },
          () => fetchAdminData({ silent: true })
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'subscribers' },
          () => fetchAdminData({ silent: true })
        )
        .subscribe();

      cleanupRealtime = () => {
        supabase.removeChannel(channel);
      };
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityResume);
      window.clearInterval(intervalId);
      cleanupRealtime?.();
    };
  }, [isAuthenticated, fetchAdminData, fetchSyncDiagnostics]);

  // Order Status Update (Optimistic with Rollback)
  const handleInstantStatusChange = async (
    orderId: string,
    newStatus: Order['status']
  ) => {
    const previousOrder = orders.find((o) => o.id === orderId);
    if (!previousOrder) return;

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
    if (selectedOrderModal?.id === orderId) {
      setSelectedOrderModal((prev) =>
        prev ? { ...prev, status: newStatus } : null
      );
    }

    setSavingStatusId(orderId);

    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ orderId, status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Server could not save status.');
      }

      const syncedLabel = data.sync?.sheetsSynced
        ? 'Cloud + Sheet saved'
        : data.sync?.cloudSynced
        ? 'Saved to cloud'
        : 'Saved locally';

      setStatusSaveFeedback((prev) => ({
        ...prev,
        [orderId]: { ok: true, text: syncedLabel },
      }));
      setLastSyncedAt(new Date().toISOString());
    } catch (err) {
      // Roll back optimistic state
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? previousOrder : o))
      );
      if (selectedOrderModal?.id === orderId) {
        setSelectedOrderModal(previousOrder);
      }
      const message =
        err instanceof Error ? err.message : 'Status update failed.';
      setStatusSaveFeedback((prev) => ({
        ...prev,
        [orderId]: { ok: false, text: 'Could not save' },
      }));
      pushToast('error', `Could not update ${orderId}`, message);
    } finally {
      setSavingStatusId(null);
      setTimeout(() => {
        setStatusSaveFeedback((prev) => {
          const next = { ...prev };
          delete next[orderId];
          return next;
        });
      }, 3000);
    }
  };

  // Deletion Handlers
  const handleDeleteOrder = async () => {
    if (!orderToDelete) return;
    setIsDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/orders?orderId=${encodeURIComponent(orderToDelete.id)}`,
        { method: 'DELETE', cache: 'no-store' }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        const deletedId = orderToDelete.id;
        setOrders((prev) => prev.filter((o) => o.id !== deletedId));
        setMetrics((prev) => ({
          ...prev,
          totalOrdersCount: Math.max(0, prev.totalOrdersCount - 1),
          totalRevenue: Math.max(
            0,
            prev.totalRevenue -
              (orderToDelete.status !== 'cancelled' ? orderToDelete.total : 0)
          ),
        }));
        if (selectedOrderModal?.id === deletedId) {
          setSelectedOrderModal(null);
        }
        setOrderToDelete(null);
        setLastSyncedAt(new Date().toISOString());
        pushToast(
          'success',
          `Removed order ${deletedId}`,
          data.cloudSynced ? 'Updated in Supabase Cloud.' : 'Removed locally.'
        );
      } else {
        pushToast(
          'error',
          'Could not remove order',
          data.error || 'Order may already have been deleted.'
        );
      }
    } catch {
      pushToast('error', 'Network error', 'Could not reach server to remove order.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteSubscriber = async () => {
    if (!subscriberToDelete) return;
    setIsDeleting(true);
    try {
      const res = await fetch(
        `/api/newsletter?email=${encodeURIComponent(subscriberToDelete.email)}`,
        { method: 'DELETE', cache: 'no-store' }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        const removedEmail = subscriberToDelete.email;
        setSubscribers((prev) =>
          prev.filter(
            (s) => s.email.toLowerCase() !== removedEmail.toLowerCase()
          )
        );
        setSubscriberToDelete(null);
        setLastSyncedAt(new Date().toISOString());
        pushToast('success', 'Contact removed', `${removedEmail} deleted from waitlists.`);
      } else {
        pushToast('error', 'Could not remove contact', data.error || 'Please retry.');
      }
    } catch {
      pushToast('error', 'Network error', 'Could not reach server to remove contact.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!productToDelete) return;
    setIsDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/products?slug=${encodeURIComponent(productToDelete.slug)}`,
        { method: 'DELETE', cache: 'no-store' }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        const removedName = productToDelete.name;
        setProducts((prev) =>
          prev.filter((p) => p.slug !== productToDelete.slug)
        );
        setProductToDelete(null);
        setLastSyncedAt(new Date().toISOString());
        pushToast(
          'success',
          `Removed ${removedName}`,
          data.cloudSynced ? 'Synced to cloud and storefront.' : 'Removed locally.'
        );
      } else {
        pushToast('error', 'Could not remove style', data.error || 'Please retry.');
      }
    } catch {
      pushToast('error', 'Network error', 'Could not reach server to remove style.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Product Toggles & Mutations (Optimistic with Rollback)
  const handleToggleProductVisibility = async (
    slug: string,
    currentHidden?: boolean
  ) => {
    const previousProducts = products;
    const nextHidden = !currentHidden;
    setProducts((prev) =>
      prev.map((p) =>
        p.slug === slug
          ? {
              ...p,
              hidden: nextHidden,
              publish_status: nextHidden ? 'draft' : 'published',
            }
          : p
      )
    );

    try {
      const res = await fetch('/api/admin/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          slug,
          action: 'toggle-visibility',
          hidden: nextHidden,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Visibility update failed.');
      }
      setLastSyncedAt(new Date().toISOString());
      pushToast(
        'success',
        nextHidden ? 'Style hidden from storefront' : 'Style visible on storefront',
        data.cloudSynced
          ? 'Synced live to Supabase Storage.'
          : data.syncError || 'Saved locally.'
      );
    } catch (err) {
      setProducts(previousProducts);
      pushToast(
        'error',
        'Could not update visibility',
        err instanceof Error ? err.message : 'Restored previous state.'
      );
    }
  };

  const handleToggleProductRestocking = async (
    slug: string,
    currentRestocking?: boolean
  ) => {
    const previousProducts = products;
    const nextRestocking = !currentRestocking;
    setProducts((prev) =>
      prev.map((p) =>
        p.slug === slug ? { ...p, restocking: nextRestocking } : p
      )
    );

    try {
      const res = await fetch('/api/admin/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          slug,
          action: 'toggle-restocking',
          restocking: nextRestocking,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Availability update failed.');
      }
      setLastSyncedAt(new Date().toISOString());
      pushToast(
        'success',
        nextRestocking ? 'Marked Restocking Soon' : 'Marked Open for Orders',
        data.cloudSynced
          ? 'Storefront updated immediately.'
          : data.syncError || 'Saved locally.'
      );
    } catch (err) {
      setProducts(previousProducts);
      pushToast(
        'error',
        'Could not update restocking status',
        err instanceof Error ? err.message : 'Restored previous state.'
      );
    }
  };

  const handleImageFileSelect = async (
    file: File,
    onSuccess: (url: string) => void
  ) => {
    setIsUploadingImage(true);
    setUploadFeedback('Resizing photo...');

    let fileToUpload: File = file;
    try {
      try {
        fileToUpload = await resizeImageToWebP(file, {
          maxDimension: 1200,
          quality: 0.85,
        });
      } catch {
        fileToUpload = file;
      }

      const kbSize = Math.round(fileToUpload.size / 1024);
      setUploadFeedback(`Uploading ${kbSize} KB image...`);

      const formData = new FormData();
      formData.append('file', fileToUpload);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        let errMsg = `Upload failed (${res.status})`;
        try {
          const errData = await res.json();
          if (errData.error) errMsg = errData.error;
        } catch {
          // ignore
        }
        throw new Error(errMsg);
      }

      const data = await res.json();
      if (data.success && data.url) {
        onSuccess(data.url);
        setUploadFeedback('Photo saved to cloud.');
        setTimeout(() => setUploadFeedback(null), 3500);
      } else {
        throw new Error(data.error || 'Server could not save photo.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload failed';
      setUploadFeedback(`Error: ${msg}`);

      if (fileToUpload && fileToUpload.size < 400 * 1024) {
        try {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              onSuccess(reader.result);
              setUploadFeedback('Attached compressed image.');
              setTimeout(() => setUploadFeedback(null), 3500);
            }
          };
          reader.readAsDataURL(fileToUpload);
          return;
        } catch {
          // ignore
        }
      }
      pushToast(
        'error',
        'Image upload failed',
        `${msg}. You can also paste an image link directly.`
      );
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSaveQuickStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickStockProduct) return;

    setIsSavingProduct(true);
    try {
      const res = await fetch('/api/admin/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          slug: quickStockProduct.slug,
          action: 'update-price-stock',
          price: quickStockProduct.price,
          stock: quickStockProduct.stock,
          sizes: quickStockProduct.sizes,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.product) {
        setProducts((prev) =>
          prev.map((p) => (p.slug === quickStockProduct.slug ? data.product : p))
        );
        setQuickStockProduct(null);
        setLastSyncedAt(new Date().toISOString());
        pushToast(
          'success',
          `Updated ${data.product.name}`,
          data.cloudSynced
            ? `₦${data.product.price.toLocaleString()} · ${data.product.stock} pairs synced to storefront.`
            : 'Saved locally.'
        );
      } else {
        pushToast(
          'error',
          'Could not update stock',
          data.error || 'Please try again.'
        );
      }
    } catch {
      pushToast('error', 'Network error', 'Could not reach server to update stock.');
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleSaveFullProduct = async (
    productData: Partial<Product>,
    isNew = false
  ) => {
    setIsSavingProduct(true);
    try {
      const res = await fetch('/api/admin/products', {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify(
          isNew ? productData : { slug: productData.slug, updates: productData }
        ),
      });
      const data = await res.json();
      if (res.ok && data.success && data.product) {
        if (isNew) {
          setProducts((prev) => [data.product, ...prev]);
          setIsAddProductOpen(false);
        } else {
          setProducts((prev) =>
            prev.map((p) => (p.slug === data.product.slug ? data.product : p))
          );
          setEditingProduct(null);
        }
        setLastSyncedAt(new Date().toISOString());
        pushToast(
          'success',
          isNew ? `Added ${data.product.name}` : `Saved ${data.product.name}`,
          data.cloudSynced
            ? 'Synced to Supabase Storage and storefront.'
            : 'Saved locally.'
        );
      } else {
        pushToast(
          'error',
          'Could not save style',
          data.error || 'Check required fields and try again.'
        );
      }
    } catch {
      pushToast('error', 'Network error', 'Could not reach server to save style.');
    } finally {
      setIsSavingProduct(false);
    }
  };

  const openOfflineModal = () => {
    const activeDefault =
      products.find((p) => !p.restocking && !p.hidden) || products[0];
    setOfflineForm({
      ...INITIAL_OFFLINE_FORM,
      productName: activeDefault?.name || INITIAL_OFFLINE_FORM.productName,
      colour:
        activeDefault?.colours?.[0]?.name ||
        activeDefault?.colour ||
        INITIAL_OFFLINE_FORM.colour,
      total: activeDefault?.price || INITIAL_OFFLINE_FORM.total,
    });
    setOfflineConfirmStep(false);
    setIsOfflineModalOpen(true);
  };

  const handleCreateOfflineOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offlineConfirmStep) {
      setOfflineConfirmStep(true);
      return;
    }

    setIsSubmittingOffline(true);
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify(offlineForm),
      });
      const data = await res.json();
      if (res.ok && data.success && data.order) {
        setOrders((prev) => [data.order, ...prev]);
        setMetrics((prev) => ({
          ...prev,
          totalOrdersCount: prev.totalOrdersCount + 1,
          totalRevenue: prev.totalRevenue + data.order.total,
          pendingFulfillmentsCount: prev.pendingFulfillmentsCount + 1,
        }));
        setIsOfflineModalOpen(false);
        setOfflineConfirmStep(false);
        setLastSyncedAt(new Date().toISOString());

        const channels: string[] = [];
        if (data.sync?.cloudSynced) channels.push('Cloud');
        if (data.sync?.sheetsSynced) channels.push('Google Sheets');
        if (data.sync?.telegramSent) channels.push('Telegram');

        pushToast(
          'success',
          `Logged ${data.order.id}`,
          channels.length > 0
            ? `Synced to ${channels.join(', ')}.`
            : 'Saved locally. Run Sync Now to verify cloud channels.'
        );
      } else {
        pushToast(
          'error',
          'Could not save offline order',
          data.error || 'Verify buyer details and try again.'
        );
      }
    } catch {
      pushToast(
        'error',
        'Network interruption',
        'Could not reach server while saving offline order.'
      );
    } finally {
      setIsSubmittingOffline(false);
    }
  };

  // Clipboard & CSV Export
  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const copyFilteredEmails = (list: Subscriber[]) => {
    const emails = list.map((s) => s.email).join(', ');
    navigator.clipboard.writeText(emails);
    setCopiedAllEmails(true);
    pushToast('success', `Copied ${list.length} email addresses`);
    setTimeout(() => setCopiedAllEmails(false), 2500);
  };

  const exportFilteredCSV = (list: Subscriber[], segmentLabel: string) => {
    const headers = 'Email,Name,Source,SubscribedAt,Tags\n';
    const rows = list
      .map(
        (s) =>
          `"${s.email}","${s.name || ''}","${s.source}","${s.subscribedAt}","${(
            s.tags || []
          ).join(';')}"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `noveq-${segmentLabel}-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    pushToast('success', 'CSV exported', `${list.length} contacts downloaded.`);
  };

  // Google Sheets Sync Handlers (uses server GOOGLE_SHEETS_WEBHOOK_URL without hardcoded client override)
  const testWebhook = async () => {
    setWebhookStatus('testing');
    setWebhookMessage('Checking Google Sheets webhook connection...');
    try {
      const res = await fetch('/api/admin/sheets', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success) {
        setWebhookStatus('healthy');
        setWebhookMessage(
          data.message || 'Webhook is live and responding cleanly.'
        );
        fetchSyncDiagnostics();
      } else {
        setWebhookStatus('error');
        setWebhookMessage(
          data.message || data.error || 'Webhook returned an error.'
        );
      }
    } catch (err: unknown) {
      setWebhookStatus('error');
      const msg = err instanceof Error ? err.message : String(err);
      setWebhookMessage(`Connection failed: ${msg}`);
    }
  };

  const handleSyncOrder = async (orderId: string) => {
    setSyncingOrderId(orderId);
    try {
      const res = await fetch('/api/admin/sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          action: 'sync_order',
          orderId,
        }),
      });
      const data = await res.json();
      setOrderSyncFeedback((prev) => ({
        ...prev,
        [orderId]: {
          success: Boolean(data.success),
          message: data.message || (data.success ? 'Synced' : 'Failed'),
        },
      }));
      if (data.success) {
        pushToast('success', `Synced ${orderId} to Google Sheets`);
        fetchSyncDiagnostics();
      } else {
        pushToast('error', `Sync failed for ${orderId}`, data.message);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sync failed';
      setOrderSyncFeedback((prev) => ({
        ...prev,
        [orderId]: { success: false, message: msg },
      }));
    } finally {
      setSyncingOrderId(null);
    }
  };

  const handleSyncAllOrders = async () => {
    setIsSyncingAll(true);
    setSyncSummary(null);
    try {
      const res = await fetch('/api/admin/sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ action: 'sync_all' }),
      });
      const data = await res.json();
      if (data.results) {
        const newFeedback: Record<
          string,
          { success: boolean; message: string }
        > = {};
        data.results.forEach(
          (r: { orderId: string; success: boolean; message: string }) => {
            newFeedback[r.orderId] = { success: r.success, message: r.message };
          }
        );
        setOrderSyncFeedback((prev) => ({ ...prev, ...newFeedback }));
        setSyncSummary({
          total: data.total,
          succeeded: data.succeeded,
          failed: data.failed,
        });
        fetchSyncDiagnostics();
        pushToast(
          data.failed === 0 ? 'success' : 'info',
          `Sheets sync finished`,
          `${data.succeeded} of ${data.total} orders synced.`
        );
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sync all failed';
      setWebhookMessage(msg);
      pushToast('error', 'Sheets bulk sync failed', msg);
    } finally {
      setIsSyncingAll(false);
    }
  };

  // Derived View Data
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      let matchesStatus = true;
      if (filterStatus === 'sourcing') {
        matchesStatus =
          order.status === 'sourcing' || order.status === 'processing';
      } else if (filterStatus === 'out for delivery') {
        matchesStatus =
          order.status === 'out for delivery' || order.status === 'shipped';
      } else if (filterStatus !== 'all') {
        matchesStatus = order.status === filterStatus;
      }

      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.customer.fullName.toLowerCase().includes(q) ||
        order.customer.email.toLowerCase().includes(q) ||
        order.customer.phone.includes(searchQuery) ||
        order.customer.city.toLowerCase().includes(q) ||
        order.items.some((i) => i.product.name.toLowerCase().includes(q));

      return matchesStatus && matchesSearch;
    });
  }, [orders, filterStatus, searchQuery]);

  const statusCounts = useMemo(
    () => ({
      all: orders.length,
      paid: orders.filter((o) => o.status === 'paid').length,
      sourcing: orders.filter(
        (o) => o.status === 'sourcing' || o.status === 'processing'
      ).length,
      outForDelivery: orders.filter(
        (o) => o.status === 'out for delivery' || o.status === 'shipped'
      ).length,
      delivered: orders.filter((o) => o.status === 'delivered').length,
      cancelled: orders.filter((o) => o.status === 'cancelled').length,
    }),
    [orders]
  );

  const uniqueCustomers = useMemo<CustomerSummary[]>(() => {
    const map = new Map<string, CustomerSummary>();
    for (const order of orders) {
      const key = (order.customer.email || order.customer.phone)
        .toLowerCase()
        .trim();
      const existing = map.get(key);
      if (!existing) {
        map.set(key, {
          fullName: order.customer.fullName,
          phone: order.customer.phone,
          email: order.customer.email,
          city: order.customer.city,
          state: order.customer.state,
          orderCount: 1,
          totalSpent: order.payment.status === 'success' ? order.total : 0,
          lastOrderDate: order.createdAt,
        });
      } else {
        existing.orderCount += 1;
        if (order.payment.status === 'success') {
          existing.totalSpent += order.total;
        }
        if (new Date(order.createdAt) > new Date(existing.lastOrderDate)) {
          existing.lastOrderDate = order.createdAt;
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders]);

  const totalPairsSold = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'cancelled')
        .reduce(
          (sum, o) =>
            sum + o.items.reduce((iSum, item) => iSum + item.quantity, 0),
          0
        ),
    [orders]
  );

  const activeInProgress =
    statusCounts.paid + statusCounts.sourcing + statusCounts.outForDelivery;

  const avgOrderValue = useMemo(() => {
    const active = orders.filter((o) => o.status !== 'cancelled');
    if (active.length === 0) return 0;
    return Math.round(metrics.totalRevenue / active.length);
  }, [orders, metrics.totalRevenue]);

  const nov27Count = useMemo(
    () => subscribers.filter(isNov27Subscriber).length,
    [subscribers]
  );
  const restockCount = useMemo(
    () => subscribers.filter(isRestockSubscriber).length,
    [subscribers]
  );
  const restockingStylesCount = useMemo(
    () =>
      products.filter(
        (p) =>
          Boolean(p.restocking) ||
          p.stock <= 0 ||
          p.sizes.every((s) => !s.available)
      ).length,
    [products]
  );
  const openStylesCount = Math.max(0, products.length - restockingStylesCount);

  if (isAuthChecking) {
    return (
      <div className="min-h-screen bg-[var(--surface-canvas)] flex items-center justify-center">
        <RefreshCw className="w-5 h-5 text-[var(--ink-secondary)] animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <AdminAuthGate
        passwordInput={passwordInput}
        authError={authError}
        isSubmitting={isLoggingIn}
        onPasswordChange={setPasswordInput}
        onSubmit={handleLogin}
      />
    );
  }

  const syncOverall = syncReport?.overall ?? (loadError ? 'degraded' : 'healthy');

  return (
    <div className="min-h-screen bg-[var(--surface-canvas)] text-[var(--ink-primary)]">
      {/* Sculpted Toast Stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed top-20 right-4 sm:right-6 z-[var(--z-toast)] flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto p-3.5 rounded-2xl border shadow-[0_14px_36px_-14px_rgba(42,27,21,0.18)] flex items-start justify-between gap-3 text-xs backdrop-blur-md ${
                toast.tone === 'success'
                  ? 'bg-emerald-50/95 border-emerald-200/90 text-emerald-950'
                  : toast.tone === 'error'
                  ? 'bg-red-50/95 border-red-200/90 text-red-950'
                  : 'bg-[var(--surface-elevated)]/95 border-[var(--hairline-strong)] text-[var(--ink-primary)]'
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {toast.tone === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                ) : toast.tone === 'error' ? (
                  <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                ) : (
                  <Cloud className="w-4 h-4 text-[var(--ink-muted)] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0 space-y-0.5">
                  <div className="font-medium leading-snug">{toast.title}</div>
                  {toast.detail && (
                    <div className="text-[11px] opacity-85 leading-snug">
                      {toast.detail}
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="p-1 rounded-full hover:bg-black/5 shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Frosted Studio Top Rail */}
      <header className="sticky top-0 z-[var(--z-nav)] backdrop-blur-md bg-[var(--surface-glass)] border-b border-[var(--hairline)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-editorial text-xl tracking-tight text-[var(--ink-primary)]">
              NOVEQ
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium text-[var(--ink-secondary)] bg-[var(--surface-elevated)] border border-[var(--hairline)]">
              Studio
            </span>

            {/* Live Sync Health Pill (Static semantic indicator) */}
            <button
              type="button"
              onClick={() => {
                setIsSyncPanelOpen((prev) => !prev);
                if (!syncReport) fetchSyncDiagnostics();
              }}
              className={`press-tactile hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border cursor-pointer transition-[background-color,border-color,transform] duration-[150ms] ${
                syncOverall === 'healthy'
                  ? 'bg-emerald-50/90 text-emerald-900 border-emerald-200/90 hover:bg-emerald-100/70'
                  : syncOverall === 'degraded'
                  ? 'bg-amber-50/90 text-amber-950 border-amber-200/90 hover:bg-amber-100/70'
                  : 'bg-red-50/90 text-red-900 border-red-200/90 hover:bg-red-100/70'
              }`}
              title="Inspect cloud and Google Sheets sync status"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  syncOverall === 'healthy'
                    ? 'bg-emerald-700'
                    : syncOverall === 'degraded'
                    ? 'bg-amber-600'
                    : 'bg-red-700'
                }`}
                aria-hidden="true"
              />
              <span>
                {isReconciling
                  ? 'Syncing...'
                  : syncOverall === 'healthy'
                  ? 'Cloud Synced'
                  : syncOverall === 'degraded'
                  ? 'Sync Needs Check'
                  : 'Sync Offline'}
              </span>
              {lastSyncedAt && (
                <span className="font-mono text-[10px] opacity-75 tabular-nums hidden lg:inline">
                  · {formatRelativeSyncTime(lastSyncedAt)}
                </span>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openOfflineModal}
              className="studio-btn studio-btn--primary"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Log Sale</span>
            </button>

            <button
              type="button"
              onClick={handleReconcileSync}
              disabled={loading || isReconciling}
              title="Sync cloud orders, catalog, waitlists, and storefront"
              className="studio-btn studio-btn--action"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[var(--ink-muted)] ${
                  loading || isReconciling ? 'animate-spin' : ''
                }`}
              />
              <span className="hidden sm:inline">
                {isReconciling ? 'Syncing...' : 'Sync Now'}
              </span>
            </button>

            <a
              href={GOOGLE_SHEET_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="studio-btn studio-btn--action hidden md:inline-flex"
            >
              <span>Sheet</span>
              <ExternalLink className="w-3 h-3 text-[var(--ink-muted)]" />
            </a>

            <Link
              href="/shop"
              target="_blank"
              className="studio-btn studio-btn--action hidden md:inline-flex"
            >
              <span>Storefront</span>
              <ExternalLink className="w-3 h-3 text-[var(--ink-muted)]" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              title="Lock studio"
              className="studio-btn studio-btn--danger"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Lock</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9 space-y-6">
        {/* Studio Page Title */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight text-[var(--ink-primary)] text-balance">
              Store &amp; Order Command
            </h1>
            <p className="text-xs text-[var(--ink-muted)] mt-1 text-pretty">
              Authoritative cloud operations for Drop 001 orders, EU 34 to 44 inventory, waitlists, Google Sheets, and Telegram.
            </p>
          </div>
          <div className="text-[11px] font-mono text-[var(--ink-muted)] tabular-nums">
            {orders.length} orders · {products.length} styles · {subscribers.length} contacts
          </div>
        </div>

        {/* Calm Blame-Free Error Recovery Banner */}
        {loadError && (
          <div
            role="alert"
            className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200/90 text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-medium">Some studio feeds did not refresh cleanly</p>
                <p className="text-[11px] text-amber-900/90">{loadError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => fetchAdminData()}
              className="studio-btn studio-btn--action shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Sync</span>
            </button>
          </div>
        )}

        {/* Expandable Live Sync Diagnostics Panel */}
        {isSyncPanelOpen && (
          <AdminSyncHealthPanel
            report={syncReport}
            isReconciling={isReconciling}
            onReconcileNow={handleReconcileSync}
            onClose={() => setIsSyncPanelOpen(false)}
          />
        )}

        {/* Unified 4-Tile Interpreted KPI Bento (Double-Bezel Framing) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Tile 1: Gross Sales */}
          <div className="p-1 rounded-[22px] bg-[var(--surface-sunken)] border border-[var(--hairline)]">
            <div className="h-full p-4.5 bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-[18px] space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] font-medium">
                <span>Gross Sales</span>
                <TrendingUp className="w-3.5 h-3.5 text-emerald-700" />
              </div>
              <div className="text-2xl font-medium font-mono tracking-tight tabular-nums text-[var(--ink-primary)]">
                ₦{metrics.totalRevenue.toLocaleString()}
              </div>
              <p className="text-[11px] text-[var(--ink-muted)] tabular-nums">
                {totalPairsSold} pairs sold · Avg ₦{avgOrderValue.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Tile 2: Orders & Fulfillment */}
          <div className="p-1 rounded-[22px] bg-[var(--surface-sunken)] border border-[var(--hairline)]">
            <div className="h-full p-4.5 bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-[18px] space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] font-medium">
                <span>Fulfillment Queue</span>
                <ShoppingBag className="w-3.5 h-3.5 text-[var(--ink-secondary)]" />
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-2xl font-medium font-mono tracking-tight tabular-nums text-[var(--ink-primary)]">
                  {orders.length}
                </span>
                <span
                  className={`text-[11px] font-medium ${
                    activeInProgress === 0
                      ? 'text-[var(--severity-low)]'
                      : 'text-[var(--severity-medium)]'
                  }`}
                >
                  {activeInProgress === 0
                    ? 'All clear'
                    : `${activeInProgress} active`}
                </span>
              </div>
              <p className="text-[11px] text-[var(--ink-muted)] tabular-nums">
                {statusCounts.delivered} delivered · {statusCounts.paid} awaiting studio
              </p>
            </div>
          </div>

          {/* Tile 3: Catalog Availability */}
          <div className="p-1 rounded-[22px] bg-[var(--surface-sunken)] border border-[var(--hairline)]">
            <div className="h-full p-4.5 bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-[18px] space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] font-medium">
                <span>Catalog Availability</span>
                <Package className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
              </div>
              <div className="text-2xl font-medium font-mono tracking-tight tabular-nums text-[var(--ink-primary)]">
                {openStylesCount}{' '}
                <span className="text-sm font-normal text-[var(--ink-muted)]">
                  / {products.length} open
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
                <span className="tabular-nums">
                  {restockingStylesCount} restocking
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-medium underline underline-offset-2 cursor-pointer"
                >
                  Manage stock
                </button>
              </div>
            </div>
          </div>

          {/* Tile 4: Studio Sync & Waitlist Health (Signature Live Tile) */}
          <div className="p-1 rounded-[22px] bg-[var(--surface-sunken)] border border-[var(--hairline)]">
            <div className="h-full p-4.5 bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-[18px] flex flex-col justify-between space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--ink-muted)]">
                  Cloud Sync &amp; Audience
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsSyncPanelOpen((prev) => !prev);
                    if (!syncReport) fetchSyncDiagnostics();
                  }}
                  className={`text-[11px] font-medium underline underline-offset-2 cursor-pointer ${
                    syncOverall === 'healthy'
                      ? 'text-[var(--severity-low)]'
                      : 'text-[var(--severity-medium)]'
                  }`}
                >
                  {syncOverall === 'healthy' ? 'Synced' : 'Inspect'}
                </button>
              </div>

              <div className="flex items-baseline justify-between gap-2">
                <div className="font-mono text-2xl font-medium tabular-nums text-[var(--ink-primary)]">
                  {subscribers.length}
                </div>
                <span className="text-[11px] font-mono text-[var(--ink-faint)] tabular-nums">
                  {formatRelativeSyncTime(lastSyncedAt)}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setSubscriberSegment('restock');
                    setActiveTab('subscribers');
                  }}
                  className="press-tactile flex-1 px-2.5 py-1.5 rounded-lg bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)] border border-[var(--hairline)] text-[11px] text-[var(--ink-primary)] text-left transition-colors cursor-pointer tabular-nums"
                >
                  <span className="font-mono font-medium text-[var(--ink-secondary)]">
                    {restockCount}
                  </span>{' '}
                  Restock
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubscriberSegment('nov27');
                    setActiveTab('subscribers');
                  }}
                  className="press-tactile flex-1 px-2.5 py-1.5 rounded-lg bg-[var(--surface-sunken)] hover:bg-[var(--surface-hover)] border border-[var(--hairline)] text-[11px] text-[var(--ink-primary)] text-left transition-colors cursor-pointer tabular-nums"
                >
                  <span className="font-mono font-medium text-[var(--ink-secondary)]">
                    {nov27Count}
                  </span>{' '}
                  Campaign
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Segmented Tab Dock (Alpha-Layered Sunken Track + Scroll-Aware Edge Fade) */}
        <nav
          aria-label="Studio sections"
          className="flex items-center gap-1 p-1.5 bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-2xl scroll-fade-x"
        >
          {[
            {
              id: 'orders' as const,
              label: `Orders (${orders.length})`,
              icon: ShoppingBag,
            },
            {
              id: 'products' as const,
              label: `Catalog (${products.length})`,
              icon: Layers,
            },
            {
              id: 'dashboard' as const,
              label: 'Insights & Sizes',
              icon: TrendingUp,
            },
            {
              id: 'subscribers' as const,
              label: `Waitlists (${subscribers.length})`,
              icon: Mail,
            },
            {
              id: 'customers' as const,
              label: `Clients (${uniqueCustomers.length})`,
              icon: Users,
            },
            {
              id: 'sheets' as const,
              label: 'Sheets & Books',
              icon: FileSpreadsheet,
            },
            {
              id: 'bot' as const,
              label: 'Bot Studio',
              icon: Bot,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`press-tactile inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl transition-[background-color,color,transform] duration-[140ms] ease-[cubic-bezier(0.23,1,0.32,1)] whitespace-nowrap min-h-[38px] cursor-pointer ${
                  isActive
                    ? 'bg-[var(--ink-primary)] text-[var(--surface-elevated)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-raised)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Tab Views */}
        {activeTab === 'orders' && (
          <AdminOrdersTab
            orders={orders}
            filteredOrders={filteredOrders}
            statusCounts={statusCounts}
            loading={loading}
            filterStatus={filterStatus}
            searchQuery={searchQuery}
            expandedOrderId={expandedOrderId}
            savingStatusId={savingStatusId}
            statusSaveFeedback={statusSaveFeedback}
            copiedId={copiedId}
            onFilterStatusChange={setFilterStatus}
            onSearchQueryChange={setSearchQuery}
            onToggleExpandOrder={setExpandedOrderId}
            onInstantStatusChange={handleInstantStatusChange}
            onCopy={copyToClipboard}
            onOpenOrderModal={setSelectedOrderModal}
            onRequestDeleteOrder={setOrderToDelete}
          />
        )}

        {activeTab === 'products' && (
          <AdminProductsTab
            products={products}
            productsLoading={productsLoading}
            onOpenAddModal={() => setIsAddProductOpen(true)}
            onToggleVisibility={handleToggleProductVisibility}
            onToggleRestocking={handleToggleProductRestocking}
            onOpenQuickStock={setQuickStockProduct}
            onOpenEditModal={setEditingProduct}
            onRequestDeleteProduct={setProductToDelete}
          />
        )}

        {activeTab === 'dashboard' && (
          <AdminMetricsTab
            orders={orders}
            products={products}
            statusCounts={statusCounts}
            onJumpToFilteredOrders={(status) => {
              setFilterStatus(status);
              setActiveTab('orders');
            }}
            onSwitchTab={setActiveTab}
          />
        )}

        {activeTab === 'subscribers' && (
          <AdminSubscribersTab
            subscribers={subscribers}
            searchQuery={subscribersSearch}
            segment={subscriberSegment}
            copiedId={copiedId}
            copiedAllEmails={copiedAllEmails}
            onSearchChange={setSubscribersSearch}
            onSegmentChange={setSubscriberSegment}
            onCopyEmail={copyToClipboard}
            onCopyFilteredEmails={copyFilteredEmails}
            onExportFilteredCSV={exportFilteredCSV}
            onRequestDeleteSubscriber={setSubscriberToDelete}
          />
        )}

        {activeTab === 'customers' && (
          <AdminClientsTab customers={uniqueCustomers} />
        )}

        {activeTab === 'sheets' && (
          <AdminSheetsTab
            orders={orders}
            sheetsSubTab={sheetsSubTab}
            webhookStatus={webhookStatus}
            webhookMessage={webhookMessage}
            sheetOrderIds={syncReport?.sheets.sheetOrderIds}
            supportsUpsert={Boolean(syncReport?.sheets.supportsUpsert)}
            isSyncingAll={isSyncingAll}
            syncSummary={syncSummary}
            syncingOrderId={syncingOrderId}
            orderSyncFeedback={orderSyncFeedback}
            iframeKey={iframeKey}
            onSubTabChange={setSheetsSubTab}
            onTestWebhook={testWebhook}
            onSyncAllOrders={handleSyncAllOrders}
            onSyncSingleOrder={handleSyncOrder}
            onReloadIframe={() => setIframeKey((p) => p + 1)}
            onDismissWebhook={() => setWebhookStatus('idle')}
            onDismissSyncSummary={() => setSyncSummary(null)}
          />
        )}

        {activeTab === 'bot' && (
          <AdminBotStudioTab
            subscribers={subscribers}
            products={products}
            onRefreshStoreData={() => {
              fetchAdminData({ silent: true });
              fetchProducts();
            }}
          />
        )}

        {/* Modals */}
        {quickStockProduct && (
          <AdminQuickStockModal
            product={quickStockProduct}
            isSaving={isSavingProduct}
            onChangeProduct={setQuickStockProduct}
            onClose={() => setQuickStockProduct(null)}
            onSave={handleSaveQuickStock}
          />
        )}

        {(isAddProductOpen || editingProduct) && (
          <AdminProductFormModal
            initialProduct={editingProduct}
            isNew={isAddProductOpen}
            isSaving={isSavingProduct}
            isUploading={isUploadingImage}
            uploadFeedback={uploadFeedback}
            onClose={() => {
              setIsAddProductOpen(false);
              setEditingProduct(null);
            }}
            onSave={handleSaveFullProduct}
            onUploadImage={handleImageFileSelect}
          />
        )}

        {isOfflineModalOpen && (
          <AdminOfflineOrderModal
            products={products}
            form={offlineForm}
            confirmStep={offlineConfirmStep}
            isSubmitting={isSubmittingOffline}
            onChangeForm={setOfflineForm}
            onSetConfirmStep={setOfflineConfirmStep}
            onSubmit={handleCreateOfflineOrder}
            onClose={() => setIsOfflineModalOpen(false)}
          />
        )}

        {selectedOrderModal && (
          <AdminOrderDetailModal
            order={selectedOrderModal}
            copiedId={copiedId}
            onCopyWaybill={copyToClipboard}
            onRequestDelete={setOrderToDelete}
            onClose={() => setSelectedOrderModal(null)}
          />
        )}

        {orderToDelete && (
          <AdminConfirmModal
            title="Remove Order Record"
            subtitle="Permanent removal from studio ledger"
            details={[
              { label: 'Order Reference', value: orderToDelete.id },
              { label: 'Buyer', value: orderToDelete.customer.fullName },
              {
                label: 'Amount',
                value: `₦${orderToDelete.total.toLocaleString()}`,
              },
              { label: 'Status', value: orderToDelete.status },
            ]}
            warningText="Removing this order deletes it permanently from cloud storage and cannot be undone."
            confirmLabel="Remove Order"
            cancelLabel="Keep Order"
            isBusy={isDeleting}
            onCancel={() => setOrderToDelete(null)}
            onConfirm={handleDeleteOrder}
          />
        )}

        {subscriberToDelete && (
          <AdminConfirmModal
            title="Remove Contact"
            subtitle="Delete contact from waitlists and subscriber records"
            details={[
              { label: 'Email', value: subscriberToDelete.email },
              ...(subscriberToDelete.name
                ? [{ label: 'Name', value: subscriberToDelete.name }]
                : []),
            ]}
            warningText="Are you sure you want to remove this contact from your subscriber list?"
            confirmLabel="Remove Contact"
            cancelLabel="Keep Contact"
            isBusy={isDeleting}
            onCancel={() => setSubscriberToDelete(null)}
            onConfirm={handleDeleteSubscriber}
          />
        )}

        {productToDelete && (
          <AdminConfirmModal
            title="Remove Footwear Style"
            subtitle="Remove style from catalog"
            details={[
              { label: 'Style', value: productToDelete.name },
              {
                label: 'Price',
                value: `₦${productToDelete.price.toLocaleString()}`,
              },
            ]}
            warningText="This permanently deletes the style from cloud storage. Tip: if you only want to pause orders, use Set Restocking or Hide instead."
            confirmLabel="Delete Style"
            cancelLabel="Keep Style"
            isBusy={isDeleting}
            onCancel={() => setProductToDelete(null)}
            onConfirm={handleDeleteProduct}
          />
        )}
      </div>
    </div>
  );
}
