
import React, { useState } from "react";
import Router from "next/router";
import Category from "./tabs/Category";
import Discount from "./tabs/Discount";
import Products from "./tabs/Products";


function Product() {

    const [activeTab, setActiveTab] = useState('product');

    return (
        <div className="container p-3">
            <ul className="nav nav-pills  nav-fill">
                <li className="nav-item" onClick={() => setActiveTab("product")}>
                    <div class={`setting-pills nav-link  p-4 mx-auto w-75 cursor-pointer ${activeTab === "product" && "active"}`}>All Products</div>
                </li>
                <li className="nav-item" onClick={() => setActiveTab("category")}>
                    <div class={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${activeTab === "category" && "active"}`}>Category</div>
                </li>
                <li className="nav-item" onClick={() => setActiveTab("discount")}>
                    <div class={`setting-pills nav-link  p-4  mx-auto w-75 cursor-pointer ${activeTab === "discount" && "active"}`} >Discount</div>
                </li>
                <li className="nav-item" >
                    <button onClick={() => {
                        // console.log(activeTab);
                        window.location.href = `/product/Add?type=${activeTab}`;
                        // Router.push(`/product/add?type=${activeTab}`);
                    }} className={`btn btn-danger   p-4  mx-auto w-75 cursor-pointer `} >{
                            activeTab === "product" ? "Add Product" : activeTab === "category" ? "Add Category" : activeTab === "discount" ? "Add Discount" : "Add Products"
                        }</button>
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