
import React, { useEffect, useState } from "react";
import BillingTab from "./tabs/billing-tab";
import SecurityTab from "./tabs/security-tab";
import UsersTab from "./tabs/users-tab";
import Router, { useRouter } from "next/router";
import RolesTab from "./tabs/role-tab";
import TaxTab from "./tabs/tax-tab";
import { useSelector } from "react-redux";
import ShippingSettings from "../logistics/shipping-setting";


const UserSettings = () => {
    const user = useSelector(state => state.data.user);
    const notAccessibleMenu = localStorage.getItem('active_user_id');

    const router = useRouter();
    const pathName = router.asPath;
    const [activeTab, setActiveTab] = useState('security');

    const getActiveTab = () => {
        if (activeTab === "billing") {
            return <BillingTab />
        } else if (activeTab === "security") {
            return <SecurityTab />
        } else if (activeTab === "user") {
            return <UsersTab />
        } else if (activeTab === "tax") {
            return <TaxTab />
        } else if (activeTab === "other-settings") {
            return <ShippingSettings />
        } else {
            return <RolesTab />
        }

    }
    useEffect(() => {
        if (router) {
            if (router.query.tab === "user" && user?.role !== 'super-admin') {
                setActiveTab("user");
            } else if (router.query.tab === "security" && user?.role !== 'super-admin') {
                setActiveTab("security");
            } else if (router.query.tab === "roles" && user?.role !== 'super-admin') {
                setActiveTab("roles");
            } else if (router.query.tab === "billing" && user?.role !== 'super-admin') {
                setActiveTab("billing");
            } else if (router.query.tab === "tax" && user?.role !== 'super-admin') {
                setActiveTab("tax");
            } else if (router.query.tab === "other-settings" && user?.role !== 'super-admin') {
                setActiveTab("other-settings");
            } else {
                setActiveTab("security");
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
            {user?.role !== 'super-admin' && <li className="nav-item"
                onClick={() => { setActiveTab("billing"); redirectUrl('billing'); }}>
                <div className={`setting-pills nav-link  p-4 mx-auto w-75 cursor-pointer ${activeTab === "billing" && "active"}`}>Billing</div>
            </li>}
            {!notAccessibleMenu && <li className="nav-item"
                onClick={() => { setActiveTab("security"); redirectUrl('security'); }}>
                <div className={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${activeTab === "security" && "active"}`}>Security</div>
            </li>}
            {user?.role !== 'super-admin' && <li className="nav-item"
                onClick={() => { setActiveTab("user"); redirectUrl('user'); }}>
                <div className={`setting-pills nav-link  p-4  mx-auto w-75 cursor-pointer ${activeTab === "user" && "active"}`} >User</div>
            </li>}
            {/* {(user?.role=='super-admin'||user?.role=='logistics'||user?.role=='retailer')&&<li className="nav-item"
                onClick={() => { setActiveTab("roles"); redirectUrl('roles'); }}>
                <div className={`setting-pills nav-link  p-4  mx-auto w-75 cursor-pointer ${activeTab==="roles"&&"active"}`} >Roles</div>
            </li>} */}
            {user?.role !== 'super-admin' && <li className="nav-item"
                onClick={() => { setActiveTab("tax"); redirectUrl('tax'); }}>
                <div className={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${activeTab === "tax" && "active"}`}>Tax Settings</div>
            </li>}
            {user?.role !== 'super-admin' && <li className="nav-item"
                onClick={() => { setActiveTab("other-settings"); redirectUrl('other-settings'); }}>
                <div className={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${activeTab === "other-settings" && "active"}`}>Other Settings</div>
            </li>}
        </ul>
        <div className="container p-5">
            {getActiveTab()}
        </div>
    </div>
    )
}
export default UserSettings;  