
import React, { useEffect, useState } from "react";
import ShippingTab from "./tabs/shipping-tab";
import Router, { useRouter } from "next/router";
import { useSelector } from "react-redux";
import PostCodeTab from "./tabs/postCode-tab";
import PaymentTab from "./tabs/payment-tab";


const ShippingSettings = () => {
    const user = useSelector(state => state.data.user);

    const router = useRouter();
    const pathName = router.asPath;
    const currentTab = router.query.tab;
    const [activeTab, setActiveTab] = useState('weight');

    const getActiveTab = () => {
        if (activeTab === "weight") {
            return <ShippingTab />
        }
        if (activeTab === "payment") {
            return <PaymentTab />
        }
        else if (activeTab === "postcode") {
            return <PostCodeTab />
        }
    }
    useEffect(() => {
        if (router) {
            if (router.query.subTab === "weight") {
                setActiveTab("weight");
            } else if (router.query.subTab === "postcode") {
                setActiveTab("postcode");
            } else if (router.query.subTab === "payment") {
                setActiveTab("payment");
            } else {
                setActiveTab("weight");
            }
        }
    }, [router]);

    const redirectUrl = (tab) => {
        if (pathName.match('/logistics')) {
            Router.push(`/logistics/settings?tab=${currentTab}&subTab=${tab}`)
        } else {
            Router.push(`/`)

        }
    };

    return (<div className="">
        <ul className="nav nav-pills  nav-fill">
            <li className="nav-item"
                onClick={() => { setActiveTab("weight"); redirectUrl('weight'); }}>
                <div className={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${activeTab === "weight" && "active"}`}>Rate Of Ranges</div>
            </li>
            <li className="nav-item"
                onClick={() => { setActiveTab("postcode"); redirectUrl('postcode'); }}>
                <div className={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${activeTab === "postcode" && "active"}`}>Postcode</div>
            </li>
            <li className="nav-item"
                onClick={() => { setActiveTab("payment"); redirectUrl('payment'); }}>
                <div className={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${activeTab === "payment" && "active"}`}>Payment Method</div>
            </li>
        </ul>
        <div className="container py-5 ">
            {getActiveTab()}
        </div>
    </div>
    )
}
export default ShippingSettings;  