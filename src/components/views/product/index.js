
import React, { useEffect, useState } from "react";
import Router, { useRouter } from "next/router";
import Category from "./tabs/Category";
import Discount from "./tabs/Discount";
import Products from "./tabs/Products";
import canAccess from '@/components/store/can';


function Product() {
    const router = useRouter();
    const pathName = router.asPath;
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
    useEffect(() => {
        if (pathName.match('/logistics')) {

        }
    }, [router, pathName]);


    return (
        <div className="">
            <ul className="nav nav-pills  nav-fill">
                {canAccess('access', 'view products') && <li className="nav-item" onClick={() => {
                    if (pathName.match('/logistics')) {
                        router.push("/logistics/product?tab=product");
                    } else {
                        router.push("/product?tab=product");
                    }

                    setActiveTab("product")
                }}>
                    <div className={`setting-pills nav-link  p-4 mx-auto w-75 cursor-pointer ${activeTab === "product" && "active"}`}>All Products</div>
                </li>}
                {canAccess('access', 'view categories') &&<li className="nav-item" onClick={() => {
                    if (pathName.match('/logistics')) {
                        router.push("/logistics/product?tab=category");
                    } else {
                        router.push("/product?tab=category");
                    }
                    setActiveTab("category")
                }}>
                    <div className={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${activeTab === "category" && "active"}`}>Category</div>
                </li>}
                {canAccess('access', 'view discount') && <li className="nav-item" onClick={() => {
                    if (pathName.match('/logistics')) {
                        router.push("/logistics/product?tab=discount");
                    } else {
                        router.push("/product?tab=discount");
                    }
                    setActiveTab("discount")
                }
                }>
                    <div className={`setting-pills nav-link  p-4  mx-auto w-75 cursor-pointer ${activeTab === "discount" && "active"}`} >Discount</div>
                </li>}
                {canAccess('access', `create ${tab || 'product'}`) && <li className="nav-item" >
                    <button onClick={() => {
                        if (pathName.match('/logistics')) {
                            router.push(`/logistics/product/${tab || 'product'}`)
                        } else {
                            Router.push(`/product/${tab || 'product'}`)
                        }

                    }} className={`btn btn-danger   p-4  mx-auto w-75 cursor-pointer text-capitalize`} >Add {tab || "product"}</button>
                </li>}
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