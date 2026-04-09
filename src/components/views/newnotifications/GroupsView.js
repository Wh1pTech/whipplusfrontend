import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import Router from "next/router";
import { ROLE } from "@/components/constants/AppConstant";
import {
    getGroups,
    getGroup,
    getUsers,
    createGroup,
    updateGroup,
    deleteGroup,
    setGroupMembers,
} from "@/components/actions/NewnotificationsActions";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

const PER_PAGE = 10;

const GroupsView = () => {
    const user = useSelector((state) => state.data.user);
    const [groups, setGroups] = useState([]);
    const [loadingGroups, setLoadingGroups] = useState(true);

    const [showGroupForm, setShowGroupForm] = useState(false);
    const [editingGroupId, setEditingGroupId] = useState(null);
    const [groupName, setGroupName] = useState("");
    const [groupDescription, setGroupDescription] = useState("");
    const [groupFormSaving, setGroupFormSaving] = useState(false);
    const [createGroupUserIds, setCreateGroupUserIds] = useState([]);

    const [showMembersModal, setShowMembersModal] = useState(false);
    const [membersGroupId, setMembersGroupId] = useState(null);
    const [membersGroupName, setMembersGroupName] = useState("");
    const [groupMembersList, setGroupMembersList] = useState([]);
    const [selectedUserIds, setSelectedUserIds] = useState([]);
    const [loadingMembers, setLoadingMembers] = useState(false);
    const [savingMembers, setSavingMembers] = useState(false);

    const [usersPage, setUsersPage] = useState(1);
    const [usersTotal, setUsersTotal] = useState(0);
    const [usersItems, setUsersItems] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [usersContext, setUsersContext] = useState(null);

    const isSuperAdmin = user?.role === ROLE.SUPERADMIN;
    const initialFetchDoneRef = useRef(false);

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
        loadGroups();
    }, [isSuperAdmin, loadGroups]);

    const loadUsersPage = useCallback((page, context) => {
        setLoadingUsers(true);
        getUsers({ per_page: PER_PAGE, page }, (result, err) => {
            setLoadingUsers(false);
            if (result && !err) {
                setUsersItems(result.items || []);
                setUsersTotal(result.total || 0);
                setUsersPage(result.current_page || 1);
            }
        });
    }, []);

    const openCreateGroup = () => {
        setEditingGroupId(null);
        setGroupName("");
        setGroupDescription("");
        setCreateGroupUserIds([]);
        setShowGroupForm(true);
        setUsersContext("create");
        setUsersPage(1);
        setUsersItems([]);
        setUsersTotal(0);
        loadUsersPage(1, "create");
    };

    const openEditGroup = (g) => {
        setEditingGroupId(g.id);
        setGroupName(g.name || "");
        setGroupDescription(g.description || "");
        setShowGroupForm(true);
    };

    const saveGroup = () => {
        if (!groupName.trim()) return;
        if (!editingGroupId && createGroupUserIds.length === 0) return;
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
        setShowMembersModal(true);
        setLoadingMembers(true);
        setUsersContext("members");
        setUsersPage(1);
        setUsersItems([]);
        setUsersTotal(0);
        getGroup(g.id, (groupData, err) => {
            setLoadingMembers(false);
            if (groupData?.users) {
                setSelectedUserIds(groupData.users.map((u) => u.id));
                setGroupMembersList(groupData.users);
            }
            loadUsersPage(1, "members");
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

    const toggleUserSelection = (userId, isCreateContext) => {
        if (isCreateContext) {
            setCreateGroupUserIds((prev) =>
                prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
            );
        } else {
            setSelectedUserIds((prev) =>
                prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
            );
        }
    };

    const totalPages = Math.max(1, Math.ceil(usersTotal / PER_PAGE));

    if (!isSuperAdmin) return null;

    return (
        <div className="container-fluid py-4">
            <div className="d-flex align-items-center justify-content-between mb-4">
                <h4 className="mb-0">User Groups</h4>
            </div>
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
                                        <label className="form-label">Add members * — page {usersPage} of {totalPages}</label>
                                        {loadingUsers ? (
                                            <p className="text-muted small mb-0">Loading users…</p>
                                        ) : (
                                            <>
                                                <ul className="list-group list-group-flush mb-2" style={{ maxHeight: "200px", overflowY: "auto" }}>
                                                    {usersItems.map((u) => (
                                                        <li key={u.id} className="list-group-item d-flex align-items-center">
                                                            <input
                                                                type="checkbox"
                                                                className="form-check-input me-2"
                                                                checked={createGroupUserIds.includes(u.id)}
                                                                onChange={() => toggleUserSelection(u.id, true)}
                                                            />
                                                            <span>{u.email || u.name || `User ${u.id}`}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                                {usersTotal > PER_PAGE && (
                                                    <div className="d-flex justify-content-between align-items-center">
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-secondary"
                                                            disabled={usersPage <= 1}
                                                            onClick={() => loadUsersPage(usersPage - 1, "create")}
                                                        >
                                                            Previous
                                                        </button>
                                                        <span className="small text-muted">
                                                            {usersTotal} total
                                                        </span>
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-secondary"
                                                            disabled={usersPage >= totalPages}
                                                            onClick={() => loadUsersPage(usersPage + 1, "create")}
                                                        >
                                                            Next
                                                        </button>
                                                    </div>
                                                )}
                                                {createGroupUserIds.length > 0 && (
                                                    <p className="small text-muted mt-1 mb-0">{createGroupUserIds.length} user(s) selected</p>
                                                )}
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowGroupForm(false)}>
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    disabled={groupFormSaving || !groupName.trim() || (!editingGroupId && createGroupUserIds.length === 0)}
                                    onClick={saveGroup}
                                >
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
                                <label className="form-label">Select users — page {usersPage} of {totalPages}</label>
                                {(loadingMembers || (loadingUsers && usersItems.length === 0)) ? (
                                    <p>Loading…</p>
                                ) : (
                                    <>
                                        <ul className="list-group list-group-flush mb-2" style={{ maxHeight: "250px", overflowY: "auto" }}>
                                            {usersItems.map((u) => (
                                                <li key={u.id} className="list-group-item d-flex align-items-center">
                                                    <input
                                                        type="checkbox"
                                                        className="form-check-input me-2"
                                                        checked={selectedUserIds.includes(u.id)}
                                                        onChange={() => toggleUserSelection(u.id, false)}
                                                    />
                                                    <span>{u.email || u.name || `User ${u.id}`}</span>
                                                </li>
                                            ))}
                                        </ul>
                                        {usersTotal > PER_PAGE && (
                                            <div className="d-flex justify-content-between align-items-center">
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-secondary"
                                                    disabled={usersPage <= 1}
                                                    onClick={() => loadUsersPage(usersPage - 1, "members")}
                                                >
                                                    Previous
                                                </button>
                                                <span className="small text-muted">{usersTotal} total</span>
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-secondary"
                                                    disabled={usersPage >= totalPages}
                                                    onClick={() => loadUsersPage(usersPage + 1, "members")}
                                                >
                                                    Next
                                                </button>
                                            </div>
                                        )}
                                        <p className="small text-muted mt-1 mb-0">{selectedUserIds.length} user(s) selected</p>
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

export default GroupsView;
