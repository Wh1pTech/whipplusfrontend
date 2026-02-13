import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Router from "next/router";
import { ROLE } from "@/components/constants/AppConstant";
import { getBroadcasts, getBroadcastRecipients } from "@/components/actions/NewnotificationsActions";

const PER_PAGE = 10;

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

const RecipientsModal = ({ show, onClose, broadcastId, broadcastTitle }) => {
    const [recipients, setRecipients] = useState([]);
    const [title, setTitle] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!show || !broadcastId) return;
        setLoading(true);
        setTitle(broadcastTitle || "");
        getBroadcastRecipients(broadcastId, (result, err) => {
            setLoading(false);
            if (result && !err) {
                setRecipients(result.recipients || []);
                if (result.title) setTitle(result.title);
            } else {
                setRecipients([]);
            }
        });
    }, [show, broadcastId, broadcastTitle]);

    if (!show) return null;

    const seen = recipients.filter((r) => r.seen);
    const notSeen = recipients.filter((r) => !r.seen);

    return (
        <div className="modal fade show d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 10000000 }} tabIndex={-1}>
            <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg modal-fullscreen-sm-down">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Who saw this notification</h5>
                        <button type="button" className="btn-close" onClick={onClose} aria-label="Close" />
                    </div>
                    <div className="modal-body">
                        {title && <p className="text-muted small mb-3">&quot;{title}&quot;</p>}
                        {loading ? (
                            <p className="mb-0">Loading…</p>
                        ) : (
                            <>
                                <h6 className="text-success mt-2">Seen ({seen.length})</h6>
                                {seen.length === 0 ? (
                                    <p className="small text-muted">No one has seen it yet.</p>
                                ) : (
                                    <ul className="list-group list-group-flush mb-3">
                                        {seen.map((r) => (
                                            <li key={r.id} className="list-group-item d-flex justify-content-between align-items-center py-2">
                                                <span>{r.name || r.email || `User #${r.id}`}</span>
                                                <small className="text-muted">{r.read_at ? formatDate(r.read_at) : ""}</small>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                <h6 className="text-secondary mt-2">Not seen ({notSeen.length})</h6>
                                {notSeen.length === 0 ? (
                                    <p className="small text-muted">Everyone has seen it.</p>
                                ) : (
                                    <ul className="list-group list-group-flush">
                                        {notSeen.map((r) => (
                                            <li key={r.id} className="list-group-item py-2">
                                                {r.name || r.email || `User #${r.id}`}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </>
                        )}
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const SentNotificationsView = () => {
    const user = useSelector((state) => state.data.user);
    const [items, setItems] = useState([]);
    const [total, setTotal] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [recipientsModal, setRecipientsModal] = useState({ show: false, id: null, title: "" });
    const isSuperAdmin = user?.role === ROLE.SUPERADMIN;

    const loadPage = useCallback((page) => {
        setLoading(true);
        getBroadcasts({ per_page: PER_PAGE, page }, (result, err) => {
            setLoading(false);
            if (result && !err) {
                setItems(result.items || []);
                setTotal(result.total || 0);
                setCurrentPage(result.current_page || 1);
            }
        });
    }, []);

    useEffect(() => {
        if (!isSuperAdmin) {
            Router.replace("/dashboard");
            return;
        }
        loadPage(currentPage);
    }, [isSuperAdmin, currentPage, loadPage]);

    if (!isSuperAdmin) return null;

    const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));

    return (
        <div className="container-fluid py-4">
            <div className="d-flex align-items-center justify-content-between mb-4">
                <h4 className="mb-0">All Notifications</h4>
            </div>
            {loading && items.length === 0 ? (
                <p>Loading…</p>
            ) : (
                <>
                    <div className="table-responsive">
                        <table className="table table-bordered">
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Description</th>
                                    <th>Target</th>
                                    <th>Sent at</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.length === 0 ? (
                                    <tr>
                                        <td colSpan={5}>No sent notifications yet.</td>
                                    </tr>
                                ) : (
                                    items.map((b) => (
                                        <tr
                                            key={b.id}
                                            role="button"
                                            tabIndex={0}
                                            onClick={() => setRecipientsModal({ show: true, id: b.id, title: b.title || "" })}
                                            onKeyDown={(e) => e.key === "Enter" && setRecipientsModal({ show: true, id: b.id, title: b.title || "" })}
                                            className="cursor-pointer"
                                            style={{ cursor: "pointer" }}
                                        >
                                            <td>{b.title || "—"}</td>
                                            <td>{b.description ? (b.description.length > 80 ? b.description.slice(0, 80) + "…" : b.description) : "—"}</td>
                                            <td>
                                                {b.target_names && b.target_names.length
                                                    ? `${b.target_names.join(", ")} (${b.target_type === "branch" ? "Branch" : "Group"})`
                                                    : b.target_type === "branch"
                                                    ? "Branches"
                                                    : "Groups"}
                                            </td>
                                            <td>{formatDate(b.created_at)}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    {total > PER_PAGE && (
                        <div className="d-flex justify-content-between align-items-center mt-3">
                            <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary"
                                disabled={currentPage <= 1}
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            >
                                Previous
                            </button>
                            <span className="small text-muted">
                                Page {currentPage} of {totalPages} ({total} total)
                            </span>
                            <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary"
                                disabled={currentPage >= totalPages}
                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </>
            )}
            <RecipientsModal
                show={recipientsModal.show}
                onClose={() => setRecipientsModal((p) => ({ ...p, show: false }))}
                broadcastId={recipientsModal.id}
                broadcastTitle={recipientsModal.title}
            />
        </div>
    );
};

export default SentNotificationsView;
