import React, { useEffect, useState, useRef } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { QRCodeSVG } from "qrcode.react";
import { 
    getAttendanceStatus, 
    getAttendanceList, 
    toggleAttendance,
    signinAttendance,
    signoutAttendance,
    autoGenerateQRCode,
    getAttendanceBranches,
    toggleBranchAttendance,
    getPreviousDayAttendance,
    getBranchUsersAttendance,
    toggleUserAttendance,
    getAttendanceUsers
} from "@/components/actions/AttendanceActions";
import can from "@/components/store/can";
import { ROLE } from "@/components/constants/AppConstant";
import CONSTANT from "@/components/api/constants";
import { getDeviceId, getDeviceFingerprint, hasDeviceId } from "@/utils/deviceId";
import { formatToKualaLumpurTime, formatToKualaLumpurDate, getKualaLumpurNow, getKualaLumpurToday } from "@/utils/dateFormatter";

const AttendancePage = () => {
    const user = useSelector(state => state.data.user);
    const [attendanceStatus, setAttendanceStatus] = useState(null);
    const [attendanceList, setAttendanceList] = useState([]);
    const [previousDayAttendance, setPreviousDayAttendance] = useState([]);
    const [branchList, setBranchList] = useState([]);
    const [branchUsersAttendance, setBranchUsersAttendance] = useState([]);
    const [loading, setLoading] = useState(false);
    const [signoutLoading, setSignoutLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false); // Track refresh button state
    const [allUsers, setAllUsers] = useState([]);
    const [qrCodeTimeRemaining, setQrCodeTimeRemaining] = useState(null); // Time remaining until QR expires
    
    // Filter states for admin users
    const [filterDate, setFilterDate] = useState('');
    const [filterStartTime, setFilterStartTime] = useState('');
    const [filterEndTime, setFilterEndTime] = useState('');
    const [filterBranch, setFilterBranch] = useState('');
    const [filterUser, setFilterUser] = useState('');
    const [expandedDeviceIds, setExpandedDeviceIds] = useState({}); // Track expanded device IDs
    const [scanning, setScanning] = useState(false);
    const [showQRScanner, setShowQRScanner] = useState(false);
    const [qrCodeData, setQrCodeData] = useState(null);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        per_page: 15,
        total: 0,
        has_more: false
    });
    const [loadingMore, setLoadingMore] = useState(false);
    
    // Use refs to store interval IDs to avoid stale closures
    const pollBackendIntervalRef = useRef(null);
    const qrRefreshIntervalRef = useRef(null); // QR code auto-refresh interval
    const isProcessingChangeRef = useRef(false); // Prevent duplicate toasts
    const pendingRefreshApisRef = useRef(0); // Track pending API calls during refresh
    const [deviceIP, setDeviceIP] = useState(null);
    const [qrCodeString, setQrCodeString] = useState(null);
    const [showQRGenerator, setShowQRGenerator] = useState(false);
    const [deviceId, setDeviceId] = useState(null);
    const [deviceError, setDeviceError] = useState(null);
    const videoRef = useRef(null);
    const qrCodeInputRef = useRef(null);

    // Check permissions
    const hasAccessAttendance = can('access', 'access attendance');
    const hasViewBranchAttendance = can('access', 'view branch attendance');
    const hasSwitchAttendance = can('access', 'switch attendance on off');
    const branchAttendanceEnabled = user?.branch?.attendance_enabled ?? true;
    
    // Admin users: users with both "switch attendance on off" AND "view branch attendance" permissions
    // Admin users should NOT generate QR codes and should NOT have auto-refresh enabled
    const isAdminUser = hasSwitchAttendance && hasViewBranchAttendance;

    // Define generateQRCodeData first since it's used by load functions
    const generateQRCodeData = React.useCallback((networkIP, branchId, userId, serverUrl = null) => {
        if (!branchId || !userId) return null;
        
        const now = Date.now();
        // QR code expires after 1 minute (60 seconds)
        const expiresIn = 60 * 1000; // 60 seconds in milliseconds
        const expirationTimestamp = now + expiresIn;
        
        // Create QR code data with user_id, branch_id, unique nonce, and expiration
        // network_ip is optional (no longer required for validation)
        const qrData = {
            user_id: userId, // User ID from authenticated user
            branch_id: branchId,
            timestamp: now,
            expiration_timestamp: expirationTimestamp, // QR code expires 1 minute after generation
            nonce: Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15) // Unique nonce to prevent reuse
        };
        
        // Include network_ip if available (for backward compatibility, but not required)
        if (networkIP) {
            qrData.network_ip = networkIP;
        }
        
        // Base64 encode the JSON data
        const token = btoa(JSON.stringify(qrData));
        
        // Always use API_BASE_URL from constants (which comes from .env file)
        // This ensures QR code URLs always use the correct server URL
        let apiBaseUrl = CONSTANT.API_BASE_URL || 'http://127.0.0.1:8000';
        
        // Remove trailing slash if present
        apiBaseUrl = apiBaseUrl.replace(/\/$/, '');
        
        // Ensure it ends with /api/v1
        if (!apiBaseUrl.endsWith('/api/v1')) {
            // Remove /api/v1 if it exists, then add it properly
            apiBaseUrl = apiBaseUrl.replace(/\/api\/v1.*$/, '');
            apiBaseUrl = apiBaseUrl + '/api/v1';
        }
        
        // Use admin-set device_id from localStorage (set by backend after login)
        const deviceId = getDeviceId();
        const deviceFingerprint = getDeviceFingerprint();
        if (!deviceId) {
            // Device ID not set - device limit reached or not registered
            setDeviceError('This is not your registered device.');
            return null;
        }
        
        // Clear any previous errors
        setDeviceError(null);
        const checkinUrl = `${apiBaseUrl}/attendance/checkin/${token}?device_id=${deviceId}&device_fingerprint=${deviceFingerprint}`;
        
        setQrCodeString(checkinUrl);
        return checkinUrl;
    }, []);

    const qrRefreshingRef = React.useRef(false);

    // Define load functions first (they will be defined later but referenced here)
    const loadBranchData = React.useCallback((options = {}) => {
        const { onComplete, skipStatus = false } = options;
        setLoading(true);
        
        // Generate QR without IP (device_id only)
        const branchId = user?.branch_id;
        const userId = user?.id;
        const serverUrl = null;
        setDeviceIP(null);

        const qrUrl = generateQRCodeData(null, branchId, userId, serverUrl);
        const now = Date.now();
        const expirationTime = now + (60 * 1000); // 1 minute expiration
        
        setQrCodeData({
            qr_code_string: qrUrl,
            qr_url: qrUrl,
            network_ip: null,
            branch_id: branchId,
            user_id: userId,
            generated_at: now,
            expires_at: expirationTime // Store expiration time for auto-refresh
        });
        // Reset countdown to full duration on refresh
        setQrCodeTimeRemaining(Math.floor((expirationTime - Date.now()) / 1000));
        setLoading(false);
        if (onComplete) onComplete();

        if (!skipStatus) {
            getAttendanceStatus((response, err) => {
                if (response && response.success) {
                    setAttendanceStatus(response.data);
                    const status = response.data;
                    const statusKey = `${status?.signin_time || ''}_${status?.signout_time || ''}_${status?.is_signed_in || false}`;
                    sessionStorage.setItem('last_attendance_status', statusKey);
                }
            });
        }

        // Only Admin users need to call getPreviousDayAttendance
        if (isAdminUser) {
            getPreviousDayAttendance((response, err) => {
                setLoading(false);
                if (response && response.success) {
                    setPreviousDayAttendance(response.data || []);
                }
            });
        }
    }, [user?.branch_id, user?.id, generateQRCodeData]);

    const loadAttendanceWithQR = React.useCallback(() => {
        // Generate QR without IP (device_id only)
        const branchId = user?.branch_id;
        const userId = user?.id;
        const serverUrl = null;
        setDeviceIP(null);
        
        const qrUrl = generateQRCodeData(null, branchId, userId, serverUrl);
        const now = Date.now();
        const expirationTime = now + (60 * 1000); // 1 minute expiration
        
        setQrCodeData({
            qr_code_string: qrUrl,
            qr_url: qrUrl,
            network_ip: null,
            branch_id: branchId,
            user_id: userId,
            generated_at: now,
            expires_at: expirationTime // Store expiration time for auto-refresh
        });
    }, [user?.branch_id, user?.id, generateQRCodeData]);

    const loadBranchList = React.useCallback(() => {
        setLoading(true);
        getAttendanceBranches((response, err) => {
            setLoading(false);
            if (response && response.success) {
                setBranchList(response.data || []);
            }
        });
    }, []);

    const loadBranchUsersAttendance = React.useCallback((filters = {}) => {
        setLoading(true);
        const params = {};
        if (filters.date) params.date = filters.date;
        if (filters.start_time) params.start_time = filters.start_time;
        if (filters.end_time) params.end_time = filters.end_time;
        if (filters.branch_id) params.branch_id = filters.branch_id;
        if (filters.user_id) params.user_id = filters.user_id;
        
        getBranchUsersAttendance(params, (response, err) => {
            setLoading(false);
            if (response && response.success) {
                const data = response.data || [];
                setBranchUsersAttendance(data);
            } else if (err) {
                console.error('Failed to load branch users attendance:', err);
                toast.error('Failed to load attendance records. Please try again.');
                setBranchUsersAttendance([]);
            }
        });
    }, []);

    const loadAllUsers = React.useCallback((branchId) => {
        if (!branchId) {
            setAllUsers([]);
            return;
        }
        getAttendanceUsers({ branch_id: branchId }, (response, err) => {
            if (response && response.success) {
                setAllUsers(response.data || []);
            } else if (err) {
                console.error('Failed to load users:', err);
            }
        });
    }, []);

    // Function to refresh attendance data
    const refreshAttendanceData = React.useCallback(() => {
        if (hasAccessAttendance) {
            // Refresh attendance status
            getAttendanceStatus((response, err) => {
                if (response && response.success) {
                    const newStatus = response.data;
                    setAttendanceStatus(newStatus);
                    
                    // Update sessionStorage with latest status for polling comparison
                    const statusKey = `${newStatus?.signin_time || ''}_${newStatus?.signout_time || ''}_${newStatus?.is_signed_in || false}`;
                    sessionStorage.setItem('last_attendance_status', statusKey);
                }
            });
            
            // Refresh attendance list (only today's records)
            const today = getKualaLumpurToday();
            getAttendanceList({ 
                page: 1,
                start_date: today,
                end_date: today,
                per_page: 15
            }, (response, err) => {
                if (response && response.success) {
                    const data = response.data;
                    const attendances = Array.isArray(data) 
                        ? data 
                        : (data?.data || []);
                    setAttendanceList(attendances);
                    
                    // Update pagination state
                    if (data?.current_page !== undefined) {
                        setPagination({
                            current_page: data.current_page || 1,
                            last_page: data.last_page || 1,
                            per_page: data.per_page || 15,
                            total: data.total || 0,
                            has_more: (data.current_page || 1) < (data.last_page || 1)
                        });
                    }
                    
                    // Update sessionStorage with latest record for polling comparison
                    if (attendances.length > 0) {
                        const latestRecord = attendances[0];
                        sessionStorage.setItem('last_attendance_record_id', (latestRecord?.id || '').toString());
                        sessionStorage.setItem('last_attendance_signin_time', latestRecord?.signin_time || '');
                    }
                }
            });

            // Refresh branch data or QR code based on permissions
            // Admin users (with switch attendance + view branch attendance) don't need QR codes
            if (hasViewBranchAttendance && user?.branch_id && branchAttendanceEnabled) {
                if (!isAdminUser) {
                    // Regular branch users: load QR code
                    loadBranchData();
                } else {
                    // Admin users: load status and attendance list only (no QR code)
                    loadAttendanceStatus();
                    loadAttendanceList();
                }
            } else if (hasViewBranchAttendance) {
                loadBranchList();
            } else if (hasAccessAttendance && user?.branch_id && branchAttendanceEnabled && !isAdminUser) {
                // Regenerate QR code if user has access attendance permission (not admin)
                loadAttendanceWithQR();
            }
        }
    }, [hasAccessAttendance, hasViewBranchAttendance, user?.branch_id, branchAttendanceEnabled, isAdminUser, loadBranchData, loadBranchList, loadAttendanceWithQR]);

    useEffect(() => {
        // Check for URL parameters (from check-in redirect)
        if (typeof window !== 'undefined') {
            const urlParams = new URLSearchParams(window.location.search);
            const error = urlParams.get('error');
            const success = urlParams.get('success');
            const message = urlParams.get('message');
            
            if (error && message) {
                // Clean up URL
                window.history.replaceState({}, document.title, window.location.pathname);
            } else if (success && message) {
                // Clean up URL
                window.history.replaceState({}, document.title, window.location.pathname);
                // Reload attendance status and list after functions are defined
                refreshAttendanceData();
            }
        }

        // Listen for attendance check-in success from QR check-in page
        const handleStorageChange = (e) => {
            if (e.key === 'attendance_checkin_success' && e.newValue) {
                if (isAdminUser) {
                    return;
                }
                
                // Skip if we're already processing a change (prevent duplicate toasts)
                if (isProcessingChangeRef.current) {
                    return;
                }
                
                // Mark as processing to prevent duplicate toasts
                isProcessingChangeRef.current = true;
                
                // Check-in was successful, refresh data
                refreshAttendanceData();
                
                // Reset processing flag after refresh completes
                setTimeout(() => {
                    isProcessingChangeRef.current = false;
                }, 2000);
            }
        };

        // Listen for postMessage from check-in window
        const handlePostMessage = (e) => {
            if (e.data && e.data.type === 'ATTENDANCE_CHECKIN_SUCCESS') {
                if (isAdminUser) {
                    return;
                }
                
                // Skip if we're already processing a change (prevent duplicate toasts)
                if (isProcessingChangeRef.current) {
                    return;
                }
                
                // Mark as processing to prevent duplicate toasts
                isProcessingChangeRef.current = true;
                
                refreshAttendanceData();
                
                // Reset processing flag after refresh completes
                setTimeout(() => {
                    isProcessingChangeRef.current = false;
                }, 2000);
            }
        };

        // Listen for BroadcastChannel messages
        let broadcastChannel = null;
        try {
            broadcastChannel = new BroadcastChannel('attendance_channel');
            broadcastChannel.onmessage = (e) => {
                if (e.data && e.data.type === 'ATTENDANCE_CHECKIN_SUCCESS') {
                    if (isAdminUser) {
                        return;
                    }
                    
                    // Skip if we're already processing a change (prevent duplicate toasts)
                    if (isProcessingChangeRef.current) {
                        return;
                    }
                    
                    // Mark as processing to prevent duplicate toasts
                    isProcessingChangeRef.current = true;
                    
                    refreshAttendanceData();
                    
                    // Reset processing flag after refresh completes
                    setTimeout(() => {
                        isProcessingChangeRef.current = false;
                    }, 2000);
                }
            };
        } catch (e) {
            // BroadcastChannel not supported, ignore
        }

        // Clear any existing intervals for admin users
        if (isAdminUser) {
            if (pollBackendIntervalRef.current) {
                clearInterval(pollBackendIntervalRef.current);
                pollBackendIntervalRef.current = null;
            }
            if (qrRefreshIntervalRef.current) {
                clearInterval(qrRefreshIntervalRef.current);
                qrRefreshIntervalRef.current = null;
            }
        }

        // Listen for localStorage changes (from other tabs/windows)
        window.addEventListener('storage', handleStorageChange);
        
        // Listen for postMessage (from popup/iframe)
        window.addEventListener('message', handlePostMessage);

        // Poll backend API to detect attendance changes from different devices
        // This works across all devices/browsers since it queries the server
        // Only poll when the page is visible (user is on attendance page and tab is active)
        const startPolling = () => {
            // Clear any existing interval
            if (pollBackendIntervalRef.current) {
                clearInterval(pollBackendIntervalRef.current);
                pollBackendIntervalRef.current = null;
            }
            
            // Start polling only if page is visible and user is not an admin
            // Admin users don't need auto-refresh
            
        };
        
        // Start polling initially
        startPolling();
        
        // Handle page visibility changes (pause polling when tab is hidden, resume when visible)
        const handleVisibilityChange = () => {
            if (isAdminUser) {
                return;
            }
            
            if (document.hidden) {
                // Page is hidden - stop polling
                if (pollBackendIntervalRef.current) {
                    clearInterval(pollBackendIntervalRef.current);
                    pollBackendIntervalRef.current = null;
                }
            } else {
                // Page is visible - start polling and refresh data immediately
                startPolling();
                // Refresh data when user returns to the page
                setTimeout(() => {
                    refreshAttendanceData();
                }, 200);
            }
        };
        
        document.addEventListener('visibilitychange', handleVisibilityChange);

        // Cleanup
        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('message', handlePostMessage);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            if (broadcastChannel) {
                broadcastChannel.close();
            }
            if (pollBackendIntervalRef.current) {
                clearInterval(pollBackendIntervalRef.current);
                pollBackendIntervalRef.current = null;
            }
            if (qrRefreshIntervalRef.current) {
                clearInterval(qrRefreshIntervalRef.current);
                qrRefreshIntervalRef.current = null;
            }
            // Reset processing flag on cleanup
            isProcessingChangeRef.current = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [refreshAttendanceData, hasAccessAttendance, isAdminUser]);

    // Auto-refresh QR code every minute (60 seconds) and update countdown timer
    useEffect(() => {
        // Only auto-refresh QR code for non-admin users with access attendance permission
        if (isAdminUser || !hasAccessAttendance || !user?.branch_id || !branchAttendanceEnabled) {
            setQrCodeTimeRemaining(null);
            return;
        }

        // Function to check and refresh QR code if expired, and update countdown
        const checkAndRefreshQR = () => {
            if (!qrCodeData || !qrCodeData.expires_at) {
                setQrCodeTimeRemaining(null);
                return;
            }

            const now = Date.now();
            const expiresAt = qrCodeData.expires_at;
            const timeRemaining = expiresAt - now;

            // Update countdown timer
            if (timeRemaining > 0) {
                const secondsRemaining = Math.floor(timeRemaining / 1000);
                setQrCodeTimeRemaining(secondsRemaining);
            } else {
                setQrCodeTimeRemaining(0);
            }

            // If QR code has expired or will expire in next 5 seconds, refresh it
            if (now >= expiresAt - 5000) {
                console.log('QR code expired or about to expire, refreshing...', {
                    now,
                    expiresAt,
                    timeRemaining: expiresAt - now
                });
                if (!qrRefreshingRef.current) {
                    qrRefreshingRef.current = true;
                    loadBranchData({
                        onComplete: () => {
                            qrRefreshingRef.current = false;
                        },
                        skipStatus: true
                    });
                }
            }
        };

        // Check every second to update countdown timer and refresh if needed
        qrRefreshIntervalRef.current = setInterval(checkAndRefreshQR, 1000);

        // Initial check
        checkAndRefreshQR();

        // Cleanup
        return () => {
            if (qrRefreshIntervalRef.current) {
                clearInterval(qrRefreshIntervalRef.current);
                qrRefreshIntervalRef.current = null;
            }
            qrRefreshingRef.current = false;
            setQrCodeTimeRemaining(null);
        };
    }, [qrCodeData, isAdminUser, hasAccessAttendance, user?.branch_id, branchAttendanceEnabled, loadBranchData]);

    useEffect(() => {
        // Get admin-set device_id from localStorage (set by backend after login)
        const storedDeviceId = getDeviceId();
        setDeviceId(storedDeviceId);

        // If user has 'view branch attendance' permission
        if (hasViewBranchAttendance) {
            if (isAdminUser) {
                // Admin users: Load all related branches (users will be loaded when branch is selected)
                // Don't load attendance records until branch is selected
                loadBranchList();
                // Don't load all users on page load - load them only when branch is selected
            } else if (user?.branch_id && branchAttendanceEnabled) {
                // Regular branch users: load QR code and branch data
                loadBranchData();
            } else {
                // User can view branch attendance but no branch assigned or branch disabled
                // Just load branch list, attendance records will load when branch is selected
                loadBranchList();
            }
        } else if (hasAccessAttendance && user?.branch_id && branchAttendanceEnabled && !isAdminUser) {
            // User has access attendance permission and has branch - show QR + own attendance (not admin)
            loadAttendanceStatus();
            loadAttendanceWithQR();
            loadAttendanceList();
        } else if (hasAccessAttendance) {
            // User has access attendance permission but no branch - show standard view
            loadAttendanceStatus();
            loadAttendanceList();
        } else {
            // No permissions - show standard view (will be restricted by backend)
            loadAttendanceStatus();
            loadAttendanceList();
        }
        
        // Initialize sessionStorage for polling comparison after initial load
        // Admin users don't need polling, so skip this
        
    }, [hasAccessAttendance, hasViewBranchAttendance, branchAttendanceEnabled, user?.branch_id, isAdminUser]);

    // Load users lazily when a branch is selected (for admin users only - to avoid loading 1000 users on page load)
    useEffect(() => {
        if (isAdminUser && filterBranch) {
            loadAllUsers(filterBranch);
        }
    }, [filterBranch, isAdminUser, loadAllUsers]);

    // generateQRCodeData, loadBranchData, loadAttendanceWithQR, and loadBranchList are now defined above using useCallback

    const loadAttendanceStatus = () => {
        getAttendanceStatus((response, err) => {
            if (response && response.success) {
                setAttendanceStatus(response.data);
            } else if (err) {
                console.error('Failed to load attendance status:', err);
            }
        });
    };

    const loadAttendanceList = (params = {}, append = false) => {
        if (append) {
            setLoadingMore(true);
        } else {
            setLoading(true);
        }
        
        // Default to today's date for initial load (page 1)
        const today = getKualaLumpurToday();
        const requestParams = {
            per_page: 15,
            page: params.page || 1,
            ...params
        };
        
        // For first page (when not appending), filter by today's date only
        const isFirstPage = !params.page || params.page === 1;
        if (!append && isFirstPage) {
            requestParams.start_date = today;
            requestParams.end_date = today;
        }
        
        
        
        getAttendanceList(requestParams, (response, err) => {
            if (append) {
                setLoadingMore(false);
            } else {
                setLoading(false);
            }
            
            if (response && response.success) {
                const data = response.data;
                const attendances = data?.data || data || [];
                
                console.log('Attendance list response:', {
                    append,
                    attendancesCount: attendances.length,
                    dataKeys: Object.keys(data || {}),
                    current_page: data?.current_page,
                    last_page: data?.last_page,
                    total: data?.total
                });
                
                // Update pagination state
                if (data?.current_page !== undefined) {
                    const currentPage = data.current_page || 1;
                    const lastPage = data.last_page || 1;
                    const total = data.total || 0;
                    const perPage = data.per_page || 15;
                    
                    // If this is first page with today's filter,
                    // use simple heuristic: if we got a full page (15 records), assume there might be more
                    // This avoids an expensive count check API call on initial load
                    if (!append && isFirstPage) {
                        // If we got exactly perPage records, there might be more (optimistic)
                        // Otherwise, use the pagination data from the response
                        const mightHaveMore = attendances.length >= perPage;
                        
                        setPagination({
                            current_page: currentPage,
                            last_page: lastPage,
                            per_page: perPage,
                            total: total,
                            has_more: mightHaveMore
                        });
                    } else if (append) {
                        // When appending (loading page 2+), update pagination from the response
                        // This ensures we get the correct last_page from the unfiltered query
                        const hasMore = currentPage < lastPage;
                        console.log('Updating pagination for append:', {
                            currentPage,
                            lastPage,
                            total,
                            hasMore,
                            attendancesCount: attendances.length
                        });
                        
                        setPagination(prev => ({
                            current_page: currentPage,
                            last_page: lastPage,
                            per_page: perPage,
                            total: total || prev.total, // Use new total if available, otherwise keep previous
                            has_more: hasMore
                        }));
                    } else {
                        // For subsequent pages (non-append refresh) or if no records, use normal pagination
                        setPagination({
                            current_page: currentPage,
                            last_page: lastPage,
                            per_page: perPage,
                            total: total,
                            has_more: currentPage < lastPage
                        });
                    }
                } else {
                    // If no pagination data, set default state
                    if (!append) {
                        setPagination({
                            current_page: 1,
                            last_page: 1,
                            per_page: 15,
                            total: attendances.length,
                            has_more: false
                        });
                    }
                }
                
                if (append) {
                    // Append new records to existing list (for pagination)
                    if (attendances && attendances.length > 0) {
                        setAttendanceList(prev => {
                            // Avoid duplicates by checking IDs
                            const existingIds = new Set(prev.map(r => r.id));
                            const newRecords = attendances.filter(r => r.id && !existingIds.has(r.id));
                            console.log('Appending records:', {
                                previousCount: prev.length,
                                newRecordsCount: newRecords.length,
                                totalAfter: prev.length + newRecords.length
                            });
                            return [...prev, ...newRecords];
                        });
                    } else {
                        console.log('No records to append');
                    }
                } else {
                    // Replace list (initial load or refresh)
                    console.log('Replacing attendance list with:', attendances.length, 'records');
                    setAttendanceList(attendances);
                }
            } else if (err) {
                // Handle error
                if (append) {
                    setLoadingMore(false);
                } else {
                    setLoading(false);
                }
                console.error('Failed to load attendance list:', err);
            }
        });
    };
    
    const loadNextPage = () => {
        const nextPage = pagination.current_page + 1;
        console.log('Load Next Page clicked:', {
            current_page: pagination.current_page,
            nextPage,
            last_page: pagination.last_page,
            has_more: pagination.has_more,
            loadingMore,
            currentListLength: attendanceList.length
        });
        
        // When loading next page, we need to handle the pagination correctly:
        // - Page 1 was loaded with today's date filter (showing only today's records)
        // - For page 2+, we need to load ALL records but exclude today's date
        //   OR load all records and filter out duplicates
        // Strategy: Load page 1 of ALL records, then filter out today's records that are already shown
        if ((pagination.has_more || nextPage === 2) && !loadingMore) {
            const today = getKualaLumpurToday();
            
            // If this is page 2, load ALL records (page 1) and filter out today's
            // If this is page 3+, load the actual next page
            const pageToLoad = nextPage === 2 ? 1 : nextPage;
            
            console.log('Loading page:', pageToLoad, 'for nextPage:', nextPage);
            // Calculate yesterday's date in Kuala Lumpur timezone
            const formatter = new Intl.DateTimeFormat('en-CA', {
                timeZone: 'Asia/Kuala_Lumpur',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            });
            const todayDate = new Date(today + 'T00:00:00');
            const yesterdayDate = new Date(todayDate.getTime() - 24 * 60 * 60 * 1000);
            const yesterday = formatter.format(yesterdayDate);
            
            loadAttendanceList({ 
                page: pageToLoad,
                // Exclude today's date to get previous days
                end_date: yesterday,
                // Don't include start_date - let it load all records before today
            }, true); // append = true
        } else {
            console.log('Cannot load next page:', {
                reason: !pagination.has_more && nextPage !== 2 ? 'No more pages available' : 'Already loading',
                has_more: pagination.has_more,
                loadingMore
            });
        }
    };

    // Helper functions to manage refresh state
    const startRefresh = () => {
        setRefreshing(true);
        pendingRefreshApisRef.current = 0;
    };

    const markApiStart = () => {
        pendingRefreshApisRef.current += 1;
    };

    const markApiComplete = () => {
        pendingRefreshApisRef.current -= 1;
        if (pendingRefreshApisRef.current <= 0) {
            pendingRefreshApisRef.current = 0;
            setRefreshing(false);
        }
    };

    // Wrapper functions for refresh operations
    const handleRefreshBranchList = () => {
        if (refreshing) return;
        startRefresh();
        setLoading(true);
        markApiStart();
        getAttendanceBranches((response, err) => {
            markApiComplete();
            if (response && response.success) {
                setBranchList(response.data || []);
            }
            setLoading(false);
        });
    };

    const handleRefreshBranchUsersAttendance = (filters = {}) => {
        if (refreshing) return;
        startRefresh();
        setLoading(true);
        const params = {};
        if (filters.date) params.date = filters.date;
        if (filters.start_time) params.start_time = filters.start_time;
        if (filters.end_time) params.end_time = filters.end_time;
        if (filters.branch_id) params.branch_id = filters.branch_id;
        if (filters.user_id) params.user_id = filters.user_id;
        
        markApiStart();
        getBranchUsersAttendance(params, (response, err) => {
            markApiComplete();
            if (response && response.success) {
                const data = response.data || [];
                setBranchUsersAttendance(data);
            } else if (err) {
                console.error('Failed to load branch users attendance:', err);
                toast.error('Failed to load attendance records. Please try again.');
                setBranchUsersAttendance([]);
            }
            setLoading(false);
        });
    };

    const handleRefreshBranchData = () => {
        if (refreshing) return;
        startRefresh();
        setLoading(true);
        const branchId = user?.branch_id;
        const userId = user?.id;
        const serverUrl = null;
        setDeviceIP(null);

        const qrUrl = generateQRCodeData(null, branchId, userId, serverUrl);
        const now = Date.now();
        const expirationTime = now + (60 * 1000); // 1 minute expiration
        
        setQrCodeData({
            qr_code_string: qrUrl,
            qr_url: qrUrl,
            network_ip: null,
            branch_id: branchId,
            user_id: userId,
            generated_at: now,
            expires_at: expirationTime
        });
        setQrCodeTimeRemaining(Math.floor((expirationTime - Date.now()) / 1000));
        setLoading(false);
        
        // Track status API call
        markApiStart();
        getAttendanceStatus((response, err) => {
            markApiComplete();
            if (response && response.success) {
                setAttendanceStatus(response.data);
                const status = response.data;
                const statusKey = `${status?.signin_time || ''}_${status?.signout_time || ''}_${status?.is_signed_in || false}`;
                sessionStorage.setItem('last_attendance_status', statusKey);
            }
        });

        // Track previous day attendance API call (only for admin users)
        if (isAdminUser) {
            markApiStart();
            getPreviousDayAttendance((response, err) => {
                markApiComplete();
                if (response && response.success) {
                    setPreviousDayAttendance(response.data || []);
                }
            });
        }
    };

    const handleRefreshAttendanceHistory = () => {
        if (refreshing) return;
        startRefresh();
        setAttendanceList([]);
        setPagination({
            current_page: 1,
            last_page: 1,
            per_page: 15,
            total: 0,
            has_more: false
        });
        
        markApiStart();
        getAttendanceStatus((response, err) => {
            markApiComplete();
            if (response && response.success) {
                setAttendanceStatus(response.data);
            } else if (err) {
                console.error('Failed to load attendance status:', err);
            }
        });

        markApiStart();
        const today = getKualaLumpurToday();
        getAttendanceList({ 
            page: 1,
            start_date: today,
            end_date: today,
            per_page: 15
        }, (response, err) => {
            markApiComplete();
            if (response && response.success) {
                const data = response.data;
                const attendances = data?.data || data || [];
                setAttendanceList(attendances);
                
                if (data?.current_page !== undefined) {
                    const currentPage = data.current_page || 1;
                    const lastPage = data.last_page || 1;
                    const total = data.total || 0;
                    const perPage = data.per_page || 15;
                    const mightHaveMore = attendances.length >= perPage;
                    
                    setPagination({
                        current_page: currentPage,
                        last_page: lastPage,
                        per_page: perPage,
                        total: total,
                        has_more: mightHaveMore
                    });
                }
            } else if (err) {
                console.error('Failed to load attendance list:', err);
            }
        });
    };

    const handleRefreshBranchUsersAndList = () => {
        if (refreshing) return;
        startRefresh();
        setLoading(true);
        
        markApiStart();
        getBranchUsersAttendance({}, (response, err) => {
            markApiComplete();
            if (response && response.success) {
                const data = response.data || [];
                setBranchUsersAttendance(data);
            } else if (err) {
                console.error('Failed to load branch users attendance:', err);
                toast.error('Failed to load attendance records. Please try again.');
                setBranchUsersAttendance([]);
            }
            if (pendingRefreshApisRef.current === 0) {
                setLoading(false);
            }
        });

        markApiStart();
        getAttendanceBranches((response, err) => {
            markApiComplete();
            if (response && response.success) {
                setBranchList(response.data || []);
            }
            if (pendingRefreshApisRef.current === 0) {
                setLoading(false);
            }
        });
    };

    const handleRefreshBranchUsersAttendanceWithFilters = (filters = {}) => {
        if (refreshing) return;
        startRefresh();
        setLoading(true);
        const params = {};
        if (filters.date) params.date = filters.date;
        if (filters.start_time) params.start_time = filters.start_time;
        if (filters.end_time) params.end_time = filters.end_time;
        if (filters.branch_id) params.branch_id = filters.branch_id;
        if (filters.user_id) params.user_id = filters.user_id;
        
        markApiStart();
        getBranchUsersAttendance(params, (response, err) => {
            markApiComplete();
            if (response && response.success) {
                const data = response.data || [];
                setBranchUsersAttendance(data);
            } else if (err) {
                console.error('Failed to load branch users attendance:', err);
                toast.error('Failed to load attendance records. Please try again.');
                setBranchUsersAttendance([]);
            }
            if (pendingRefreshApisRef.current === 0) {
                setLoading(false);
            }
        });

        markApiStart();
        getAttendanceBranches((response, err) => {
            markApiComplete();
            if (response && response.success) {
                setBranchList(response.data || []);
            }
            if (pendingRefreshApisRef.current === 0) {
                setLoading(false);
            }
        });
    };

    const handleToggleBranchAttendance = (branchId, enabled) => {
        if (!can('access', 'switch attendance on off')) {
            return;
        }

        toggleBranchAttendance(branchId, enabled, (response, err) => {
            if (response && response.success) {
                // Update the branch in the list
                setBranchList(prevList => 
                    prevList.map(branch => 
                        branch.id === branchId 
                            ? { ...branch, attendance_enabled: enabled }
                            : branch
                    )
                );
                toast.success(`Branch attendance ${enabled ? 'enabled' : 'disabled'} successfully`);
            } else if (err) {
                toast.error('Failed to toggle branch attendance');
            }
        });
    };

    const handleToggleUserAttendance = (userId, enabled) => {
        if (!can('access', 'switch attendance on off')) {
            return;
        }

        toggleUserAttendance(userId, enabled, (response, err) => {
            if (response && response.success) {
                // Update the user in the branch users attendance list
                setBranchUsersAttendance(prevList =>
                    prevList.map(branch => ({
                        ...branch,
                        users: branch.users.map(user =>
                            user.user_id === userId
                                ? { ...user, attendance_enabled: enabled }
                                : user
                        )
                    }))
                );
            }
        });
    };

    const handleToggleAttendance = (enabled) => {
        if (!can('access', 'switch attendance on off')) {
            return;
        }

        toggleAttendance(enabled, (response, err) => {
            if (response && response.success) {
                setAttendanceStatus(prev => ({ ...prev, attendance_enabled: enabled }));
                loadAttendanceStatus();
            }
        });
    };

    const getCurrentLocation = () => {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation is not supported by your browser'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude
                    });
                },
                (error) => {
                    reject(error);
                },
                { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
            );
        });
    };

    const handleQRScan = async () => {
        if (!attendanceStatus?.attendance_enabled) {
            return;
        }

        setScanning(true);
        try {
            // Get GPS location if available
            let location = null;
            try {
                location = await getCurrentLocation();
            } catch (error) {
                console.warn('GPS location not available:', error);
                // Continue without GPS
            }

            // For now, we'll use a manual input method
            // In production, you would integrate a QR scanner library like 'html5-qrcode' or 'react-qr-reader'
            const qrCode = prompt('Please scan or enter the QR code:');
            
            if (!qrCode) {
                setScanning(false);
                return;
            }

            // Ask for optional photo
            let photoFile = null;
            const usePhoto = window.confirm('Do you want to take a photo for verification?');
            if (usePhoto) {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = 'image/*';
                input.capture = 'environment'; // Use rear camera on mobile
                input.onchange = (e) => {
                    photoFile = e.target.files[0];
                    performSignIn(qrCode, location, photoFile);
                };
                input.click();
                return;
            }

            performSignIn(qrCode, location, null);
        } catch (error) {
            setScanning(false);
        }
    };

    const performSignIn = (qrCode, location, photoFile) => {
        const signInData = {
            qr_code: qrCode,
            device_id: deviceId
        };

        if (location) {
            signInData.latitude = location.latitude;
            signInData.longitude = location.longitude;
        }

        if (photoFile) {
            signInData.photo = photoFile;
        }

        signinAttendance(signInData, (response, err) => {
            setScanning(false);
            if (response && response.success) {
                loadAttendanceStatus();
                loadAttendanceList();
            }
        });
    };

    const handleManualSignout = () => {
        if (signoutLoading) {
            return;
        }
        setSignoutLoading(true);
        signoutAttendance((response, err) => {
            if (response && response.success) {
                getAttendanceStatus((response, err) => {
                    if (response && response.success) {
                        const newStatus = response.data;
                        setAttendanceStatus(newStatus);

                        // Update sessionStorage with latest status for polling comparison
                        const statusKey = `${newStatus?.signin_time || ''}_${newStatus?.signout_time || ''}_${newStatus?.is_signed_in || false}`;
                        sessionStorage.setItem('last_attendance_status', statusKey);
                        setAttendanceStatus('offline');
                        setSignoutLoading(false);
                        toast.success('Signed out successfully');
                    }else if (err) {
                        setSignoutLoading(false);
                        toast.error('Failed to sign out. Please try again.');
                    }
                });
                // Regenerate QR code if user has branch (so they can sign in again)
                // Admin users don't need QR codes
                if (hasAccessAttendance && user?.branch_id && branchAttendanceEnabled && !isAdminUser) {
                    loadAttendanceWithQR();
                }
            }else if (err) {
                setSignoutLoading(false);
                toast.error('Failed to sign out. Please try again.');
            }
            
            
        });
    };

    // Admin users with 'view branch attendance' permission: Show all related branches and users
    // Admin users (with switch attendance + view branch attendance) should see all their related branches
    if (hasViewBranchAttendance && isAdminUser) {
        return (
            <div className="container-fluid py-4">
                <div className="row mb-4">
                    <div className="col-12">
                        <h2 className="mb-4">Attendance</h2>
                    </div>
                </div>

                {/* Branch List - Show first, then click to view attendance */}
                {!filterBranch ? (
                    <div className="row mb-4">
                        <div className="col-12">
                            <div className="card">
                                <div className="card-header d-flex justify-content-between align-items-center">
                                    <h5 className="mb-0">Branch Attendance by User</h5>
                                    <button 
                                        className="btn btn-sm btn-outline-primary"
                                        onClick={handleRefreshBranchList}
                                        disabled={refreshing || signoutLoading}
                                    >
                                        {refreshing ? 'Refreshing...' : 'Refresh'}
                                    </button>
                                </div>
                                <div className="card-body">
                                    {loading ? (
                                        <div className="text-center p-4">
                                            <div className="spinner-border" role="status">
                                                <span className="visually-hidden">Loading...</span>
                                            </div>
                                        </div>
                                    ) : branchList.length === 0 ? (
                                        <div className="text-center p-4 text-muted">
                                            No branches found
                                        </div>
                                    ) : (
                                        <div className="row g-3">
                                            {branchList.map((branch) => (
                                                <div key={branch.id} className="col-md-4 col-lg-3">
                                                    <div 
                                                        className="card h-100 border cursor-pointer"
                                                        style={{ cursor: 'pointer', transition: 'all 0.3s' }}
                                                        onClick={(e) => {
                                                            // Don't trigger if clicking on toggle or button
                                                            if (e.target.closest('.form-check-input') || e.target.closest('.btn')) {
                                                                return;
                                                            }
                                                            setFilterBranch(branch.id.toString());
                                                            setFilterUser(''); // Reset user filter when branch changes
                                                            const filters = { branch_id: branch.id };
                                                            loadBranchUsersAttendance(filters);
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)';
                                                            e.currentTarget.style.transform = 'translateY(-2px)';
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            e.currentTarget.style.boxShadow = '';
                                                            e.currentTarget.style.transform = '';
                                                        }}
                                                    >
                                                        <div className="card-body">
                                                            <h6 className="card-title mb-2">{branch.business_name}</h6>
                                                            <div className="d-flex justify-content-between align-items-center mb-2">
                                                                <small className="text-muted">Today's Attendance</small>
                                                                <span className="badge bg-primary">{branch.today_attendance || 0}</span>
                                                            </div>
                                                            <div className="d-flex justify-content-between align-items-center mb-2">
                                                                <small className="text-muted">Online Users</small>
                                                                <span className="badge bg-success">{branch.online_users || 0}</span>
                                                            </div>
                                                            <div className="d-flex justify-content-between align-items-center mb-2">
                                                                <small className="text-muted">Status</small>
                                                                <span className={`badge ${branch.attendance_enabled ? 'bg-success' : 'bg-danger'}`}>
                                                                    {branch.attendance_enabled ? 'Enabled' : 'Disabled'}
                                                                </span>
                                                            </div>
                                                            {can('access', 'switch attendance on off') && (
                                                                <div className="d-flex justify-content-between align-items-center mb-3">
                                                                    <small className="text-muted">Toggle Attendance</small>
                                                                    <div className="form-check form-switch mb-0">
                                                                        <input
                                                                            className="form-check-input"
                                                                            type="checkbox"
                                                                            id={`branch-attendance-${branch.id}`}
                                                                            checked={branch.attendance_enabled ?? true}
                                                                            onChange={(e) => {
                                                                                e.stopPropagation();
                                                                                handleToggleBranchAttendance(branch.id, e.target.checked);
                                                                            }}
                                                                            style={{ cursor: 'pointer' }}
                                                                        />
                                                                    </div>
                                                                </div>
                                                            )}
                                                            <div className="mt-3 text-center">
                                                                <button 
                                                                    className="btn btn-sm btn-primary w-100"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setFilterBranch(branch.id.toString());
                                                                        setFilterUser(''); // Reset user filter when branch changes
                                                                        // Load users for this branch when branch is selected
                                                                        loadAllUsers(branch.id.toString());
                                                                        const filters = { branch_id: branch.id };
                                                                        loadBranchUsersAttendance(filters);
                                                                    }}
                                                                >
                                                                    View Attendance
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Back button and selected branch info */}
                        <div className="row mb-3">
                            <div className="col-12">
                                <button
                                    className="btn btn-outline-secondary btn-sm"
                                    onClick={() => {
                                        setFilterBranch('');
                                        setBranchUsersAttendance([]);
                                        setFilterDate('');
                                        setFilterStartTime('');
                                        setFilterEndTime('');
                                        setFilterUser('');
                                    }}
                                >
                                    <i className="bi bi-arrow-left me-2"></i>Back to Branch List
                                </button>
                                <span className="ms-3">
                                    <strong>Selected Branch:</strong> {
                                        branchList.find(b => b.id.toString() === filterBranch)?.business_name || 'N/A'
                                    }
                                </span>
                            </div>
                        </div>

                        {/* Filters Section */}
                        <div className="row mb-4">
                            <div className="col-12">
                                <div className="card">
                                    <div className="card-header">
                                        <h5 className="mb-0">Filters</h5>
                                    </div>
                                    <div className="card-body">
                                        <div className="row g-3">
                                            <div className="col-md-3">
                                                <label className="form-label">Date</label>
                                                <input
                                                    type="date"
                                                    className="form-control"
                                                    value={filterDate}
                                                    onChange={(e) => setFilterDate(e.target.value)}
                                                />
                                            </div>
                                            <div className="col-md-2">
                                                <label className="form-label">Start Time </label>
                                                <input
                                                    type="time"
                                                    className="form-control"
                                                    value={filterStartTime}
                                                    onChange={(e) => setFilterStartTime(e.target.value)}
                                                />
                                            </div>
                                            <div className="col-md-2">
                                                <label className="form-label">End Time </label>
                                                <input
                                                    type="time"
                                                    className="form-control"
                                                    value={filterEndTime}
                                                    onChange={(e) => setFilterEndTime(e.target.value)}
                                                />
                                            </div>
                                            <div className="col-md-3">
                                                <label className="form-label">User</label>
                                                <select
                                                    className="form-select"
                                                    value={filterUser}
                                                    onChange={(e) => setFilterUser(e.target.value)}
                                                >
                                                    <option value="">All Users</option>
                                                    {allUsers
                                                        .filter(usr => !filterBranch || usr.branch_id === parseInt(filterBranch))
                                                        .map((usr) => (
                                                            <option key={usr.id} value={usr.id}>
                                                                {usr.name} ({usr.email})
                                                            </option>
                                                        ))}
                                                </select>
                                            </div>
                                            <div className="col-md-2 d-flex align-items-end">
                                                <button
                                                    className="btn btn-primary w-100"
                                                    onClick={() => {
                                                        const filters = {};
                                                        filters.branch_id = parseInt(filterBranch);
                                                        if (filterDate) filters.date = filterDate;
                                                        if (filterStartTime) filters.start_time = filterStartTime;
                                                        if (filterEndTime) filters.end_time = filterEndTime;
                                                        if (filterUser) filters.user_id = parseInt(filterUser);
                                                        loadBranchUsersAttendance(filters);
                                                    }}
                                                >
                                                    Apply
                                                </button>
                                            </div>
                                        </div>
                                        {(filterDate || filterStartTime || filterEndTime || filterUser) && (
                                            <div className="row mt-3">
                                                <div className="col-12">
                                                    <button
                                                        className="btn btn-sm btn-outline-secondary"
                                                        onClick={() => {
                                                            setFilterDate('');
                                                            setFilterStartTime('');
                                                            setFilterEndTime('');
                                                            setFilterUser('');
                                                            loadBranchUsersAttendance({ branch_id: parseInt(filterBranch) });
                                                        }}
                                                    >
                                                        Clear Filters
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Branch Users Attendance Table - Flat List */}
                        <div className="row mb-4">
                            <div className="col-12">
                                <div className="card">
                                    <div className="card-header d-flex justify-content-between align-items-center">
                                        <div>
                                            <h5 className="mb-0">Attendance Records</h5>
                                        </div>
                                        <button 
                                            className="btn btn-sm btn-outline-primary"
                                            onClick={() => {
                                                const filters = {};
                                                filters.branch_id = parseInt(filterBranch);
                                                if (filterDate) filters.date = filterDate;
                                                if (filterStartTime) filters.start_time = filterStartTime;
                                                if (filterEndTime) filters.end_time = filterEndTime;
                                                if (filterUser) filters.user_id = parseInt(filterUser);
                                                handleRefreshBranchUsersAttendanceWithFilters(filters);
                                            }}
                                            disabled={refreshing || signoutLoading}
                                        >
                                            {refreshing ? 'Refreshing...' : 'Refresh'}
                                        </button>
                                    </div>
                                    <div className="card-body">
                                        {loading ? (
                                            <div className="text-center p-4">
                                                <div className="spinner-border" role="status">
                                                    <span className="visually-hidden">Loading...</span>
                                                </div>
                                            </div>
                                        ) : (() => {
                                            const filteredRecords = branchUsersAttendance.filter(record => {
                                                if (filterBranch && record.branch_id !== parseInt(filterBranch)) {
                                                    return false;
                                                }
                                                if (filterUser && record.user_id !== parseInt(filterUser)) {
                                                    return false;
                                                }
                                                return true;
                                            });
                                            return filteredRecords.length === 0 ? (
                                            <div className="text-center p-4 text-muted">
                                                No attendance records found
                                            </div>
                                        ) : (() => {
                                            // Group records by user and calculate totals
                                            const userGroups = {};
                                            filteredRecords.forEach(record => {
                                                const userId = record.user_id;
                                                if (!userGroups[userId]) {
                                                    userGroups[userId] = {
                                                        user_id: userId,
                                                        user_name: record.user_name,
                                                        email: record.email,
                                                        records: [],
                                                        total_seconds: 0
                                                    };
                                                }
                                                userGroups[userId].records.push(record);
                                                
                                                // Calculate duration in seconds if not provided
                                                let durationSeconds = record.duration_seconds;
                                                if (!durationSeconds && record.clock_in !== '-' && record.clock_out !== '-') {
                                                    const clockIn = new Date(record.clock_in);
                                                    const clockOut = new Date(record.clock_out);
                                                    durationSeconds = Math.floor((clockOut - clockIn) / 1000);
                                                } else if (!durationSeconds && record.clock_in !== '-' && record.clock_out === '-') {
                                                    // Ongoing session
                                                    const clockIn = new Date(record.clock_in);
                                                    const now = new Date();
                                                    durationSeconds = Math.floor((now - clockIn) / 1000);
                                                }
                                                
                                                if (durationSeconds) {
                                                    userGroups[userId].total_seconds += durationSeconds;
                                                }
                                            });

                                            // Format total duration
                                            const formatDuration = (totalSeconds) => {
                                                if (!totalSeconds || totalSeconds === 0) return '-';
                                                const hours = Math.floor(totalSeconds / 3600);
                                                const minutes = Math.floor((totalSeconds % 3600) / 60);
                                                const seconds = Math.floor(totalSeconds % 60);
                                                return `${hours}h ${minutes}m ${seconds}s`;
                                            };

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

                                            // Format IP address for display
                                            const formatIpAddress = (ipAddress) => {
                                                if (!ipAddress || ipAddress === '-') return '-';
                                                // If it's already formatted or short, return as is
                                                if (ipAddress.length <= 30) return ipAddress;
                                                return ipAddress.substring(0, 30) + '...';
                                            };

                                            const userGroupsArray = Object.values(userGroups);

                                            return (
                                                <div className="table-responsive">
                                                    <table className="table table-striped table-hover">
                                                        <thead>
                                                            <tr>
                                                                <th>User Name</th>
                                                                <th>Email</th>
                                                                <th>Date</th>
                                                                <th>Clock In</th>
                                                                <th>Clock Out</th>
                                                                <th>Duration</th>
                                                                <th>Device</th>
                                                                <th>IP Address</th>
                                                                <th>Location</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {userGroupsArray.map((userGroup, groupIndex) => (
                                                                <React.Fragment key={userGroup.user_id}>
                                                                    {userGroup.records.map((record, recordIndex) => (
                                                                        <tr key={record.id} className={recordIndex === 0 ? 'table-primary' : ''}>
                                                                            {recordIndex === 0 && (
                                                                                <>
                                                                                    <td rowSpan={userGroup.records.length} className="align-middle fw-bold">
                                                                                        {userGroup.user_name}
                                                                                    </td>
                                                                                    <td rowSpan={userGroup.records.length} className="align-middle">
                                                                                        {userGroup.email}
                                                                                    </td>
                                                                                </>
                                                                            )}
                                                                            <td>{record.date}</td>
                                                                            <td>{record.clock_in !== '-' ? formatToKualaLumpurTime(record.clock_in) : '-'}</td>
                                                                            <td>{record.clock_out !== '-' ? formatToKualaLumpurTime(record.clock_out) : '-'}</td>
                                                                            <td><strong>{record.duration}</strong></td>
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
                                                                                            {expandedDeviceIds[record.id] 
                                                                                                ? (record.device_id || '-') 
                                                                                                : formatDeviceId(record.device_id)
                                                                                            }
                                                                                        </small>
                                                                                        {record.device_id && record.device_id !== '-' && record.device_id.length > 30 && (
                                                                                            <button
                                                                                                className="btn btn-sm btn-link p-0 text-primary"
                                                                                                style={{ 
                                                                                                    fontSize: '0.75rem', 
                                                                                                    whiteSpace: 'nowrap',
                                                                                                    flexShrink: 0,
                                                                                                    marginTop: '-2px'
                                                                                                }}
                                                                                                onClick={() => toggleDeviceDetails(record.id)}
                                                                                                title={expandedDeviceIds[record.id] ? 'Show less' : 'Show complete device ID'}
                                                                                            >
                                                                                                {expandedDeviceIds[record.id] ? 'Show less' : 'Show more'}
                                                                                            </button>
                                                                                        )}
                                                                                    </div>
                                                                                    {expandedDeviceIds[record.id] && record.device_id && record.device_id !== '-' && (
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
                                                                                                {record.device_id}
                                                                                            </code>
                                                                                        </div>
                                                                                    )}
                                                                                </div>
                                                                            </td>
                                                                            <td>
                                                                                <small className="text-muted" title={record.ip_address}>
                                                                                    {formatIpAddress(record.ip_address)}
                                                                                </small>
                                                                            </td>
                                                                            <td>
                                                                                {record.latitude && record.longitude ? (
                                                                                    <div>
                                                                                        <a 
                                                                                            href={`https://www.google.com/maps?q=${record.latitude},${record.longitude}`}
                                                                                            target="_blank"
                                                                                            rel="noopener noreferrer"
                                                                                            className="btn btn-sm btn-link p-0 text-primary"
                                                                                            style={{ fontSize: '0.875rem' }}
                                                                                        >
                                                                                            View Location
                                                                                        </a>
                                                                                    </div>
                                                                                ) : (
                                                                                    <small className="text-muted">{record.location}</small>
                                                                                )}
                                                                            </td>
                                                                        </tr>
                                                                    ))}
                                                                    <tr className="table-info fw-bold">
                                                                        <td colSpan="5" className="text-end">
                                                                            Total Duration for {userGroup.user_name}:
                                                                        </td>
                                                                        <td className="text-primary">
                                                                            {formatDuration(userGroup.total_seconds)}
                                                                        </td>
                                                                        <td colSpan="3"></td>
                                                                    </tr>
                                                                </React.Fragment>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            );
                                        })();
                                        })()}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        );
    }

    // Regular branch users with 'view branch attendance' permission: QR Code + Previous Day Attendance
    if (hasViewBranchAttendance && user?.branch_id && branchAttendanceEnabled) {
        return (
            <div className="container-fluid py-4">
                <div className="row mb-4">
                    <div className="col-12">
                        <h2 className="mb-4">Attendance</h2>
                    </div>
                </div>

                {/* QR Code Display with Sign Off Button - Only for non-admin users */}
                {!isAdminUser && (
                    <div className="row mb-4">
                        <div className="col-md-6 mb-3">
                            <div className="card">
                                <div className="card-body">
                                    <h5 className="card-title">QR</h5>
                                   
                                    {loading ? (
                                        <div className="text-center p-4">
                                            <div className="spinner-border" role="status">
                                                <span className="visually-hidden">Loading...</span>
                                            </div>
                                        </div>
                                    ) : qrCodeString && !attendanceStatus?.is_signed_in && attendanceStatus?.status !== 'online' ? (
                                        <div className="text-center">
                                            <div className="p-3 border rounded mb-3 d-flex justify-content-center">
                                                <QRCodeSVG 
                                                    value={qrCodeString}
                                                    size={300}
                                                    level="H"
                                                    includeMargin={true}
                                                />
                                            </div>
                                            {qrCodeTimeRemaining !== null && (
                                                <small className={`d-block mb-2 ${qrCodeTimeRemaining <= 10 ? 'text-danger fw-bold' : 'text-muted'}`}>
                                                    QR code expires in {qrCodeTimeRemaining} second{qrCodeTimeRemaining !== 1 ? 's' : ''}
                                                </small>
                                            )}
                                            {/* <small className="text-muted d-block mb-2">
                                                Scan QR code and click the URL to check in
                                            </small>
                                            <a 
                                                href={qrCodeString} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="btn btn-sm btn-outline-primary mt-2"
                                            >
                                                Open Check-in URL
                                            </a> */}
                                        </div>
                                    ) : deviceError ? (
                                        <div className="text-center p-4">
                                            <div className="alert alert-danger">
                                                <strong>{deviceError}</strong>
                                            </div>
                                        </div>
                                    ) : attendanceStatus?.is_signed_in || attendanceStatus?.status === 'online' ? (
                                        <div className="text-center p-4">
                                            <div className="alert alert-success mb-3">
                                                <strong>✓ Signed In</strong>
                                            </div>
                                            <div className="mb-3">
                                                <p className="mb-2">
                                                    <strong>Sign In Time:</strong><br/>
                                                    {attendanceStatus?.signin_time 
                                                        ? formatToKualaLumpurTime(attendanceStatus.signin_time)
                                                        : 'N/A'}
                                                </p>
                                            </div>
                                            <button 
                                                className="btn btn-danger btn-lg w-100"
                                                onClick={handleManualSignout}
                                                disabled={loading || signoutLoading}
                                            >
                                                {signoutLoading ? 'Please Wait' : 'Sign Off'}
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="text-center p-4">
                                            <div className="spinner-border" role="status">
                                                <span className="visually-hidden">Generating QR code...</span>
                                            </div>
                                            {/* <p className="mt-2 text-muted">Loading device IP...</p> */}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Previous Day Attendance List */}
                <div className="row">
                    <div className="col-12">
                        <div className="card">
                            <div className="card-header d-flex justify-content-between align-items-center">
                                <h5 className="mb-0">Previous Day Attendance</h5>
                                <button 
                                    className="btn btn-sm btn-outline-primary"
                                    onClick={handleRefreshBranchData}
                                    disabled={refreshing || signoutLoading}
                                >
                                    {refreshing ? 'Refreshing...' : 'Refresh'}
                                </button>
                            </div>
                            <div className="card-body">
                                {loading ? (
                                    <div className="text-center p-4">
                                        <div className="spinner-border" role="status">
                                            <span className="visually-hidden">Loading...</span>
                                        </div>
                                    </div>
                                ) : previousDayAttendance.length === 0 ? (
                                    <div className="text-center p-4 text-muted">
                                        No attendance records found for previous day
                                    </div>
                                ) : (
                                    <div className="table-responsive">
                                        <table className="table table-striped">
                                            <thead>
                                                <tr>
                                                    <th>Staff Name</th>
                                                    <th>Email</th>
                                                    <th>Sign In Time</th>
                                                    <th>Sign Out Time</th>
                                                    <th>Status</th>
                                                    <th>Method</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {previousDayAttendance.map((record, index) => (
                                                    <tr key={index}>
                                                        <td>{record.user?.name || '-'}</td>
                                                        <td>{record.user?.email || '-'}</td>
                                                        <td>
                                                            {record.signin_time 
                                                                ? formatToKualaLumpurTime(record.signin_time)
                                                                : '-'
                                                            }
                                                        </td>
                                                        <td>
                                                            {record.signout_time 
                                                                ? formatToKualaLumpurTime(record.signout_time)
                                                                : '-'
                                                            }
                                                        </td>
                                                        <td>
                                                            <span className={`badge ${record.status === 'online' ? 'bg-success' : 'bg-secondary'}`}>
                                                                {record.status || 'offline'}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className="badge bg-info">
                                                                {record.login_method || 'qr_code'}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Users with 'view branch attendance' permission: Branch List with Toggle Switches
    if (hasViewBranchAttendance && !user?.branch_id) {
        return (
            <div className="container-fluid py-4">
                <div className="row mb-4">
                    <div className="col-12">
                        <h2 className="mb-4">Branch Attendance Management</h2>
                    </div>
                </div>

                {/* Branch Users Attendance Table - Grouped by Branch */}
                <div className="row mb-4">
                    <div className="col-12">
                        <div className="card">
                            <div className="card-header d-flex justify-content-between align-items-center">
                                <div>
                                    <h5 className="mb-0">Branch Attendance</h5>
                                </div>
                                <button 
                                    className="btn btn-sm btn-outline-primary"
                                    onClick={handleRefreshBranchUsersAndList}
                                    disabled={refreshing || signoutLoading}
                                >
                                    {refreshing ? 'Refreshing...' : 'Refresh'}
                                </button>
                            </div>
                            <div className="card-body">
                                {loading ? (
                                    <div className="text-center p-4">
                                        <div className="spinner-border" role="status">
                                            <span className="visually-hidden">Loading...</span>
                                        </div>
                                    </div>
                                ) : branchUsersAttendance.length === 0 ? (
                                    <div className="text-center p-4 text-muted">
                                        No branch users found
                                    </div>
                                ) : (
                                    <div>
                                        {branchUsersAttendance.map((branch) => (
                                            <div key={branch.branch_id} className="mb-4 border rounded p-3">
                                                <div className="d-flex justify-content-between align-items-center mb-3">
                                                    <h6 className="mb-0">
                                                        <strong>{branch.branch_name}</strong>
                                                        <span className={`badge ms-2 ${branch.attendance_enabled ? 'bg-success' : 'bg-danger'}`}>
                                                            {branch.attendance_enabled ? 'Branch Enabled' : 'Branch Disabled'}
                                                        </span>
                                                    </h6>
                                                    {can('access', 'switch attendance on off') && (
                                                        <div className="form-check form-switch">
                                                            <input
                                                                className="form-check-input"
                                                                type="checkbox"
                                                                checked={branch.attendance_enabled ?? true}
                                                                onChange={(e) => handleToggleBranchAttendance(branch.branch_id, e.target.checked)}
                                                            />
                                                            <label className="form-check-label ms-2">
                                                                Toggle All Users
                                                            </label>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="table-responsive">
                                                    <table className="table table-striped table-sm mb-0">
                                                        <thead>
                                                            <tr>
                                                                <th>User Name</th>
                                                                <th>Email</th>
                                                                <th>Status</th>
                                                                <th>Sign In Time</th>
                                                                <th>Sign Out Time</th>
                                                                <th>Working Hours</th>
                                                                <th>Attendance Enabled</th>
                                                                <th>Action</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {branch.users && branch.users.filter(userItem => userItem.user_id !== user?.id).length > 0 ? (
                                                                branch.users
                                                                    .filter(userItem => userItem.user_id !== user?.id)
                                                                    .map((userItem) => {
                                                                        // Calculate total working hours from all signin/signout pairs
                                                                        const calculateWorkingHours = () => {
                                                                            if (!userItem.signin_times || userItem.signin_times.length === 0) {
                                                                                return '-';
                                                                            }

                                                                            let totalSeconds = 0;
                                                                            const signinTimes = userItem.signin_times || [];
                                                                            const signoutTimes = userItem.signout_times || [];
                                                                            
                                                                            // Pair up signin and signout times
                                                                            signinTimes.forEach((signinTime, idx) => {
                                                                                const signin = new Date(signinTime);
                                                                                let signout = null;
                                                                                
                                                                                // Find corresponding signout time (same or next index)
                                                                                if (idx < signoutTimes.length) {
                                                                                    signout = new Date(signoutTimes[idx]);
                                                                                } else if (userItem.is_signed_in && idx === signinTimes.length - 1) {
                                                                                    // User is still signed in - calculate from last signin to now
                                                                                    signout = new Date();
                                                                                }
                                                                                
                                                                                if (signout && signout > signin) {
                                                                                    totalSeconds += (signout - signin) / 1000;
                                                                                }
                                                                            });

                                                                            if (totalSeconds === 0) {
                                                                                return '-';
                                                                            }

                                                                            const hours = Math.floor(totalSeconds / 3600);
                                                                            const minutes = Math.floor((totalSeconds % 3600) / 60);
                                                                            const seconds = Math.floor(totalSeconds % 60);
                                                                            
                                                                            if (userItem.is_signed_in && signinTimes.length > signoutTimes.length) {
                                                                                return `${hours}h ${minutes}m ${seconds}s (ongoing)`;
                                                                            }
                                                                            return `${hours}h ${minutes}m ${seconds}s`;
                                                                        };

                                                                        return (
                                                                            <tr key={userItem.user_id}>
                                                                                <td>{userItem.name}</td>
                                                                                <td>{userItem.email}</td>
                                                                                <td>
                                                                                    <span className={`badge ${userItem.status === 'online' ? 'bg-success' : 'bg-secondary'}`}>
                                                                                        {userItem.status || 'offline'}
                                                                                    </span>
                                                                                </td>
                                                                                <td>
                                                                                    {userItem.signin_times && userItem.signin_times.length > 0 ? (
                                                                                        <div>
                                                                                            {userItem.signin_times.map((time, idx) => (
                                                                                                <div key={idx} className="small">
                                                                                                    {formatToKualaLumpurTime(time)}
                                                                                                </div>
                                                                                            ))}
                                                                                        </div>
                                                                                    ) : (
                                                                                        '-'
                                                                                    )}
                                                                                </td>
                                                                                <td>
                                                                                    {userItem.signout_times && userItem.signout_times.length > 0 ? (
                                                                                        <div>
                                                                                            {userItem.signout_times.map((time, idx) => (
                                                                                                <div key={idx} className="small">
                                                                                                    {formatToKualaLumpurTime(time)}
                                                                                                </div>
                                                                                            ))}
                                                                                        </div>
                                                                                    ) : (
                                                                                        '-'
                                                                                    )}
                                                                                </td>
                                                                                <td>
                                                                                    <strong>{calculateWorkingHours()}</strong>
                                                                                </td>
                                                                                <td>
                                                                                    <span className={`badge ${userItem.attendance_enabled ? 'bg-success' : 'bg-danger'}`}>
                                                                                        {userItem.attendance_enabled ? 'Enabled' : 'Disabled'}
                                                                                    </span>
                                                                                </td>
                                                                                <td>
                                                                                    {can('access', 'switch attendance on off') && (
                                                                                        <div className="form-check form-switch">
                                                                                            <input
                                                                                                className="form-check-input"
                                                                                                type="checkbox"
                                                                                                checked={userItem.attendance_enabled ?? true}
                                                                                                onChange={(e) => handleToggleUserAttendance(userItem.user_id, e.target.checked)}
                                                                                            />
                                                                                        </div>
                                                                                    )}
                                                                                </td>
                                                                            </tr>
                                                                        );
                                                                    })
                                                            ) : (
                                                                <tr>
                                                                    <td colSpan="8" className="text-center text-muted">
                                                                        No users in this branch
                                                                    </td>
                                                                </tr>
                                                            )}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Branch Summary Table */}
                <div className="row">
                    <div className="col-12">
                        <div className="card">
                            <div className="card-header d-flex justify-content-between align-items-center">
                                <h5 className="mb-0">Branch Summary</h5>
                                <button 
                                    className="btn btn-sm btn-outline-primary"
                                    onClick={handleRefreshBranchList}
                                    disabled={refreshing || signoutLoading}
                                >
                                    {refreshing ? 'Refreshing...' : 'Refresh'}
                                </button>
                            </div>
                            <div className="card-body">
                                {loading ? (
                                    <div className="text-center p-4">
                                        <div className="spinner-border" role="status">
                                            <span className="visually-hidden">Loading...</span>
                                        </div>
                                    </div>
                                ) : branchList.length === 0 ? (
                                    <div className="text-center p-4 text-muted">
                                        No branches found
                                    </div>
                                ) : (
                                    <div className="table-responsive">
                                        <table className="table table-striped">
                                            <thead>
                                                <tr>
                                                    <th>Branch Name</th>
                                                    <th>Today's Attendance</th>
                                                    <th>Yesterday's Attendance</th>
                                                    <th>Online Users</th>
                                                    <th>Attendance Status</th>
                                                    <th>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {branchList.map((branch) => (
                                                    <tr key={branch.id}>
                                                        <td>{branch.business_name}</td>
                                                        <td>{branch.today_attendance || 0}</td>
                                                        <td>{branch.yesterday_attendance || 0}</td>
                                                        <td>
                                                            <span className="badge bg-success">
                                                                {branch.online_users || 0}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className={`badge ${branch.attendance_enabled ? 'bg-success' : 'bg-danger'}`}>
                                                                {branch.attendance_enabled ? 'Enabled' : 'Disabled'}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            {can('access', 'switch attendance on off') && (
                                                                <div className="form-check form-switch">
                                                                    <input
                                                                        className="form-check-input"
                                                                        type="checkbox"
                                                                        checked={branch.attendance_enabled ?? true}
                                                                        onChange={(e) => handleToggleBranchAttendance(branch.id, e.target.checked)}
                                                                    />
                                                                </div>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Default View: Standard Attendance Management (for other roles)
    if (!attendanceStatus) {
        return (
            <div className="text-center p-5">
                <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    const isSignedIn = attendanceStatus.is_signed_in;
    const isEnabled = attendanceStatus.attendance_enabled;

    return (
        <div className="container-fluid py-4">
            <div className="row mb-4">
                <div className="col-12">
                    <h2 className="mb-4">Attendance Management</h2>
                </div>
            </div>

            {/* Attendance Status Card */}
            <div className="row mb-4">
                <div className="col-md-6 mb-3">
                    <div className="card">
                        <div className="card-body">
                            <h5 className="card-title">Attendance Status</h5>
                            <div className="mb-3">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <span>Status:</span>
                                    <span className={`badge ${isSignedIn ? 'bg-success' : 'bg-secondary'}`}>
                                        {isSignedIn ? 'Online' : 'Offline'}
                                    </span>
                                </div>
                                {attendanceStatus.signin_time && (
                                    <div className="d-flex justify-content-between align-items-center mb-2">
                                        <span>Sign In Time:</span>
                                        <span>{formatToKualaLumpurTime(attendanceStatus.signin_time)}</span>
                                    </div>
                                )}
                                {attendanceStatus.signout_time && (
                                    <div className="d-flex justify-content-between align-items-center mb-2">
                                        <span>Sign Out Time:</span>
                                        <span>{formatToKualaLumpurTime(attendanceStatus.signout_time)}</span>
                                    </div>
                                )}
                            </div>
                            {/* <div className="d-flex gap-2 flex-wrap">
                                {!isSignedIn && isEnabled && (
                                    <button 
                                        className="btn btn-primary" 
                                        onClick={handleQRScan}
                                        disabled={scanning}
                                    >
                                        {scanning ? 'Scanning...' : 'Scan QR Code to Sign In'}
                                    </button>
                                )}
                                {isSignedIn && isEnabled && (
                                    <button 
                                        className="btn btn-danger" 
                                        onClick={handleManualSignout}
                                    >
                                        Sign Out
                                    </button>
                                )}
                            </div> */}
                        </div>
                    </div>
                </div>

                {/* Attendance Toggle Card */}
                {can('access', 'switch attendance on off') && (
                    <div className="col-md-6 mb-3">
                        <div className="card">
                            <div className="card-body">
                                <h5 className="card-title">Attendance Control</h5>
                                <div className="form-check form-switch mb-3">
                                    <input
                                        className="form-check-input"
                                        type="checkbox"
                                        id="attendanceToggle"
                                        checked={isEnabled}
                                        onChange={(e) => handleToggleAttendance(e.target.checked)}
                                    />
                                    <label className="form-check-label" htmlFor="attendanceToggle">
                                        {isEnabled ? 'Attendance Enabled' : 'Attendance Disabled'}
                                    </label>
                                </div>
                                {!isEnabled && (
                                    <div className="alert alert-warning">
                                        When attendance is disabled, online status will not be shown.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* QR Code Display for users with access attendance and branch - Not for admin users */}
                {hasAccessAttendance && user?.branch_id && branchAttendanceEnabled && !isAdminUser && (
                    <div className="col-md-6 mb-3">
                        <div className="card">
                            <div className="card-body">
                                <h5 className="card-title">QR</h5>
                               
                                {qrCodeString && !isSignedIn ? (
                                    <div className="text-center">
                                        <div className="p-3 border rounded mb-3 d-flex justify-content-center">
                                            <QRCodeSVG 
                                                value={qrCodeString}
                                                size={300}
                                                level="H"
                                                includeMargin={true}
                                            />
                                        </div>
                                        {qrCodeTimeRemaining !== null && (
                                            <small className={`d-block mb-2 ${qrCodeTimeRemaining <= 10 ? 'text-danger fw-bold' : 'text-muted'}`}>
                                                QR code expires in {qrCodeTimeRemaining} second{qrCodeTimeRemaining !== 1 ? 's' : ''}
                                            </small>
                                        )}
                                        {/* <small className="text-muted d-block mb-2">
                                            Network IP: {deviceIP || 'Loading...'}
                                        </small> */}
                                        {/* <small className="text-muted d-block mb-2">
                                            Scan QR code and click the URL to check in
                                        </small> */}
                                        <a 
                                            href={qrCodeString} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="btn btn-sm btn-outline-primary mt-2"
                                        >
                                            Open Check-in URL
                                        </a>
                                    </div>
                                ) : deviceError ? (
                                    <div className="text-center p-4">
                                        <div className="alert alert-danger">
                                            <strong>{deviceError}</strong>
                                        </div>
                                    </div>
                                ) : isSignedIn && isEnabled ? (
                                    <div className="text-center p-4">
                                        <div className="alert alert-success mb-3">
                                            <strong>✓ Signed In</strong>
                                        </div>
                                        <div className="mb-3">
                                            <p className="mb-2">
                                                <strong>Sign In Time:</strong><br/>
                                                {attendanceStatus?.signin_time 
                                                    ? formatToKualaLumpurTime(attendanceStatus.signin_time)
                                                    : 'N/A'}
                                            </p>
                                        </div>
                                        <button 
                                            className="btn btn-danger btn-lg w-100"
                                            onClick={handleManualSignout}
                                            disabled={loading || signoutLoading}
                                        >
                                            {signoutLoading ? 'Please Wait' : 'Sign Off'}
                                        </button>
                                    </div>
                                ) : (
                                    <div className="text-center p-4">
                                        <div className="spinner-border" role="status">
                                            <span className="visually-hidden">Generating QR code...</span>
                                        </div>
                                        {/* <p className="mt-2 text-muted">Loading device IP...</p> */}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

            </div>

            {/* Attendance History */}
            <div className="row">
                <div className="col-12">
                    <div className="card">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <h5 className="mb-0">Attendance History</h5>
                            <button 
                                className="btn btn-sm btn-outline-primary"
                                onClick={handleRefreshAttendanceHistory}
                                disabled={refreshing || signoutLoading}
                            >
                                {refreshing ? 'Refreshing...' : 'Refresh'}
                            </button>
                        </div>
                        <div className="card-body">
                            {loading ? (
                                <div className="text-center p-4">
                                    <div className="spinner-border" role="status">
                                        <span className="visually-hidden">Loading...</span>
                                    </div>
                                </div>
                            ) : attendanceList.length === 0 ? (
                                <div className="text-center p-4 text-muted">
                                    No attendance records found for today
                                </div>
                            ) : (() => {
                                // Group attendance by date
                                const groupedByDate = attendanceList.reduce((acc, record) => {
                                    const dateKey = record.date || formatToKualaLumpurDate(record.signin_time);
                                    if (!acc[dateKey]) {
                                        acc[dateKey] = [];
                                    }
                                    acc[dateKey].push(record);
                                    return acc;
                                }, {});

                                // Sort dates in descending order (newest first)
                                const sortedDates = Object.keys(groupedByDate).sort((a, b) => {
                                    return new Date(b) - new Date(a);
                                });

                                // Calculate total time for a date
                                const calculateTotalTime = (records) => {
                                    let totalSeconds = 0;
                                    records.forEach(record => {
                                        if (record.signin_time && record.signout_time) {
                                            const signin = new Date(record.signin_time);
                                            const signout = new Date(record.signout_time);
                                            totalSeconds += (signout - signin) / 1000;
                                        }
                                    });
                                    const hours = Math.floor(totalSeconds / 3600);
                                    const minutes = Math.floor((totalSeconds % 3600) / 60);
                                    const seconds = Math.floor(totalSeconds % 60);
                                    return `${hours}h ${minutes}m ${seconds}s`;
                                };

                                return (
                                    <div className="table-responsive">
                                        {sortedDates.map((dateKey, dateIndex) => {
                                            const dateRecords = groupedByDate[dateKey].sort((a, b) => {
                                                const timeA = a.signin_time ? new Date(a.signin_time) : new Date(0);
                                                const timeB = b.signin_time ? new Date(b.signin_time) : new Date(0);
                                                return timeB - timeA; // Sort by signin time descending
                                            });
                                            const totalTime = calculateTotalTime(dateRecords);

                                            return (
                                                <div key={dateIndex} className="mb-4">
                                                    <h6 className="mb-3 text-primary">
                                                        📅 {formatToKualaLumpurTime(dateKey, {
                                                            weekday: 'long', 
                                                            year: 'numeric', 
                                                            month: 'long', 
                                                            day: 'numeric',
                                                            hour: undefined,
                                                            minute: undefined,
                                                            second: undefined,
                                                            hour12: undefined
                                                        })}
                                                    </h6>
                                                    <table className="table table-striped table-bordered">
                                                        <thead className="table-light">
                                                            <tr>
                                                                <th>#</th>
                                                                <th>Sign In Time</th>
                                                                <th>Sign Out Time</th>
                                                                <th>Duration</th>
                                                                <th>Status</th>
                                                                {/* <th>Method</th>
                                                                <th>Location</th> */}
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {dateRecords.map((record, recordIndex) => {
                                                                const signin = record.signin_time ? new Date(record.signin_time) : null;
                                                                const signout = record.signout_time ? new Date(record.signout_time) : null;
                                                                
                                                                // Calculate duration for this entry
                                                                let duration = '-';
                                                                if (signin && signout) {
                                                                    const diffMs = signout - signin;
                                                                    const hours = Math.floor(diffMs / (1000 * 60 * 60));
                                                                    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
                                                                    const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
                                                                    duration = `${hours}h ${minutes}m ${seconds}s`;
                                                                } else if (signin) {
                                                                    // Still signed in - calculate time from signin to now
                                                                    const now = new Date();
                                                                    const diffMs = now - signin;
                                                                    const hours = Math.floor(diffMs / (1000 * 60 * 60));
                                                                    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
                                                                    duration = `${hours}h ${minutes}m (ongoing)`;
                                                                }

                                                                return (
                                                                    <tr key={recordIndex}>
                                                                        <td>{recordIndex + 1}</td>
                                                                        <td>
                                                                            {signin 
                                                                                ? formatToKualaLumpurTime(signin)
                                                                                : '-'
                                                                            }
                                                                        </td>
                                                                        <td>
                                                                            {signout 
                                                                                ? formatToKualaLumpurTime(signout)
                                                                                : <span className="text-muted">-</span>
                                                                            }
                                                                        </td>
                                                                        <td>
                                                                            <strong>{duration}</strong>
                                                                        </td>
                                                                        <td>
                                                                            <span className={`badge ${record.status === 'online' ? 'bg-success' : 'bg-secondary'}`}>
                                                                                {record.status || 'offline'}
                                                                            </span>
                                                                        </td>
                                                                        {/* <td>
                                                                            <span className="badge bg-info">
                                                                                {record.login_method || 'manual'}
                                                                            </span>
                                                                        </td>
                                                                        <td>
                                                                            {record.latitude && record.longitude ? (
                                                                                <small>
                                                                                    📍 {record.latitude.toFixed(6)}, {record.longitude.toFixed(6)}
                                                                                </small>
                                                                            ) : (
                                                                                <span className="text-muted">-</span>
                                                                            )}
                                                                        </td> */}
                                                                    </tr>
                                                                );
                                                            })}
                                                            {/* Total row for this date */}
                                                            <tr className="table-info fw-bold">
                                                                <td colSpan="3" className="text-end">
                                                                    <strong>Total Time for this date:</strong>
                                                                </td>
                                                                <td>
                                                                    <strong>{totalTime}</strong>
                                                                </td>
                                                                <td colSpan="3"></td>
                                                            </tr>
                                                        </tbody>
                                                    </table>
                                                </div>
                                            );
                                        })}
                                    </div>
                                );
                            })()}
                            
                            {/* Pagination Controls */}
                            {attendanceList.length > 0 && (
                                <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
                                    <div className="text-muted">
                                        Showing {attendanceList.length} record{attendanceList.length !== 1 ? 's' : ''}
                                        {pagination.total > attendanceList.length && (
                                            <span> of {pagination.total}</span>
                                        )}
                                    </div>
                                    {pagination.has_more && (
                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={loadNextPage}
                                            disabled={loadingMore}
                                        >
                                            {loadingMore ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                    Loading...
                                                </>
                                            ) : (
                                                <>
                                                    Load More Days <i className="bi bi-arrow-down ms-1"></i>
                                                </>
                                            )}
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AttendancePage;
