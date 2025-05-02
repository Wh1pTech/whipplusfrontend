import React, { useEffect, useState } from "react";
import Router, { useRouter } from "next/router";
import { setUser } from "@/redux/auth/user.slice";
import { useDispatch } from "react-redux";
import { profile } from "@/components/actions";
import ScheltonPageLoading from "@/components/loaders/ScheltonPageLoading";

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