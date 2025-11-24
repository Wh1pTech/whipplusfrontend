import React, { useEffect, useState, useCallback, useRef } from 'react';
import { QRCodeSVG } from "qrcode.react";
import { useSelector } from 'react-redux';
import { getDeviceIP, getAttendanceStatus } from '../actions/AttendanceActions';
import can from '@/components/store/can';
import CONSTANT from '@/components/api/constants';

const AttendanceQRModal = ({ show, onClose }) => {
    const user = useSelector(state => state.data.user);
    const [loading, setLoading] = useState(true);
    const [qrCodeString, setQrCodeString] = useState(null);
    const [deviceIP, setDeviceIP] = useState(null);
    const [qrCodeTimeRemaining, setQrCodeTimeRemaining] = useState(null);
    const [expirationTime, setExpirationTime] = useState(null);
    const [isEligible, setIsEligible] = useState(false);
    const [isSignedIn, setIsSignedIn] = useState(false);
    const attendanceCheckIntervalRef = useRef(null);

    // Helper function to check if user is eligible for QR code
    const checkEligibility = () => {
        try {
            const hasAccessAttendance = can('access', 'access attendance');
            const hasViewBranchAttendance = can('access', 'view branch attendance');
            const hasSwitchAttendance = can('access', 'switch attendance on off');
            const branchAttendanceEnabled = user?.branch?.attendance_enabled ?? true;
            const isAdminUser = hasSwitchAttendance && hasViewBranchAttendance;
            
            return {
                hasAccessAttendance,
                branchAttendanceEnabled,
                isAdminUser,
                isEligible: hasAccessAttendance && user?.branch_id && branchAttendanceEnabled && !isAdminUser
            };
        } catch (error) {
            console.error('Error checking eligibility:', error);
            return {
                hasAccessAttendance: false,
                branchAttendanceEnabled: true,
                isAdminUser: false,
                isEligible: false
            };
        }
    };

    // Generate QR code data
    const generateQRCodeData = useCallback((networkIP, branchId, userId, serverUrl = null) => {
        if (!networkIP || !branchId || !userId) return null;
        
        const now = Date.now();
        // QR code expires after 1 minute (60 seconds)
        const expiresIn = 60 * 1000; // 60 seconds in milliseconds
        const expirationTimestamp = now + expiresIn;
        
        // Create QR code data with user_id, branch_id, network_ip, unique nonce, and expiration
        const qrData = {
            user_id: userId,
            branch_id: branchId,
            network_ip: networkIP,
            timestamp: now,
            expiration_timestamp: expirationTimestamp,
            nonce: Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
        };
        
        // Base64 encode the JSON data
        const token = btoa(JSON.stringify(qrData));
        
        // Use server URL from API response if available, otherwise fallback to CONSTANT or localhost
        let apiBaseUrl = CONSTANT.API_BASE_URL;
        // if (serverUrl) {
        //     apiBaseUrl = serverUrl;
        // } else {
        //     apiBaseUrl = CONSTANT.API_BASE_URL || 'http://127.0.0.1:8000/api/v1';
        // }
        
        // Ensure it ends with /api/v1 or similar API path
        if (!apiBaseUrl.endsWith('/api/v1')) {
            apiBaseUrl = apiBaseUrl.replace(/\/$/, '') + '/api/v1';
        }
        
        const checkinUrl = `${apiBaseUrl}/attendance/checkin/${token}`;
        
        setQrCodeString(checkinUrl);
        setExpirationTime(expirationTimestamp);
        return checkinUrl;
    }, []);

    // Check attendance status
    const checkAttendanceStatus = useCallback(() => {
        getAttendanceStatus((response, err) => {
            if (response && response.success) {
                const attendanceData = response.data;
                const signedIn = attendanceData?.is_signed_in || false;
                setIsSignedIn(signedIn);
                
                // If user is signed in, close the modal
                if (signedIn && show) {
                    onClose();
                }
            }
        });
    }, [show, onClose]);

    // Load QR code when modal opens
    useEffect(() => {
        if (show) {
            // First check if user is already signed in
            checkAttendanceStatus();
            
            // Check if user is eligible for QR code
            const eligibility = checkEligibility();
            setIsEligible(eligibility.isEligible);
            
            if (!eligibility.isEligible) {
                setLoading(false);
                return;
            }

            setLoading(true);
            setQrCodeString(null);
            
            // Get network IP first, then generate QR code URL
            getDeviceIP((response, err) => {
                if (response && response.success) {
                    const networkIP = response.data.network_ip || response.data.ip_address;
                    const branchId = response.data.branch_id || user?.branch_id;
                    const userId = user?.id;
                    const serverUrl = response.data.server_url || null;
                    setDeviceIP(networkIP);
                    
                    generateQRCodeData(networkIP, branchId, userId, serverUrl);
                    setLoading(false);
                } else if (err) {
                    console.error('Failed to get network IP:', err);
                    setLoading(false);
                }
            });

            // Poll attendance status every 2 seconds to detect when attendance is recorded
            attendanceCheckIntervalRef.current = setInterval(() => {
                checkAttendanceStatus();
            }, 2000);
        } else {
            // Reset state when modal closes
            setLoading(true);
            setQrCodeString(null);
            setDeviceIP(null);
            setQrCodeTimeRemaining(null);
            setExpirationTime(null);
            setIsSignedIn(false);
            
            // Clear attendance check interval
            if (attendanceCheckIntervalRef.current) {
                clearInterval(attendanceCheckIntervalRef.current);
                attendanceCheckIntervalRef.current = null;
            }
        }

        return () => {
            if (attendanceCheckIntervalRef.current) {
                clearInterval(attendanceCheckIntervalRef.current);
                attendanceCheckIntervalRef.current = null;
            }
        };
    }, [show, user?.branch_id, user?.id, user?.branch, generateQRCodeData, checkAttendanceStatus]);

    // Countdown timer for QR code expiration
    useEffect(() => {
        if (!expirationTime || !show) {
            setQrCodeTimeRemaining(null);
            return;
        }

        const updateCountdown = () => {
            const now = Date.now();
            const remaining = Math.max(0, Math.floor((expirationTime - now) / 1000));
            setQrCodeTimeRemaining(remaining);

            if (remaining <= 0) {
                // QR code expired, regenerate
                const eligibility = checkEligibility();
                if (eligibility.isEligible) {
                    getDeviceIP((response, err) => {
                        if (response && response.success) {
                            const networkIP = response.data.network_ip || response.data.ip_address;
                            const branchId = response.data.branch_id || user?.branch_id;
                            const userId = user?.id;
                            const serverUrl = response.data.server_url || null;
                            setDeviceIP(networkIP);
                            generateQRCodeData(networkIP, branchId, userId, serverUrl);
                        }
                    });
                }
            }
        };

        updateCountdown();
        const interval = setInterval(updateCountdown, 1000);

        return () => clearInterval(interval);
    }, [expirationTime, show, user?.branch_id, user?.id, user?.branch, generateQRCodeData]);

    if (!show) return null;

    return (
        <>
            {/* Modal Backdrop */}
            <div
                className="modal-backdrop fade show"
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: '100vh',
                    zIndex: 10000000
                }}
            ></div>

            {/* Modal */}
            <div
                className="modal fade show"
                style={{
                    display: 'block',
                    zIndex: 10000001
                }}
                tabIndex="-1"
                onClick={(e) => {
                    if (e.target === e.currentTarget) {
                        onClose();
                    }
                }}
            >
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">Attendance QR Code</h5>
                            <button
                                type="button"
                                className="btn-close"
                                onClick={onClose}
                                aria-label="Close"
                            ></button>
                        </div>
                        <div className="modal-body">
                            <div className="p-4 d-flex flex-column align-items-center gap-4">
                                {loading ? (
                                    <div className="text-center p-4">
                                        <div className="spinner-border text-primary" role="status">
                                            <span className="visually-hidden">Generating QR code...</span>
                                        </div>
                                        <p className="mt-3 text-muted">Loading QR code...</p>
                                    </div>
                                ) : !isEligible ? (
                                    <div className="text-center p-4">
                                        <p className="text-muted">QR code is not available for your account.</p>
                                    </div>
                                ) : qrCodeString ? (
                                    <>
                                        <div className="text-center">
                                            <h6 className="mb-3">Scan this QR code to check in</h6>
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
                                            <small className="text-muted d-block mb-2">
                                                Network IP: {deviceIP || 'Loading...'}
                                            </small>
                                            <a 
                                                href={qrCodeString} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="btn btn-sm btn-outline-primary mt-2"
                                            >
                                                Open Check-in URL
                                            </a>
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-center p-4">
                                        <p className="text-muted">Failed to generate QR code. Please try again.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={onClose}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default AttendanceQRModal;

