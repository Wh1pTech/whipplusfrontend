import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import Router from "next/router";
import { ROLE } from "@/components/constants/AppConstant";
import { getBranches, getGroups, sendNotification } from "@/components/actions/NewnotificationsActions";
import Select from "react-select";

const SendView = () => {
    const user = useSelector((state) => state.data.user);
    const [branches, setBranches] = useState([]);
    const [groups, setGroups] = useState([]);
    const [loadingBranches, setLoadingBranches] = useState(true);
    const [loadingGroups, setLoadingGroups] = useState(true);

    const [sendTitle, setSendTitle] = useState("");
    const [sendDescription, setSendDescription] = useState("");
    const [sendTargetType, setSendTargetType] = useState("branch");
    const [sendTargetIds, setSendTargetIds] = useState([]);
    const [sending, setSending] = useState(false);

    const isSuperAdmin = user?.role === ROLE.SUPERADMIN;
    const initialFetchDoneRef = useRef(false);

    const loadBranches = useCallback(() => {
        setLoadingBranches(true);
        getBranches((data, err) => {
            setLoadingBranches(false);
            if (data && Array.isArray(data)) setBranches(data);
        });
    }, []);

    const loadGroups = useCallback(() => {
        setLoadingGroups(true);
        getGroups((data, err) => {
            setLoadingGroups(false);
            if (data && Array.isArray(data)) setGroups(data);
        });
    }, []);

    useEffect(() => {
        if (!isSuperAdmin) {
            initialFetchDoneRef.current = false;
            Router.replace("/dashboard");
            return;
        }
        if (initialFetchDoneRef.current) return;
        initialFetchDoneRef.current = true;
        loadBranches();
        loadGroups();
    }, [isSuperAdmin, loadBranches, loadGroups]);

    const sendPayload = () => {
        if (!sendTitle.trim()) return;
        if (!Array.isArray(sendTargetIds) || sendTargetIds.length === 0) return;
        setSending(true);
        sendNotification(
            {
                title: sendTitle.trim(),
                description: sendDescription.trim(),
                target_type: sendTargetType,
                target_ids: sendTargetIds,
            },
            (data, err) => {
                setSending(false);
                // Keep form so "Send Notification" button stays enabled for another send
            }
        );
    };

    if (!isSuperAdmin) return null;

    const branchOptions = branches.map((b) => ({ value: b.id, label: b.name || `Branch ${b.id}` }));
    const groupOptions = groups.map((g) => ({ value: g.id, label: (g.name || `Group ${g.id}`) + ` (${g.users_count ?? 0})` }));
    const targetOptions = sendTargetType === "branch" ? branchOptions : groupOptions;

    return (
        <div className="container-fluid py-4">
            <div className="d-flex align-items-center justify-content-between mb-4">
                <h4 className="mb-0">Send Notification</h4>
            </div>
            <div className="card card-body" >
                <div className="mb-3">
                    <label className="form-label">Title *</label>
                    <input
                        type="text"
                        className="form-control"
                        value={sendTitle}
                        onChange={(e) => setSendTitle(e.target.value)}
                        placeholder="Notification title"
                    />
                </div>
                <div className="mb-3">
                    <label className="form-label">Description</label>
                    <textarea
                        className="form-control"
                        rows={3}
                        value={sendDescription}
                        onChange={(e) => setSendDescription(e.target.value)}
                        placeholder="Optional description"
                    />
                </div>
                <div className="mb-3">
                    <label className="form-label">Send to</label>
                    <div className="d-flex gap-3 mb-2">
                        <label className="form-check">
                            <input
                                type="radio"
                                name="target_type"
                                className="form-check-input"
                                checked={sendTargetType === "branch"}
                                onChange={() => { setSendTargetType("branch"); setSendTargetIds([]); }}
                            />
                            <span className="form-check-label">Branches</span>
                        </label>
                        <label className="form-check">
                            <input
                                type="radio"
                                name="target_type"
                                className="form-check-input"
                                checked={sendTargetType === "group"}
                                onChange={() => { setSendTargetType("group"); setSendTargetIds([]); }}
                            />
                            <span className="form-check-label">User Groups</span>
                        </label>
                    </div>
                    {(loadingBranches && sendTargetType === "branch") || (loadingGroups && sendTargetType === "group") ? (
                        <p className="text-muted small">Loading…</p>
                    ) : (
                        <Select
                            isMulti
                            options={targetOptions}
                            value={targetOptions.filter((o) => sendTargetIds.includes(o.value))}
                            onChange={(selected) => setSendTargetIds((selected || []).map((s) => s.value))}
                            placeholder={`Select ${sendTargetType === "branch" ? "branches" : "groups"}...`}
                            className="react-select-container"
                        />
                    )}
                </div>
                <button
                    type="button"
                    className="btn btn-primary"
                    disabled={sending || !sendTitle.trim() || sendTargetIds.length === 0}
                    onClick={sendPayload}
                >
                    {sending ? "Sending…" : "Send Notification"}
                </button>
            </div>
        </div>
    );
};

export default SendView;
