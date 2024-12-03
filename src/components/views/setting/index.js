
import React, { useEffect, useState } from "react";
import BillingTab from "./tabs/billing-tab";
import SecurityTab from "./tabs/security-tab";
import UsersTab from "./tabs/users-tab";
import Router, { useRouter } from "next/router";
import RolesTab from "./tabs/role-tab";
import { useSelector } from "react-redux";


const UserSettings = () => {
    const user = useSelector(state => state.data.user);

    const router = useRouter();
    const pathName = router.asPath;
    const [activeTab, setActiveTab] = useState('billing');

    const getActiveTab = () => {
        if (activeTab === "billing") {
            return <BillingTab />
        } else if (activeTab === "security") {
            return <SecurityTab />
        } else if (activeTab === "user") {
            return <UsersTab />
        } else {
            return <RolesTab />
        }

    }
    useEffect(() => {
        if (router) {
            if (router.query.tab === "user") {
                setActiveTab("user");
            } else if (router.query.tab === "security") {
                setActiveTab("security");
            } else if (router.query.tab === "roles") {
                setActiveTab("roles");
            } else {
                setActiveTab("billing");
            }
        }
    }, [router]);

    const redirectUrl = (tab) => {
        if (pathName.match('/logistics')) {
            Router.push(`/logistics/settings?tab=${tab}`)
        } else {
            Router.push(`/settings?tab=${tab}`)

        }
    };

    return (<div className="">
        <ul className="nav nav-pills  nav-fill">
            <li className="nav-item"
                onClick={() => { setActiveTab("billing"); redirectUrl('billing'); }}>
                <div className={`setting-pills nav-link  p-4 mx-auto w-75 cursor-pointer ${activeTab === "billing" && "active"}`}>Billing</div>
            </li>
            <li className="nav-item"
                onClick={() => { setActiveTab("security"); redirectUrl('security'); }}>
                <div className={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${activeTab === "security" && "active"}`}>Security</div>
            </li>
            <li className="nav-item"
                onClick={() => { setActiveTab("user"); redirectUrl('user'); }}>
                <div className={`setting-pills nav-link  p-4  mx-auto w-75 cursor-pointer ${activeTab === "user" && "active"}`} >User</div>
            </li>
            {(user?.role == 'super-admin' || user?.role == 'logistics' || user?.role == 'retailer') && <li className="nav-item"
                onClick={() => { setActiveTab("roles"); redirectUrl('roles'); }}>
                <div className={`setting-pills nav-link  p-4  mx-auto w-75 cursor-pointer ${activeTab === "roles" && "active"}`} >Roles</div>
            </li>}
        </ul>
        <div className="container p-5">
            {getActiveTab()}
        </div>
    </div>
    )
}
export default UserSettings;  