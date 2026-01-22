import React, { useEffect, useState } from "react";
import Router, { useRouter } from "next/router";
import { setUser } from "@/redux/auth/user.slice";
import { useDispatch } from "react-redux";
import { profile, registerDevice } from "@/components/actions";
import ScheltonPageLoading from "@/components/loaders/ScheltonPageLoading";
import { getDeviceFingerprint, setDeviceId } from '@/utils/deviceId';

const AutoLogin = () => {
    const dispatch = useDispatch();
    const router = useRouter();
    const { token } = router.query;
    const [isLoading, setIsLoading] = useState(true);
    const [authUser, setAuthUser] = useState(null);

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

return (
    <div className="flex justify-center items-center h-screen mt-5">
        {isLoading && <ScheltonPageLoading/>}
    </div>
);
}

export default AutoLogin;