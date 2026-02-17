import { toast } from "react-toastify";
import axios from "../api/axios";

const PREFIX = "/newnotifications";

export const getUsers = (params, cb) => {
    if (typeof params === "function") {
        cb = params;
        params = {};
    }
    const query = {
        per_page: params?.per_page ?? 10,
        page: params?.page ?? 1,
    };
    axios.get(`${PREFIX}/users`, { params: query })
        .then((response) => {
            const raw = response?.data?.data;
            if (!raw || typeof raw !== "object") {
                return cb({ items: [], total: 0, current_page: 1, per_page: 10 });
            }
            return cb({
                items: Array.isArray(raw.items) ? raw.items : [],
                total: Number(raw.total) || 0,
                current_page: Number(raw.current_page) || 1,
                per_page: Number(raw.per_page) || 10,
            });
        })
        .catch((err) => {
            cb(null, err);
        });
};

export const getBroadcasts = (params, cb) => {
    if (typeof params === "function") {
        cb = params;
        params = {};
    }
    const query = {
        per_page: params?.per_page ?? 10,
        page: params?.page ?? 1,
    };
    axios.get(`${PREFIX}/broadcasts`, { params: query })
        .then((response) => {
            const raw = response?.data?.data;
            if (!raw || typeof raw !== "object") {
                return cb({ items: [], total: 0, current_page: 1, per_page: 10 });
            }
            return cb({
                items: Array.isArray(raw.items) ? raw.items : [],
                total: Number(raw.total) || 0,
                current_page: Number(raw.current_page) || 1,
                per_page: Number(raw.per_page) || 10,
            });
        })
        .catch((err) => {
            cb(null, err);
        });
};

export const getBranches = (cb) => {
    axios.get(`${PREFIX}/branches`)
        .then((response) => {
            if (response?.data?.data != null) return cb(response.data.data);
            return cb(response?.data ?? []);
        })
        .catch((err) => {
            cb(null, err);
        });
};

export const getGroups = (cb) => {
    axios.get(`${PREFIX}/groups`)
        .then((response) => {
            if (response?.data?.data != null) return cb(response.data.data);
            return cb(response?.data ?? []);
        })
        .catch((err) => {
            cb(null, err);
        });
};

export const getGroup = (id, cb) => {
    axios.get(`${PREFIX}/groups/${id}`)
        .then((response) => {
            if (response?.data?.data != null) return cb(response.data.data);
            return cb(response?.data ?? null);
        })
        .catch((err) => {
            cb(null, err);
        });
};

export const createGroup = (payload, cb) => {
    axios.post(`${PREFIX}/groups`, payload)
        .then((response) => {
            const msg = response?.data?.message ?? "Group created successfully.";
            toast.success(msg, { toastId: "newnotif-group-create" });
            const data = response?.data?.data ?? response?.data;
            return cb(data);
        })
        .catch((err) => {
            cb(null, err);
        });
};

export const updateGroup = (id, payload, cb) => {
    axios.put(`${PREFIX}/groups/${id}`, payload)
        .then((response) => {
            const msg = response?.data?.message ?? "Group updated successfully.";
            toast.success(msg, { toastId: "newnotif-group-update" });
            const data = response?.data?.data ?? response?.data;
            return cb(data);
        })
        .catch((err) => {
            cb(null, err);
        });
};

export const deleteGroup = (id, cb) => {
    axios.delete(`${PREFIX}/groups/${id}`)
        .then((response) => {
            const msg = response?.data?.message ?? "Group deleted successfully.";
            toast.success(msg, { toastId: "newnotif-group-delete" });
            return cb(response?.data);
        })
        .catch((err) => {
            cb(null, err);
        });
};

export const addGroupMembers = (groupId, userIds, cb) => {
    axios.post(`${PREFIX}/groups/${groupId}/members`, { user_ids: userIds })
        .then((response) => {
            const msg = response?.data?.message ?? "Members added.";
            toast.success(msg, { toastId: "newnotif-members-add" });
            const data = response?.data?.data ?? response?.data;
            return cb(data);
        })
        .catch((err) => {
            cb(null, err);
        });
};

export const removeGroupMembers = (groupId, userIds, cb) => {
    axios.post(`${PREFIX}/groups/${groupId}/members/remove`, { user_ids: userIds })
        .then((response) => {
            const msg = response?.data?.message ?? "Members removed.";
            toast.success(msg, { toastId: "newnotif-members-remove" });
            const data = response?.data?.data ?? response?.data;
            return cb(data);
        })
        .catch((err) => {
            cb(null, err);
        });
};

export const setGroupMembers = (groupId, userIds, cb) => {
    const id = groupId != null && groupId !== "" ? Number(groupId) : NaN;
    if (Number.isNaN(id) || id < 1) {
        cb(null, new Error("Invalid group ID"));
        return;
    }
    const ids = Array.isArray(userIds) ? userIds.map((uid) => Number(uid)) : [];
    axios.put(`${PREFIX}/groups/${id}/members`, { user_ids: ids })
        .then((response) => {
            const msg = response?.data?.message ?? "Members updated.";
            toast.success(msg, { toastId: "newnotif-members-set" });
            const data = response?.data?.data ?? response?.data;
            return cb(data);
        })
        .catch((err) => {
            cb(null, err);
        });
};

export const sendNotification = (payload, cb) => {
    axios.post(`${PREFIX}/send`, payload)
        .then((response) => {
            const msg = response?.data?.message ?? "Notification sent successfully.";
            toast.success(msg, { toastId: "newnotif-send" });
            const data = response?.data?.data ?? response?.data;
            return cb(data);
        })
        .catch((err) => {
            cb(null, err);
        });
};

/**
 * Get list of recipients for a broadcast with seen/not seen status (super admin).
 */
export const getBroadcastRecipients = (broadcastId, cb) => {
    const id = broadcastId != null && broadcastId !== "" ? Number(broadcastId) : NaN;
    if (Number.isNaN(id) || id < 1) {
        cb(null, new Error("Invalid broadcast ID"));
        return;
    }
    axios.get(`${PREFIX}/broadcasts/${id}/recipients`)
        .then((response) => {
            const raw = response?.data?.data;
            if (!raw || typeof raw !== "object") {
                return cb({ recipients: [], title: "" });
            }
            return cb({
                recipients: Array.isArray(raw.recipients) ? raw.recipients : [],
                title: raw.title ?? "",
            });
        })
        .catch((err) => {
            cb(null, err);
        });
};
