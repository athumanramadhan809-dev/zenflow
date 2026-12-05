import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from 'react';
import { notificationService } from '../services/notificationService';
import { getStoredToken } from '../services/Api';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [toast, setToast] = useState(null);
  const [notifications, setNotifications] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToast({ id, message, type });

    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3500);
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!getStoredToken()) {
      setNotifications([]);
      return;
    }

    try {
      const res = await notificationService.getMyNotifications();
      const list = Array.isArray(res?.notifications) ? res.notifications : [];
      setNotifications(
        list.map((n) => ({
          id: n._id || n.id,
          recipientId: n.recipientId,
          title: n.title || 'Update',
          message: n.message || '',
          isRead: Boolean(n.isRead),
          createdAt: n.createdAt
            ? new Date(n.createdAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })
            : '',
        }))
      );
    } catch {
      // Fail silently if notifications endpoint is not reached yet
    }
  }, []);

  useEffect(() => {
    refreshNotifications();
  }, [refreshNotifications]);

  const addNotification = useCallback(
    async ({ recipientEmail, recipientId, title, message }) => {
      const fallbackEntry = {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        recipientEmail: recipientEmail || '',
        recipientId: recipientId || '',
        title: title || 'Notification',
        message: message || '',
        isRead: false,
        createdAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      try {
        await notificationService.createNotification({
          recipientEmail,
          recipientId,
          title,
          message,
        });
        await refreshNotifications();
      } catch {
        setNotifications((prev) => [fallbackEntry, ...prev]);
      }
    },
    [refreshNotifications]
  );

  const markAllAsReadForUser = useCallback(async () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
    try {
      await notificationService.markAllAsRead();
    } catch {
      // Ignore error if offline
    }
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  return (
    <NotificationContext.Provider
      value={{
        toast,
        notifications,
        showToast,
        addNotification,
        refreshNotifications,
        markAllAsReadForUser,
        clearToast,
      }}
    >
      {children}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm w-full">
          <div
            className={`rounded-xl px-4 py-3 shadow-lg border text-xs font-medium flex items-center justify-between gap-3 ${
              toast.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-800'
                : toast.type === 'success'
                ? 'bg-[#EFF6FF] border-[#2563EB]/40 text-[#1E3A8A]'
                : 'bg-white border-slate-200 text-slate-800'
            }`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={clearToast}
              className="text-slate-500 hover:text-slate-800 font-bold cursor-pointer"
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotification must be used inside a NotificationProvider');
  }
  return ctx;
}