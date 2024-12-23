
import React, { useEffect, useState } from "react";
import ShippingTab from "./tabs/shipping-tab";
import Router, { useRouter } from "next/router";
import { useSelector } from "react-redux";
import PostCodeTab from "./tabs/postCode-tab";


const ShippingSettings = () => {
    const user = useSelector(state => state.data.user);

    const router = useRouter();
    const pathName = router.asPath;
    const [activeTab, setActiveTab] = useState('shipping');

    const getActiveTab = () => {
        if (activeTab === "weight") {
            return <ShippingTab />
        }
        else if (activeTab === "postcode") {
            return <PostCodeTab />
        }
        // else if (activeTab === "user") {
        //     return <UsersTab />
        // } else {
        //     return <RolesTab />
        // }

    }
    useEffect(() => {
        if (router) {
            if (router.query.tab === "weight") {
                setActiveTab("weight");
            } else if (router.query.tab === "postcode") {
                setActiveTab("postcode");
            }
        }
    }, [router]);

    const redirectUrl = (tab) => {
        if (pathName.match('/logistics')) {
            Router.push(`/logistics/shipping-settings?tab=${tab}`)
        } else {
            Router.push(`/`)

        }
    };


    return (<div className="">
        <ul className="nav nav-pills  nav-fill">
            <li className="nav-item"
                onClick={() => { setActiveTab("weight"); redirectUrl('weight'); }}>
                <div className={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${activeTab === "weight" && "active"}`}>Weight</div>
            </li>
            <li className="nav-item"
                onClick={() => { setActiveTab("postcode"); redirectUrl('postcode'); }}>
                <div className={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${activeTab === "postcode" && "active"}`}>Postcode</div>
            </li>
        </ul>
        <div className="container p-5">
            {getActiveTab()}
        </div>
    </div>
    )
}
export default ShippingSettings;  