
import React, { useEffect, useState } from "react";
import BillingTab from "./tabs/billing-tab";
import SecurityTab from "./tabs/security-tab";
import UsersTab from "./tabs/users-tab";
import Router, { useRouter } from "next/router";


const UserSettings = () => {

    const router = useRouter();
    const [activeTab, setActiveTab] = useState('billing');

    const getActiveTab = () => {
        if (activeTab === "billing") {
            return <BillingTab />
        } else if (activeTab === "security") {
            return <SecurityTab />
        } else {
            return <UsersTab />
        }
    }
    useEffect(() => {
        if (router) {
            if (router.query.tab === "user") {
                setActiveTab("user");
            } else if (router.query.tab === "security") {
                setActiveTab("security");
            } else {
                setActiveTab("billing");
            }
        }
    }, [router]);

    return (<div className="container p-3">
        <ul className="nav nav-pills  nav-fill">
            <li className="nav-item" onClick={() => { setActiveTab("billing"); Router.push('/settings?tab=billing') }}>
                <div class={`setting-pills nav-link  p-4 mx-auto w-75 cursor-pointer ${activeTab === "billing" && "active"}`}>Billing</div>
            </li>
            <li className="nav-item" onClick={() => { setActiveTab("security"); Router.push('/settings?tab=security') }}>
                <div class={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${activeTab === "security" && "active"}`}>Security</div>
            </li>
            <li className="nav-item" onClick={() => { setActiveTab("user"); Router.push('/settings?tab=user') }}>
                <div class={`setting-pills nav-link  p-4  mx-auto w-75 cursor-pointer ${activeTab === "user" && "active"}`} >User</div>
            </li>
        </ul>
        <div className="container p-5">
            {getActiveTab()}
        </div>
    </div>
    )
}
export default UserSettings;  