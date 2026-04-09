import { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import { getUnreadNotificationCount } from "@/components/actions/NotificationActions";

const NEW_NOTIFICATION_TOAST_ID = "new-notifications";
let previousCount = 0;

/**
 * Returns the current unread notification count, refetches on mount and window focus,
 * and shows a toast when the count increases (new notifications arrived).
 * Skip fetching when enabled is false (e.g. for super admin who sends, not receives).
 *
 * @param {{ enabled?: boolean }} options - enabled: when false, no API call, returns 0 (default true)
 */
export function useUnreadNotificationCount(options = {}) {
    const { enabled = true } = options;
    const [count, setCount] = useState(0);

    const fetchCount = useCallback(() => {
        if (!enabled) return;
        getUnreadNotificationCount((n) => {
            if (n > previousCount && n > 0) {
                toast.error("You have new notifications", {
                    toastId: NEW_NOTIFICATION_TOAST_ID,
                    autoClose: false,
                    closeButton: true,
                });
            }
            previousCount = n;
            setCount(n);
        });
    }, [enabled]);

    useEffect(() => {
        if (!enabled) {
            setCount(0);
            return;
        }
        fetchCount();
        const onFocus = () => fetchCount();
        window.addEventListener("focus", onFocus);
        return () => window.removeEventListener("focus", onFocus);
    }, [enabled, fetchCount]);

    return enabled ? count : 0;
}
