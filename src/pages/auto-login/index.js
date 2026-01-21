import React, { useEffect, useState } from "react";
import Router, { useRouter } from "next/router";
import { setUser } from "@/redux/auth/user.slice";
import { useDispatch, useSelector } from "react-redux";
import { profile, registerDevice } from "@/components/actions";
import ScheltonPageLoading from "@/components/loaders/ScheltonPageLoading";
import AttendanceQRModal from "@/components/modals/AttendanceQRModal";
import can from "@/components/store/can";
import { getAttendanceStatus } from "@/components/actions/AttendanceActions";
import { getDeviceFingerprint, setDeviceId } from '@/utils/deviceId';

const AutoLogin = () => {
    const dispatch = useDispatch();
    const router = useRouter();
    const { token } = router.query;
    const [isLoading, setIsLoading] = useState(true);
    const [authUser, setAuthUser] = useState(null);
    const [showQRModal, setShowQRModal] = useState(false);
    const user = useSelector(state => state.data.user);

    useEffect(() => {
        if (token) {
            localStorage.setItem('auth_token', token);
            profile((response, err) => {
                if (response) {
                    const userData={ ...response?.user, permissions: response?.permissions, token: response?.token, branch: response?.branch ,google2fa_auth: response?.google2fa_auth}
                    dispatch(setUser(userData));
                    setAuthUser(userData);
                    localStorage.setItem('auth_profile', JSON.stringify(response.user));
                    localStorage.setItem('permissions', JSON.stringify(response.permissions));
                   
                    // Clear QR modal shown flag on new login (same as regular login)
                    sessionStorage.removeItem('qr_modal_shown');
                   
                    // Register device after SSO login (same as regular login)
                    const deviceFingerprint = getDeviceFingerprint();
                    if (deviceFingerprint) {
                        registerDevice({
                            device_fingerprint: deviceFingerprint,
                            device_name: navigator.userAgent,
                            device_type: 'desktop'
                        }, (deviceResponse, deviceErr) => {
                            if (deviceResponse && deviceResponse.data) {
                                // Store admin-set device_id if device was registered
                                if (deviceResponse.data.device_id) {
                                    setDeviceId(deviceResponse.data.device_id);
                                } else {
                                    // Device limit reached or no admin device_id - clear any existing device_id
                                    setDeviceId(null);
                                }
                            }
                        });
                    }
                }
            });
        }
    }, [token]);

    useEffect(() => {
        if (authUser) { 
            setIsLoading(false);
            if (authUser.role === "logistics") {
                Router.push('/logistics/menu')
            } else {
                Router.push('/dashboard')
            }
        }
    }, [authUser]);

    // Check if user should see QR code popup after SSO login (same as regular login)
    useEffect(() => {
        if (!user || !token || showQRModal) return;
        
        // Wait a bit for permissions and device registration to complete
        const checkQRCodeEligibility = setTimeout(() => {
            try {
                const hasAccessAttendance = can('access', 'access attendance');
                const hasViewBranchAttendance = can('access', 'view branch attendance');
                const hasSwitchAttendance = can('access', 'switch attendance on off');
                const branchAttendanceEnabled = user?.branch?.attendance_enabled ?? true;
                const isAdminUser = hasSwitchAttendance && hasViewBranchAttendance;
                
                if (hasAccessAttendance && user?.branch_id && branchAttendanceEnabled && !isAdminUser) {
                    // Check if user is already signed in - if yes, don't show the modal
                    getAttendanceStatus((response, err) => {
                        if (response && response.success) {
                            const attendanceData = response.data;
                            const isSignedIn = attendanceData?.is_signed_in || false;
                            
                            // Only show QR modal if user is NOT already signed in
                            if (!isSignedIn) {
                                setShowQRModal(true);
                            }
                        } else {
                            // If status check fails, still show the modal (let the modal handle it)
                            setShowQRModal(true);
                        }
                    });
                }
            } catch (error) {
                console.error('Error checking QR code eligibility:', error);
            }
        }, 500); // Slightly longer delay to ensure device registration completes
        
        return () => clearTimeout(checkQRCodeEligibility);
    }, [user, token, showQRModal]);

return (
    <div className="flex justify-center items-center h-screen mt-5">
        {isLoading && <ScheltonPageLoading/>}
        <AttendanceQRModal 
            show={showQRModal} 
            onClose={() => setShowQRModal(false)} 
        />
    </div>
);
}

export default AutoLogin;