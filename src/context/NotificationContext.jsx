import React, { createContext, useState, useEffect, useContext, useCallback, useRef } from 'react';
import api from '../api';
import { AuthContext } from './AuthContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pendingApprovalCount, setPendingApprovalCount] = useState(0);
  const [toasts, setToasts] = useState([]);
  const reconnectTimerRef = useRef(null);

  const showToast = useCallback((type, message) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5500);
  }, []);

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const refreshNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      setPendingApprovalCount(0);
      return;
    }
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(data.unread_count || 0);

      if (user.role === 'ADMIN') {
        const pendingRes = await api.get('/billing/invoices?approval_status=PENDING_APPROVAL');
        setPendingApprovalCount(Array.isArray(pendingRes.data) ? pendingRes.data.length : 0);
      }
    } catch {
      // Silently ignore transient polling errors
    }
  }, [user]);

  // Initial load + gentle 20s backup sync
  useEffect(() => {
    refreshNotifications();
    if (!user) return;
    const timer = setInterval(refreshNotifications, 20000);
    return () => clearInterval(timer);
  }, [user, refreshNotifications]);

  // Real-time SSE listener for instant in-app notifications
  useEffect(() => {
    if (!user) return;
    const token = localStorage.getItem('token');
    if (!token) return;

    let cancelled = false;
    let controller = null;

    const connectStream = async () => {
      if (cancelled) return;
      controller = new AbortController();
      const base = (api.defaults.baseURL || '').replace(/\/$/, '');
      try {
        const res = await fetch(`${base}/notifications/stream`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        if (!res.ok || !res.body) {
          throw new Error(`SSE status ${res.status}`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let buffer = '';

        while (!cancelled) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const blocks = buffer.split('\n\n');
          buffer = blocks.pop() || '';

          for (const block of blocks) {
            if (!block.trim() || block.startsWith(':')) continue;
            let eventName = 'message';
            const dataLines = [];
            for (const line of block.split('\n')) {
              if (line.startsWith('event:')) {
                eventName = line.slice(6).trim();
              } else if (line.startsWith('data:')) {
                dataLines.push(line.slice(5).trim());
              }
            }
            if (eventName === 'notification' && dataLines.length > 0) {
              try {
                const incoming = JSON.parse(dataLines.join('\n'));
                setNotifications((prev) => {
                  if (prev.some((n) => n.id === incoming.id)) return prev;
                  return [incoming, ...prev];
                });
                if (!incoming.is_read) {
                  setUnreadCount((c) => c + 1);
                }
                if (user.role === 'ADMIN' && (incoming.type === 'BILL_SUBMITTED' || incoming.type === 'BILL_RESUBMITTED')) {
                  setPendingApprovalCount((c) => c + 1);
                }

                const toastKind =
                  incoming.type === 'BILL_REJECTED'
                    ? 'error'
                    : incoming.type === 'BILL_APPROVED' || incoming.type === 'BILL_SENT_TO_CUSTOMER'
                    ? 'info'
                    : 'info';
                showToast(
                  toastKind,
                  incoming.rejection_reason
                    ? `${incoming.title} — Reason: ${incoming.rejection_reason}`
                    : `${incoming.title}: ${incoming.message}`
                );

                window.dispatchEvent(new CustomEvent('notifications:received', { detail: incoming }));
              } catch {
                // Ignore malformed payload
              }
            }
          }
        }
      } catch (err) {
        if (err.name !== 'AbortError' && !cancelled) {
          reconnectTimerRef.current = setTimeout(connectStream, 3000);
        }
      }
    };

    connectStream();

    return () => {
      cancelled = true;
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (controller) controller.abort();
    };
  }, [user, showToast]);

  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // Ignore
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch {
      // Ignore
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        pendingApprovalCount,
        refreshNotifications,
        markAsRead,
        markAllRead,
        showToast,
      }}
    >
      {children}

      {/* Global Instant Notification & Toast Stack */}
      <div className="no-print fixed bottom-4 right-4 z-[90] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-2.5 px-4 py-3 rounded-xl shadow-2xl border text-sm font-medium transition-all backdrop-blur-md ${
              t.type === 'error'
                ? 'bg-[#241418] border-red-400/40 text-red-200'
                : t.type === 'info'
                ? 'bg-[#191C23] border-[#E5C158]/40 text-[#F6F4EF]'
                : 'bg-[#13231D] border-emerald-400/40 text-emerald-200'
            }`}
          >
            <span className="shrink-0 mt-0.5">
              {t.type === 'error' ? (
                <AlertCircle size={17} />
              ) : t.type === 'info' ? (
                <Info size={17} />
              ) : (
                <CheckCircle2 size={17} />
              )}
            </span>
            <span className="flex-1 leading-snug">{t.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="shrink-0 opacity-60 hover:opacity-100"
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};
