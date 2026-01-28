import React, { useEffect, useState, useMemo } from "react";
import Router, { useRouter } from "next/router";
import { useSelector } from "react-redux";

// Tab Components
import BillingTab from "./tabs/billing-tab";
import SecurityTab from "./tabs/security-tab";
import UsersTab from "./tabs/users-tab";
import RolesTab from "./tabs/role-tab";
import TaxTab from "./tabs/tax-tab";
import ShippingSettings from "../logistics/shipping-setting";

const UserSettings = () => {
    const router = useRouter();
    const user = useSelector(state => state.data.user);
    const [activeTab, setActiveTab] = useState('security');
    const [isImpersonating, setIsImpersonating] = useState(false); // Replaces notAccessibleMenu

    // Check LocalStorage only on client-side to prevent Hydration Error
    useEffect(() => {
        setIsImpersonating(!!localStorage.getItem('active_user_id'));
    }, []);

    // Configuration for all tabs
    // This makes adding new tabs easy: just add an object here.
    const tabsConfig = useMemo(() => [
        { 
            key: 'billing', 
            label: 'Billing', 
            component: BillingTab, 
            isVisible: user?.role !== 'super-admin' 
        },
        { 
            key: 'security', 
            label: 'Security', 
            component: SecurityTab, 
            isVisible: !isImpersonating 
        },
        { 
            key: 'user', 
            label: 'User', 
            component: UsersTab, 
            isVisible: user?.role !== 'super-admin' 
        },
        // Roles tab is commented out in original, keeping logic available if needed
        // { key: 'roles', label: 'Roles', component: RolesTab, isVisible: ['super-admin', 'logistics', 'retailer'].includes(user?.role) },
        { 
            key: 'tax', 
            label: 'Tax Settings', 
            component: TaxTab, 
            isVisible: user?.role !== 'super-admin' 
        },
        { 
            key: 'other-settings', 
            label: 'Other Settings', 
            component: ShippingSettings, 
            isVisible: user?.role !== 'super-admin' 
        }
    ], [user?.role, isImpersonating]);

    // Handle Route Changes & Initial Load
    useEffect(() => {
        if (!router.isReady) return;

        const tabParam = router.query.tab;
        
        // Find if the requested tab exists and is currently visible to the user
        const targetTab = tabsConfig.find(t => t.key === tabParam);

        if (targetTab && targetTab.isVisible) {
            setActiveTab(tabParam);
        } else {
            // Default fallback
            setActiveTab('security'); 
        }
    }, [router.isReady, router.query.tab, tabsConfig]);

    const handleTabChange = (key) => {
        setActiveTab(key);
        
        const basePath = router.asPath.includes('/logistics') ? '/logistics/settings' : '/settings';
        
        Router.push({
            pathname: basePath,
            query: { tab: key }
        }, undefined, { shallow: true }); // Shallow routing prevents full page reload
    };

    // Dynamically render the active component
    const ActiveComponent = useMemo(() => {
        const tab = tabsConfig.find(t => t.key === activeTab);
        return tab ? tab.component : RolesTab; // Fallback component
    }, [activeTab, tabsConfig]);

    return (
        <div className="">
            <ul className="nav nav-pills nav-fill">
                {tabsConfig.map((tab) => (
                    tab.isVisible && (
                        <li 
                            key={tab.key} 
                            className="nav-item"
                            onClick={() => handleTabChange(tab.key)}
                        >
                            <div className={`setting-pills nav-link p-4 mx-auto w-75 cursor-pointer ${activeTab === tab.key ? "active" : ""}`}>
                                {tab.label}
                            </div>
                        </li>
                    )
                ))}
            </ul>
            
            <div className="container p-5">
                <ActiveComponent />
            </div>
        </div>
    );
}

export default UserSettings;