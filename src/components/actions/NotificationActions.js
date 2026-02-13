import axios from "../api/axios";

const PREFIX = "/newnotifications/notifications";

/**
 * Get current user's notifications (paginated).
 * @param {{ per_page?: number, page?: number }} params
 * @param {function} cb - callback(result, err) with result = { items, total, current_page, per_page }
 */
export const getNotifications = (params, cb) => {
    if (typeof params === "function") {
        cb = params;
        params = {};
    }
    const query = {
        per_page: params?.per_page ?? 15,
        page: params?.page ?? 1,
    };
    axios.get(PREFIX, { params: query })
        .then((response) => {
            const raw = response?.data?.data;
            if (!raw || typeof raw !== "object") {
                return cb({ items: [], total: 0, current_page: 1, per_page: 15 });
            }
            return cb({
                items: Array.isArray(raw.items) ? raw.items : [],
                total: Number(raw.total) || 0,
                current_page: Number(raw.current_page) || 1,
                per_page: Number(raw.per_page) || 15,
            });
        })
        .catch((err) => {
            cb(null, err);
        });
};

/**
 * Get unread notification count (for sidebar badge).
 * @param {function} cb - callback(count, err) with count as number
 */
export const getUnreadNotificationCount = (cb) => {
    axios.get(`${PREFIX}/unread-count`)
        .then((response) => {
            const n = response?.data?.data?.unread_count;
            return cb(typeof n === "number" ? n : 0);
        })
        .catch(() => {
            cb(0);
        });
};

/**
 * Mark a notification as read.
 */
export const markNotificationRead = (id, cb) => {
    axios.post(`${PREFIX}/${id}/read`)
        .then((response) => {
            cb?.(response?.data ?? true);
        })
        .catch((err) => {
            cb?.(null, err);
        });
};
