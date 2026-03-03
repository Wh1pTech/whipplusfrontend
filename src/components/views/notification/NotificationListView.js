import React, { useCallback, useEffect, useState } from "react";
import { getNotifications, markNotificationRead } from "@/components/actions/NotificationActions";

const PER_PAGE = 15;

const firstNWords = (text, n = 10) => {
    if (!text || typeof text !== "string") return "";
    const words = text.trim().split(/\s+/);
    if (words.length <= n) return text.trim();
    return words.slice(0, n).join(" ") + " …";
};

const formatDate = (str) => {
    if (!str) return "—";
    try {
        let s = String(str).trim();
        if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(s) && !/Z$|[-+]\d{2}:?\d{2}$/.test(s)) {
            s = s.replace(" ", "T") + "Z";
        }
        const d = new Date(s);
        if (isNaN(d.getTime())) return str;
        return new Intl.DateTimeFormat(undefined, {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        }).format(d);
    } catch {
        return str;
    }
};

const NotificationListView = () => {
    const [items, setItems] = useState([]);
    const [total, setTotal] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [detailNotification, setDetailNotification] = useState(null);

    const loadPage = useCallback((page) => {
        setLoading(true);
        getNotifications({ per_page: PER_PAGE, page }, (result, err) => {
            setLoading(false);
            if (result && !err) {
                setItems(result.items || []);
                setTotal(result.total || 0);
                setCurrentPage(result.current_page || 1);
            }
        });
    }, []);

    useEffect(() => {
        loadPage(currentPage);
    }, [currentPage, loadPage]);

    const handleNotificationClick = (n) => {
        if (!n.read_at) {
            markNotificationRead(n.id, () => {
                setItems((prev) =>
                    prev.map((item) =>
                        item.id === n.id ? { ...item, read_at: new Date().toISOString() } : item
                    )
                );
            });
        }
        setDetailNotification(n);
    };

    const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));

    return (
        <div className="container-fluid py-4 px-3 px-md-4" style={{ maxWidth: "720px" }}>
            <div className="d-flex align-items-center gap-3 mb-4">
                <div className="rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center" style={{ width: 48, height: 48 }}>
                    <i className="bi bi-bell-fill text-primary" style={{ fontSize: "1.25rem" }} />
                </div>
                <div>
                    <h4 className="mb-0 fw-semibold">Notifications</h4>
                    <p className="text-muted small mb-0">Updates and messages</p>
                </div>
            </div>

            {loading && items.length === 0 ? (
                <div className="d-flex flex-column gap-3">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="rounded-3 border bg-white p-3" style={{ minHeight: 88 }}>
                            <div className="placeholder-glow">
                                <span className="placeholder col-6 rounded" />
                                <span className="placeholder col-4 rounded ms-2" />
                                <span className="placeholder col-12 rounded mt-2 d-block" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : items.length === 0 ? (
                <div className="rounded-3 border bg-white text-center py-5 px-3">
                    <div className="rounded-circle bg-light d-inline-flex align-items-center justify-content-center mb-3" style={{ width: 64, height: 64 }}>
                        <i className="bi bi-bell text-muted" style={{ fontSize: "1.75rem" }} />
                    </div>
                    <h6 className="text-muted fw-normal mb-1">No notifications yet</h6>
                    <p className="text-muted small mb-0">When you get notifications, they’ll show up here.</p>
                </div>
            ) : (
                <>
                    <div className="d-flex flex-column gap-2">
                        {items.map((n) => (
                            <div
                                key={n.id}
                                role="button"
                                tabIndex={0}
                                onClick={() => handleNotificationClick(n)}
                                onKeyDown={(e) => e.key === "Enter" && handleNotificationClick(n)}
                                className={`rounded-3 border bg-white p-3 shadow-sm transition-opacity ${!n.read_at ? "border-primary border-opacity-25" : "border-opacity-25"} ${n.read_at ? "opacity-75" : ""}`}
                                style={{
                                    cursor: "pointer",
                                    borderLeft: !n.read_at ? "4px solid var(--bs-primary)" : undefined,
                                }}
                            >
                                <div className="d-flex justify-content-between align-items-start gap-2">
                                    <div className="flex-grow-1 min-w-0">
                                        <div className="d-flex align-items-center gap-2 flex-wrap">
                                            <span className={`fw-semibold ${n.read_at ? "text-body" : "text-dark"}`}>
                                                {n.title || "Notification"}
                                            </span>
                                            {!n.read_at && (
                                                <span className="badge rounded-pill bg-primary" style={{ fontSize: "0.65rem" }}>New</span>
                                            )}
                                        </div>
                                        {n.description && (
                                            <p className="mb-0 mt-1 small text-muted text-break" style={{ lineHeight: 1.4 }}>
                                                {(() => {
                                                    const words = n.description.split(/\s+/);
                                                    const firstTen = words.slice(0, 3).join(' ');
                                                    return words.length > 3 ? firstTen + ' ...' : firstTen;
                                                })()}
                                            </p>
                                        )}
                                    </div>
                                    <span className="small text-muted text-nowrap flex-shrink-0">{formatDate(n.created_at)}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {total > PER_PAGE && (
                        <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top">
                            <button
                                type="button"
                                className="btn btn-outline-primary btn-sm"
                                disabled={currentPage <= 1}
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            >
                                <i className="bi bi-chevron-left me-1" />
                                Previous
                            </button>
                            <span className="small text-muted">
                                Page {currentPage} of {totalPages}
                            </span>
                            <button
                                type="button"
                                className="btn btn-outline-primary btn-sm"
                                disabled={currentPage >= totalPages}
                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            >
                                Next
                                <i className="bi bi-chevron-right ms-1" />
                            </button>
                        </div>
                    )}

                    {detailNotification && (
                        <div className="modal fade show d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 10000000 }} tabIndex={-1}>
                            <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg modal-fullscreen-sm-down">
                                <div className="modal-content">
                                    <div className="modal-header">
                                        <h5 className="modal-title">{detailNotification.title || "Notification"}</h5>
                                        <button type="button" className="btn-close" onClick={() => setDetailNotification(null)} aria-label="Close" />
                                    </div>
                                    <div className="modal-body">
                                        {detailNotification.description ? (
                                            <p className="mb-0 text-break" style={{ lineHeight: 1.5, whiteSpace: "pre-wrap" }}>
                                                {detailNotification.description}
                                            </p>
                                        ) : (
                                            <p className="mb-0 text-muted">No description.</p>
                                        )}
                                        <p className="small text-muted mt-3 mb-0">{formatDate(detailNotification.created_at)}</p>
                                    </div>
                                    <div className="modal-footer">
                                        <button type="button" className="btn btn-primary" onClick={() => setDetailNotification(null)}>
                                            Close
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default NotificationListView;
