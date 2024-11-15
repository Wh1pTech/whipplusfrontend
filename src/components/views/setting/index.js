
import React, { useState } from "react";
import Router, { useRouter } from "next/router";
import BillingTab from "./tabs/billing-tab";
import SecurityTab from "./tabs/security-tab";
import UsersTab from "./tabs/users-tab";


function Setting() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('billing');

    return (
        <div className="container p-3">
            <ul className="nav nav-pills  nav-fill">
                <li className="nav-item" onClick={() => setActiveTab("billing")}>
                    <div class={`setting-pills nav-link  p-4 mx-auto w-75 cursor-pointer ${activeTab === "billing" && "active"}`}>Billing</div>
                </li>
                <li className="nav-item" onClick={() => setActiveTab("security")}>
                    <div class={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${activeTab === "security" && "active"}`}>Security</div>
                </li>
                <li className="nav-item" onClick={() => setActiveTab("user")}>
                    <div class={`setting-pills nav-link  p-4  mx-auto w-75 cursor-pointer ${activeTab === "user" && "active"}`} >User</div>
                </li>
            </ul>

            <div className="container p-5">
                {activeTab === "billing" && <BillingTab />}
                {activeTab === "security" && <SecurityTab />}
                {activeTab === "user" && <UsersTab />}
            </div>
        </div>

    )


}
export default Setting;  