
import React, { useEffect, useState } from "react";
import Router, { useRouter } from "next/router";
import Category from "./tabs/Category";
import Discount from "./tabs/Discount";
import Products from "./tabs/Products";


function Product() {
    const router = useRouter();
    const { tab } = router.query;
    const [activeTab, setActiveTab] = useState(tab || "product");

    useEffect(() => {
        if (tab === "discount") {
            setActiveTab("discount")
        } else if (tab === "category") {
            setActiveTab("category")
        } else {
            setActiveTab("product")
        }
    }, [tab]);

    function capitalizeFirstLetter(val) {
        return String(val).charAt(0).toUpperCase() + String(val).slice(1);
    }

    return (
        <div className="container p-3">
            <ul className="nav nav-pills  nav-fill">
                <li className="nav-item" onClick={() => {
                    router.push("/product?tab=product");
                    setActiveTab("product")
                }}>
                    <div class={`setting-pills nav-link  p-4 mx-auto w-75 cursor-pointer ${activeTab === "product" && "active"}`}>All Products</div>
                </li>
                <li className="nav-item" onClick={() => {
                    router.push("/product?tab=category");
                    setActiveTab("category")
                }}>
                    <div class={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${activeTab === "category" && "active"}`}>Category</div>
                </li>
                <li className="nav-item" onClick={() => {
                    router.push("/product?tab=discount");
                    setActiveTab("discount")
                }}>
                    <div class={`setting-pills nav-link  p-4  mx-auto w-75 cursor-pointer ${activeTab === "discount" && "active"}`} >Discount</div>
                </li>
                <li className="nav-item" >
                    <button onClick={() => {
                        Router.push(`/product/${tab || 'product'}`)
                    }} className={`btn btn-danger   p-4  mx-auto w-75 cursor-pointer text-capitalize`} >Add {tab || "product"}</button>
                </li>
            </ul>

            <div className="container p-5">
                {
                    activeTab === "product" && <Products />
                }
                {
                    activeTab === "category" && <Category />
                }
                {
                    activeTab === "discount" && <Discount />
                }
            </div>
        </div>

    )


}
export default Product;  