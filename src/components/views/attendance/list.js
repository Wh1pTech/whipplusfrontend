import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { getAttendanceList, getAttendanceBranches, signoutAllUsers, exportAttendance } from "@/components/actions/AttendanceActions";
import can from "@/components/store/can";
import { useRouter } from "next/router";
import { formatToKualaLumpurTime } from "@/utils/dateFormatter";

const AttendanceListPage = () => {
    const user = useSelector(state => state.data.user);
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [attendanceData, setAttendanceData] = useState([]);
    const [branches, setBranches] = useState([]);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedBranch, setSelectedBranch] = useState('all');
    const [pagination, setPagination] = useState({
        current_page: 1,
        per_page: 50,
        total: 0,
        last_page: 1
    });
    const [expandedDeviceIds, setExpandedDeviceIds] = useState({}); // Track expanded device IDs
    const [signoutDate, setSignoutDate] = useState(new Date().toISOString().split('T')[0]);
    const [signoutTime, setSignoutTime] = useState(new Date().toTimeString().slice(0, 5)); // HH:mm format
    const [signingOut, setSigningOut] = useState(false);

    // CSV export modal state
    const [showCsvModal, setShowCsvModal] = useState(false);
    const [csvStartDate, setCsvStartDate] = useState(selectedDate);
    const [csvEndDate, setCsvEndDate] = useState(selectedDate);
    const [csvDownloading, setCsvDownloading] = useState(false);

    const openCsvModal = () => {
        setCsvStartDate(selectedDate);
        setCsvEndDate(selectedDate);
        setShowCsvModal(true);
    };

    const closeCsvModal = () => {
        setShowCsvModal(false);
    };

    const handleCsvDownloadConfirm = () => {
        // Validate dates
        if (csvStartDate && csvEndDate && csvStartDate > csvEndDate) {
            toast.error('Start date must be before or equal to end date');
            return;
        }

        setCsvDownloading(true);
        toast.info('Preparing download...');

        const params = {
            start_date: csvStartDate || undefined,
            end_date: csvEndDate || undefined
        };

        if (selectedBranch !== 'all') {
            params.branch_id = selectedBranch;
        }

        exportAttendance(params, (data, err, headers) => {
            setCsvDownloading(false);
            if (err) {
                console.error('Export error:', err);
                const errorMessage = err?.response?.data?.message || err?.message || 'Failed to export attendance';
                toast.error(errorMessage);
                return;
            }

            if (!data) {
                toast.error('No data returned for export');
                return;
            }

            const blob = new Blob([data], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            let filename = `attendance_${csvStartDate || 'all'}_${csvEndDate || 'all'}_${selectedBranch === 'all' ? 'all_branches' : selectedBranch}.csv`;

            // Try to read filename from headers if provided
            try {
                const disposition = headers && headers['content-disposition'];
                if (disposition) {
                    const match = disposition.match(/filename=\"?([^\";]+)\"?/);
                    if (match) filename = match[1];
                }
            } catch (e) {
                // ignore
            }

            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            toast.success('Downloaded attendance CSV successfully');
            setShowCsvModal(false);
        });
    };

    const hasViewBranchAttendance = can('access', 'view branch attendance');
    const hasSwitchAttendance = can('access', 'switch attendance on off');
    const isAdminUser = hasSwitchAttendance && hasViewBranchAttendance;

    // Format device ID for display (compact view)
    const formatDeviceId = (deviceId) => {
        if (!deviceId || deviceId === '-') return '-';
        const maxLength = 30;
        if (deviceId.length <= maxLength) {
            return deviceId;
        }
        return deviceId.substring(0, maxLength) + '...';
    };

    // Toggle device details expansion
    const toggleDeviceDetails = (recordId) => {
        setExpandedDeviceIds(prev => ({
            ...prev,
            [recordId]: !prev[recordId]
        }));
    };

    useEffect(() => {
        if (!isAdminUser) {
            router.push('/attendance');
            return;
        }
        loadBranches();
    }, [isAdminUser]);

    useEffect(() => {
        if (isAdminUser) {
            loadAttendanceData();
        }
    }, [selectedDate, selectedBranch, pagination.current_page, isAdminUser]);

    const loadBranches = () => {
        getAttendanceBranches((response, err) => {
            if (response && response.success) {
                const branchList = response.data || [];
                const enabledBranches = branchList.filter(branch => branch.attendance_enabled !== false);
                setBranches(enabledBranches);
            } else if (err) {
                console.error('Failed to load branches:', err);
            }
        });
    };

    const loadAttendanceData = () => {
        setLoading(true);
        const params = {
            start_date: selectedDate,
            end_date: selectedDate,
            per_page: pagination.per_page,
            page: pagination.current_page
        };

        if (selectedBranch !== 'all') {
            params.branch_id = selectedBranch;
        }

        getAttendanceList(params, (response, err) => {
            setLoading(false);
            if (response && response.success) {
                const data = response.data;
                const attendances = Array.isArray(data) ? data : (data?.data || []);
                setAttendanceData(attendances);
                
                if (data?.current_page) {
                    setPagination({
                        current_page: data.current_page || 1,
                        per_page: data.per_page || 50,
                        total: data.total || 0,
                        last_page: data.last_page || 1
                    });
                }
            } else if (err) {
                console.error('Failed to load attendance data:', err);
                toast.error('Failed to load attendance data. Please try again.');
            }
        });
    };

    const downloadCSV = async () => {
        setLoading(true);
        toast.info('Preparing download...');
        
        try {
            let allRecords = [];
            let currentPage = 1;
            let hasMore = true;
            
            while (hasMore) {
                const params = {
                    start_date: selectedDate,
                    end_date: selectedDate,
                    per_page: 100,
                    page: currentPage
                };

                if (selectedBranch !== 'all') {
                    params.branch_id = selectedBranch;
                }

                await new Promise((resolve, reject) => {
                    getAttendanceList(params, (response, err) => {
                        if (response && response.success) {
                            const data = response.data;
                            const attendances = Array.isArray(data) ? data : (data?.data || []);
                            allRecords = [...allRecords, ...attendances];
                            
                            const lastPage = data?.last_page || 1;
                            hasMore = currentPage < lastPage;
                            currentPage++;
                            resolve();
                        } else {
                            reject(err);
                        }
                    });
                });
            }

            if (allRecords.length === 0) {
                toast.warning('No data to download');
                setLoading(false);
                return;
            }

            const headers = ['Branch Name', 'User Name', 'Email', 'Date', 'Sign In Time', 'Sign Out Time', 'Working Hours', 'Status', 'Device ID', 'Location'];
            const rows = allRecords.map(record => {
                const branchName = record.branch?.business_name || record.branch_name || '-';
                const userName = record.user?.name || record.user_name || '-';
                const email = record.user?.email || record.user_email || '-';
                const date = record.date || '-';
                const signInTime = record.signin_time ? formatToKualaLumpurTime(record.signin_time) : '-';
                const signOutTime = record.signout_time ? formatToKualaLumpurTime(record.signout_time) : '-';
                
                let workingHours = '-';
                if (record.signin_time && record.signout_time) {
                    const signIn = new Date(record.signin_time);
                    const signOut = new Date(record.signout_time);
                    const diffMs = signOut - signIn;
                    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
                    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
                    workingHours = `${diffHours}h ${diffMinutes}m`;
                }
                
                const status = record.status || '-';
                // CSV always includes complete device ID (not truncated)
                const deviceId = record.device_id || '-';
                const location = record.location || (record.latitude && record.longitude ? `${record.latitude}, ${record.longitude}` : '-');
                
                return [branchName, userName, email, date, signInTime, signOutTime, workingHours, status, deviceId, location];
            });

            const csvContent = [
                headers.join(','),
                ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
            ].join('\n');

            const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `attendance_${selectedDate}_${selectedBranch === 'all' ? 'all_branches' : selectedBranch}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            toast.success(`Downloaded ${allRecords.length} attendance records successfully`);
        } catch (error) {
            console.error('Download error:', error);
            toast.error('Failed to download attendance data');
        } finally {
            setLoading(false);
        }
    };

    const handleDateChange = (e) => {
        setSelectedDate(e.target.value);
        setPagination(prev => ({ ...prev, current_page: 1 }));
    };

    const handleBranchChange = (e) => {
        setSelectedBranch(e.target.value);
        setPagination(prev => ({ ...prev, current_page: 1 }));
    };

    const handleSignoutAllUsers = () => {
        if (!signoutDate) {
            toast.error('Please select a date');
            return;
        }

        const timeText = signoutTime ? `at ${signoutTime}` : 'at current time';
        if (!window.confirm(`Are you sure you want to sign out all users for ${signoutDate} ${timeText}?`)) {
            return;
        }

        setSigningOut(true);
        const requestData = {
            date: signoutDate,
        };
        
        // Only include time if it's provided
        if (signoutTime) {
            requestData.time = signoutTime;
        }
        
        signoutAllUsers(
            requestData,
            (response, err) => {
                setSigningOut(false);
                if (response && response.success) {
                    toast.success(response.message || `Successfully signed out ${response.data?.signed_out_count || 0} user(s)`);
                    // Reload attendance data to reflect changes
                    loadAttendanceData();
                } else if (err) {
                    const errorMessage = err?.response?.data?.message || err?.message || 'Failed to sign out users';
                    toast.error(errorMessage);
                }
            }
        );
    };

    if (!isAdminUser) {
        return null;
    }

    return (
        <div className="container-fluid py-4">
            <div className="row mb-4">
                <div className="col-12">
                    <h2 className="mb-4">List of Attendance</h2>
                </div>
            </div>

            <div className="row mb-4">
                <div className="col-md-4">
                    <label className="form-label">Date</label>
                    <input
                        type="date"
                        className="form-control"
                        value={selectedDate}
                        onChange={handleDateChange}
                    />
                </div>
                <div className="col-md-4">
                    <label className="form-label">Branch</label>
                    <select
                        className="form-control"
                        value={selectedBranch}
                        onChange={handleBranchChange}
                    >
                        <option value="all">All Enabled Branches</option>
                        {branches.map(branch => (
                            <option key={branch.id} value={branch.id}>
                                {branch.business_name || branch.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="col-md-4 d-flex align-items-end">
                    <button
                        className="btn btn-primary w-100"
                        onClick={openCsvModal}
                        disabled={loading}
                    >
                        <i className="bi bi-download me-2"></i>
                        Download CSV
                    </button>
                </div>
            </div>

            {/* Sign Out All Users Modal/Form */}
            <div className="row mb-4">
                <div className="col-12">
                    <div className="card border-danger">
                        <div className="card-header bg-danger text-white">
                            <h6 className="mb-0">Sign Out All Users</h6>
                        </div>
                        <div className="card-body">
                            <div className="row g-3">
                                <div className="col-md-4">
                                    <label className="form-label">Date</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        value={signoutDate}
                                        onChange={(e) => setSignoutDate(e.target.value)}
                                        disabled={signingOut}
                                    />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label">Time</label>
                                    <input
                                        type="time"
                                        className="form-control"
                                        value={signoutTime}
                                        onChange={(e) => setSignoutTime(e.target.value)}
                                        disabled={signingOut}
                                    />
                                    <small className="text-muted">Leave empty to use current time</small>
                                </div>
                                <div className="col-md-4 d-flex align-items-end">
                                    <button
                                        className="btn btn-danger w-100"
                                        onClick={handleSignoutAllUsers}
                                        disabled={signingOut || loading || !signoutDate}
                                    >
                                        {signingOut ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                Signing Out...
                                            </>
                                        ) : (
                                            <>
                                                <i className="bi bi-box-arrow-right me-2"></i>
                                                Sign Out All Users
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                            <small className="text-muted d-block mt-2">
                                This will sign out all users who are currently signed in for the selected date. If time is not specified, current time will be used.
                            </small>
                        </div>
                    </div>
                </div>
            </div>

            {/* CSV Export Modal */}
            {showCsvModal && (
                <>
                    <div className="modal d-block" tabIndex="-1" role="dialog">
                        <div className="modal-dialog">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h6 className="mb-0">Export Attendance CSV</h6>
                                    <button type="button" className="btn-close" onClick={closeCsvModal}></button>
                                </div>
                                <div className="modal-body">
                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <label className="form-label">Start Date</label>
                                            <input type="date" className="form-control" value={csvStartDate} onChange={(e) => setCsvStartDate(e.target.value)} />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label">End Date</label>
                                            <input type="date" className="form-control" value={csvEndDate} onChange={(e) => setCsvEndDate(e.target.value)} />
                                        </div>
                                    </div>
                                    {csvStartDate && csvEndDate && csvStartDate > csvEndDate && (
                                        <div className="text-danger mt-2">Start date must be before or equal to end date.</div>
                                    )}
                                </div>
                                <div className="modal-footer">
                                    <button className="btn btn-secondary" onClick={closeCsvModal} disabled={csvDownloading}>Cancel</button>
                                    <button className="btn btn-primary" onClick={handleCsvDownloadConfirm} disabled={csvDownloading || (csvStartDate && csvEndDate && csvStartDate > csvEndDate)}>
                                        {csvDownloading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                Preparing...
                                            </>
                                        ) : (
                                            'Download CSV'
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="modal-backdrop show"></div>
                </>
            )}

            <div className="row">
                <div className="col-12">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="mb-0">Attendance Records</h5>
                        </div>
                        <div className="card-body">
                            {loading ? (
                                <div className="text-center p-4">
                                    <div className="spinner-border" role="status">
                                        <span className="visually-hidden">Loading...</span>
                                    </div>
                                </div>
                            ) : attendanceData.length === 0 ? (
                                <div className="text-center p-4 text-muted">
                                    No attendance records found for the selected date and branch.
                                </div>
                            ) : (
                                <>
                                    <div className="table-responsive">
                                        <table className="table table-striped table-hover">
                                            <thead>
                                                <tr>
                                                    <th>Branch Name</th>
                                                    <th>User Name</th>
                                                    <th>Email</th>
                                                    <th>Date</th>
                                                    <th>Sign In Time</th>
                                                    <th>Sign Out Time</th>
                                                    <th>Working Hours</th>
                                                    <th>Status</th>
                                                    <th>Device ID</th>
                                                    <th>Location</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {attendanceData.map((record, index) => {
                                                    const branchName = record.branch?.business_name || record.branch_name || '-';
                                                    const userName = record.user?.name || record.user_name || '-';
                                                    const email = record.user?.email || record.user_email || '-';
                                                    const date = record.date || '-';
                                                    const signInTime = record.signin_time ? formatToKualaLumpurTime(record.signin_time) : '-';
                                                    const signOutTime = record.signout_time ? formatToKualaLumpurTime(record.signout_time) : '-';
                                                    
                                                    let workingHours = '-';
                                                    if (record.signin_time && record.signout_time) {
                                                        const signIn = new Date(record.signin_time);
                                                        const signOut = new Date(record.signout_time);
                                                        const diffMs = signOut - signIn;
                                                        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
                                                        const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
                                                        workingHours = `${diffHours}h ${diffMinutes}m`;
                                                    }
                                                    
                                                    const status = record.status || '-';
                                                    const deviceId = record.device_id || '-';
                                                    const location = record.location || (record.latitude && record.longitude ? `${record.latitude}, ${record.longitude}` : '-');
                                                    
                                                    return (
                                                        <tr key={record.id || index}>
                                                            <td>{branchName}</td>
                                                            <td>{userName}</td>
                                                            <td>{email}</td>
                                                            <td>{date}</td>
                                                            <td>{signInTime}</td>
                                                            <td>{signOutTime}</td>
                                                            <td>{workingHours}</td>
                                                            <td>
                                                                <span className={`badge ${status === 'online' ? 'bg-success' : status === 'offline' ? 'bg-secondary' : 'bg-warning'}`}>
                                                                    {status}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <div style={{ minWidth: '200px', maxWidth: '300px' }}>
                                                                    <div className="d-flex align-items-start gap-1 flex-wrap">
                                                                        <small 
                                                                            className="text-muted" 
                                                                            style={{ 
                                                                                wordBreak: 'break-all', 
                                                                                lineHeight: '1.4',
                                                                                flex: '1 1 auto',
                                                                                minWidth: 0
                                                                            }}
                                                                        >
                                                                            {expandedDeviceIds[record.id || index] 
                                                                                ? (deviceId || '-') 
                                                                                : formatDeviceId(deviceId)
                                                                            }
                                                                        </small>
                                                                        {deviceId && deviceId !== '-' && deviceId.length > 30 && (
                                                                            <button
                                                                                className="btn btn-sm btn-link p-0 text-primary"
                                                                                style={{ 
                                                                                    fontSize: '0.75rem', 
                                                                                    whiteSpace: 'nowrap',
                                                                                    flexShrink: 0,
                                                                                    marginTop: '-2px'
                                                                                }}
                                                                                onClick={() => toggleDeviceDetails(record.id || index)}
                                                                                title={expandedDeviceIds[record.id || index] ? 'Show less' : 'Show complete device ID'}
                                                                            >
                                                                                {expandedDeviceIds[record.id || index] ? 'Show less' : 'Show more'}
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                    {expandedDeviceIds[record.id || index] && deviceId && deviceId !== '-' && (
                                                                        <div 
                                                                            className="mt-1 p-2 rounded" 
                                                                            style={{ 
                                                                                backgroundColor: '#f8f9fa', 
                                                                                border: '1px solid #dee2e6',
                                                                                fontSize: '0.75rem',
                                                                                wordBreak: 'break-all',
                                                                                lineHeight: '1.5'
                                                                            }}
                                                                        >
                                                                            <strong className="text-primary d-block mb-1" style={{ fontSize: '0.7rem' }}>Complete Device ID:</strong>
                                                                            <code style={{ 
                                                                                color: '#495057',
                                                                                backgroundColor: 'transparent',
                                                                                fontSize: '0.75rem',
                                                                                wordBreak: 'break-all',
                                                                                whiteSpace: 'pre-wrap'
                                                                            }}>
                                                                                {deviceId}
                                                                            </code>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </td>
                                                            <td>
                                                                {location && location !== '-' ? (
                                                                    <div>
                                                                        <small className="text-muted d-block">
                                                                            {location}
                                                                        </small>
                                                                        {record.latitude && record.longitude && (
                                                                            <a 
                                                                                href={`https://www.google.com/maps?q=${record.latitude},${record.longitude}`}
                                                                                target="_blank"
                                                                                rel="noopener noreferrer"
                                                                                className="btn btn-sm btn-link p-0 text-primary"
                                                                                style={{ fontSize: '0.75rem' }}
                                                                            >
                                                                                View Map
                                                                            </a>
                                                                        )}
                                                                    </div>
                                                                ) : (
                                                                    <span className="text-muted">-</span>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                    
                                    {pagination.last_page > 1 && (
                                        <div className="d-flex justify-content-between align-items-center mt-3">
                                            <div>
                                                Showing {((pagination.current_page - 1) * pagination.per_page) + 1} to {Math.min(pagination.current_page * pagination.per_page, pagination.total)} of {pagination.total} records
                                            </div>
                                            <div>
                                                <button
                                                    className="btn btn-sm btn-outline-primary me-2"
                                                    onClick={() => setPagination(prev => ({ ...prev, current_page: prev.current_page - 1 }))}
                                                    disabled={pagination.current_page === 1}
                                                >
                                                    Previous
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() => setPagination(prev => ({ ...prev, current_page: prev.current_page + 1 }))}
                                                    disabled={pagination.current_page >= pagination.last_page}
                                                >
                                                    Next
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AttendanceListPage;
