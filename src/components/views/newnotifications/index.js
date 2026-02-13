import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import Router from "next/router";
import { ROLE } from "@/components/constants/AppConstant";
import {
    getBranches,
    getGroups,
    getGroup,
    getUsers,
    createGroup,
    updateGroup,
    deleteGroup,
    setGroupMembers,
    sendNotification,
} from "@/components/actions/NewnotificationsActions";
import Select from "react-select";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

const NewnotificationsView = () => {
    const user = useSelector((state) => state.data.user);
    const [activeTab, setActiveTab] = useState("groups");
    const [groups, setGroups] = useState([]);
    const [branches, setBranches] = useState([]);
    const [loadingGroups, setLoadingGroups] = useState(true);
    const [loadingBranches, setLoadingBranches] = useState(true);

    // Group form (create / edit)
    const [showGroupForm, setShowGroupForm] = useState(false);
    const [editingGroupId, setEditingGroupId] = useState(null);
    const [groupName, setGroupName] = useState("");
    const [groupDescription, setGroupDescription] = useState("");
    const [groupFormSaving, setGroupFormSaving] = useState(false);
    // Create group: user list and selected ids (only when creating)
    const [createGroupUsers, setCreateGroupUsers] = useState([]);
    const [createGroupUserIds, setCreateGroupUserIds] = useState([]);
    const [loadingCreateGroupUsers, setLoadingCreateGroupUsers] = useState(false);

    // Manage members modal
    const [showMembersModal, setShowMembersModal] = useState(false);
    const [membersGroupId, setMembersGroupId] = useState(null);
    const [membersGroupName, setMembersGroupName] = useState("");
    const [groupMembersList, setGroupMembersList] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [selectedUserIds, setSelectedUserIds] = useState([]);
    const [loadingMembers, setLoadingMembers] = useState(false);
    const [savingMembers, setSavingMembers] = useState(false);

    // Send form
    const [sendTitle, setSendTitle] = useState("");
    const [sendDescription, setSendDescription] = useState("");
    const [sendTargetType, setSendTargetType] = useState("branch");
    const [sendTargetIds, setSendTargetIds] = useState([]);
    const [sending, setSending] = useState(false);

    const isSuperAdmin = user?.role === ROLE.SUPERADMIN;
    const initialFetchDoneRef = useRef(false);

    const loadGroups = useCallback(() => {
        setLoadingGroups(true);
        getGroups((data, err) => {
            setLoadingGroups(false);
            if (data && Array.isArray(data)) setGroups(data);
        });
    }, []);

    const loadBranches = useCallback(() => {
        setLoadingBranches(true);
        getBranches((data, err) => {
            setLoadingBranches(false);
            if (data && Array.isArray(data)) setBranches(data);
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
        loadGroups();
        loadBranches();
    }, [isSuperAdmin, loadGroups, loadBranches]);

    const openCreateGroup = () => {
        setEditingGroupId(null);
        setGroupName("");
        setGroupDescription("");
        setCreateGroupUserIds([]);
        setCreateGroupUsers([]);
        setShowGroupForm(true);
        setLoadingCreateGroupUsers(true);
        getUsers({ per_page: 500 }, (list, err) => {
            setLoadingCreateGroupUsers(false);
            setCreateGroupUsers(Array.isArray(list) ? list : []);
        });
    };

    const openEditGroup = (g) => {
        setEditingGroupId(g.id);
        setGroupName(g.name || "");
        setGroupDescription(g.description || "");
        setShowGroupForm(true);
    };

    const saveGroup = () => {
        if (!groupName.trim()) return;
        setGroupFormSaving(true);
        const payload = { name: groupName.trim(), description: groupDescription.trim() };
        const done = (data, err) => {
            setGroupFormSaving(false);
            setShowGroupForm(false);
            loadGroups();
        };
        if (editingGroupId) {
            updateGroup(editingGroupId, payload, done);
        } else {
            createGroup(payload, (data, err) => {
                if (err || !data) {
                    setGroupFormSaving(false);
                    return;
                }
                const newId = data.id ?? data;
                if (newId && createGroupUserIds.length > 0) {
                    setGroupMembers(newId, createGroupUserIds, (membersData, membersErr) => {
                        setGroupFormSaving(false);
                        setShowGroupForm(false);
                        loadGroups();
                    });
                } else {
                    setGroupFormSaving(false);
                    setShowGroupForm(false);
                    loadGroups();
                }
            });
        }
    };

    const handleDeleteGroup = (g) => {
        confirmAlert({
            title: "Delete group?",
            message: `Are you sure you want to delete "${g.name}"?`,
            buttons: [
                { label: "No", className: "btn btn-outline-secondary" },
                {
                    label: "Yes",
                    className: "btn btn-primary",
                    onClick: () => {
                        deleteGroup(g.id, (data, err) => {
                            if (data != null) loadGroups();
                        });
                    },
                },
            ],
        });
    };

    const openMembersModal = (g) => {
        setMembersGroupId(g.id);
        setMembersGroupName(g.name || "Group");
        setGroupMembersList([]);
        setSelectedUserIds([]);
        setAllUsers([]);
        setShowMembersModal(true);
        setLoadingMembers(true);
        let done = 0;
        const maybeDone = () => {
            done += 1;
            if (done === 2) setLoadingMembers(false);
        };
        getGroup(g.id, (groupData, err) => {
            if (groupData?.users) {
                const ids = groupData.users.map((u) => u.id);
                setGroupMembersList(groupData.users);
                setSelectedUserIds(ids);
            }
            maybeDone();
        });
        getUsers({ per_page: 500 }, (list, err) => {
            setAllUsers(Array.isArray(list) ? list : []);
            maybeDone();
        });
    };

    const saveMembers = () => {
        if (membersGroupId == null) return;
        setSavingMembers(true);
        setGroupMembers(membersGroupId, selectedUserIds, (data, err) => {
            setSavingMembers(false);
            if (data != null) {
                setShowMembersModal(false);
                loadGroups();
            }
        });
    };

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
                if (data != null) {
                    setSendTitle("");
                    setSendDescription("");
                    setSendTargetIds([]);
                }
            }
        );
    };

    if (!isSuperAdmin) return null;

    const branchOptions = branches.map((b) => ({ value: b.id, label: b.name || `Branch ${b.id}` }));
    const groupOptions = groups.map((g) => ({ value: g.id, label: (g.name || `Group ${g.id}`) + ` (${g.users_count ?? 0})` }));
    const targetOptions = sendTargetType === "branch" ? branchOptions : groupOptions;

    const userOptions = allUsers.map((u) => ({
        value: u.id,
        label: u.email || u.name || `User ${u.id}`,
    }));
    const selectedValues = userOptions.filter((o) => selectedUserIds.includes(o.value));

    return (
        <div className="container-fluid py-4">
            <h4 className="mb-4">Send Notifications</h4>
            <ul className="nav nav-tabs mb-4">
                <li className="nav-item">
                    <button
                        type="button"
                        className={`nav-link ${activeTab === "groups" ? "active" : ""}`}
                        onClick={() => setActiveTab("groups")}
                    >
                        User Groups
                    </button>
                </li>
                <li className="nav-item">
                    <button
                        type="button"
                        className={`nav-link ${activeTab === "send" ? "active" : ""}`}
                        onClick={() => setActiveTab("send")}
                    >
                        Send Notification
                    </button>
                </li>
            </ul>

            {activeTab === "groups" && (
                <div>
                    <div className="mb-3">
                        <button type="button" className="btn btn-primary" onClick={openCreateGroup}>
                            <i className="bi bi-plus me-1" /> Create Group
                        </button>
                    </div>
                    {loadingGroups ? (
                        <p>Loading groups...</p>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Description</th>
                                        <th>Members</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {groups.length === 0 ? (
                                        <tr>
                                            <td colSpan={4}>No groups yet. Create one to target users by group.</td>
                                        </tr>
                                    ) : (
                                        groups.map((g) => (
                                            <tr key={g.id}>
                                                <td>{g.name}</td>
                                                <td>{g.description || "—"}</td>
                                                <td>{g.users_count ?? 0}</td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-primary me-1"
                                                        onClick={() => openEditGroup(g)}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-secondary me-1"
                                                        onClick={() => openMembersModal(g)}
                                                    >
                                                        Members
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() => handleDeleteGroup(g)}
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {activeTab === "send" && (
                <div className="card card-body" style={{ maxWidth: "600px" }}>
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
                        <Select
                            isMulti
                            options={targetOptions}
                            value={targetOptions.filter((o) => sendTargetIds.includes(o.value))}
                            onChange={(selected) => setSendTargetIds((selected || []).map((s) => s.value))}
                            placeholder={`Select ${sendTargetType === "branch" ? "branches" : "groups"}...`}
                            className="react-select-container"
                        />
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
            )}

            {showGroupForm && (
                <div className="modal show d-block" style={{ background: "rgba(0,0,0,0.5)", zIndex: 10000000 }}>
                    <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg modal-fullscreen-sm-down">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">{editingGroupId ? "Edit Group" : "Create Group"}</h5>
                                <button type="button" className="btn-close" onClick={() => setShowGroupForm(false)} />
                            </div>
                            <div className="modal-body">
                                <div className="mb-3">
                                    <label className="form-label">Name *</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={groupName}
                                        onChange={(e) => setGroupName(e.target.value)}
                                        placeholder="Group name"
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Description</label>
                                    <textarea
                                        className="form-control"
                                        rows={2}
                                        value={groupDescription}
                                        onChange={(e) => setGroupDescription(e.target.value)}
                                        placeholder="Optional"
                                    />
                                </div>
                                {!editingGroupId && (
                                    <div className="mb-3">
                                        <label className="form-label">Add members (optional)</label>
                                        {loadingCreateGroupUsers ? (
                                            <p className="text-muted small mb-0">Loading users…</p>
                                        ) : (
                                            <Select
                                                isMulti
                                                options={createGroupUsers.map((u) => ({
                                                    value: u.id,
                                                    label: u.email || u.name || `User ${u.id}`,
                                                }))}
                                                value={(createGroupUsers.map((u) => ({ value: u.id, label: u.email || u.name || `User ${u.id}` }))).filter((o) => createGroupUserIds.includes(o.value))}
                                                onChange={(selected) => setCreateGroupUserIds((selected || []).map((s) => s.value))}
                                                placeholder="Search and select users..."
                                                className="react-select-container"
                                            />
                                        )}
                                    </div>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowGroupForm(false)}>
                                    Cancel
                                </button>
                                <button type="button" className="btn btn-primary" disabled={groupFormSaving || !groupName.trim()} onClick={saveGroup}>
                                    {groupFormSaving ? "Saving…" : "Save"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showMembersModal && (
                <div className="modal show d-block" style={{ background: "rgba(0,0,0,0.5)", zIndex: 10000000 }}>
                    <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg modal-fullscreen-sm-down">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Manage members: {membersGroupName}</h5>
                                <button type="button" className="btn-close" onClick={() => setShowMembersModal(false)} />
                            </div>
                            <div className="modal-body">
                                {loadingMembers ? (
                                    <p>Loading…</p>
                                ) : (
                                    <>
                                        <label className="form-label">Select users in this group</label>
                                        <Select
                                            isMulti
                                            options={userOptions}
                                            value={selectedValues}
                                            onChange={(selected) => setSelectedUserIds((selected || []).map((s) => s.value))}
                                            placeholder="Search and select users..."
                                            className="react-select-container"
                                        />
                                    </>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowMembersModal(false)}>
                                    Cancel
                                </button>
                                <button type="button" className="btn btn-primary" disabled={savingMembers} onClick={saveMembers}>
                                    {savingMembers ? "Saving…" : "Save members"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default NewnotificationsView;
