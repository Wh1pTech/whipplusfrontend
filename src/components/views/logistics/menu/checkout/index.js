import { ViewProductCategoryAction } from "@/components/actions";
import ProductCard from "@/components/cards/ProductCard";
import AddCustomer from "@/components/commons/AddCustomer";
import DiscountPopup from "@/components/commons/DiscountPopup";
import Order from "@/components/commons/Order";
import { useRouter } from "next/router";
import React, { useState, useEffect } from "react";
import InfiniteScroll from 'react-infinite-scroll-component';
import { useSelector } from "react-redux";

const CheckoutPage = () => {
    const router = useRouter();
    let slug = router.query.category;
    const [showNote, setShowNote] = useState({ show: false, productId: '' });
    const [selectedProduct, setSelectedProduct] = useState({});
    const [currentCustomer, setCurrentCustomer] = useState(0);
    const [updateCart, setUpdateCart] = useState(0);
    const [checkoutData, setCheckoutData] = useState(null);
    const activeOrderItems = useSelector(state => state.data.activeOrderItems);
    return (
        <div className=' d-flex flex-row flex-wrap '>
            <div className='pt-4 col-md-8 col-sm-6 col-12'>
                <div className='d-flex flex-row flex-wrap gap-3 mb-4'>
                    <div id="scrollableDiv" className="">
                        <div className="d-flex flex-row flex-wrap  gap-3"   >
                            {!checkoutData && <div class="spinner-border text-primary" role="status">
                                <span class="visually-hidden">Loading...</span>
                            </div>}
                            {checkoutData && checkoutData.length === 0 && <p className="text-center">No selected products</p>}
                            {checkoutData && checkoutData.length > 0 && checkoutData.map((item, index) => {
                                return <div className={` mb-3 ${showNote.show && (showNote.productId === item?.product?.id) ? "d-flex flex-row w-100 gap-3" : ""}`} key={index}>
                                    <ProductCard data={item?.product} index={index} setSelectedProduct={(data) => setSelectedProduct(data)} setShowNote={(data) => setShowNote(data)} showNote={showNote} setUpdateCart={(data) => setUpdateCart(data)} updateCart={updateCart} />
                                    {showNote.show && (showNote.productId === item.product.id) && < div className="flex-grow-1 align-self-end me-3 ">
                                        <div className="mb-3">
                                            <label htmlFor="title" className=" col-form-label  fs-14">Add Note</label>
                                            <div className="mb-2">
                                                <textarea type="text" name="title" className="form-control note p-2 " id="title" />
                                            </div>
                                            <div className="text-end">
                                                <button type="button" className="btn btn-primary rounded-pill px-5">Save</button>
                                            </div>
                                        </div>
                                    </div>}
                                </div>
                            })}
                        </div>
                    </div >
                </div>
            </div>
            <DiscountPopup />
            <AddCustomer currentCustomer={currentCustomer} setCurrentCustomer={(data) => setCurrentCustomer(data)} />
            <div className='bg-theme p-3 col-md-4 col-sm-6 col-12'>
                <Order currentCustomer={currentCustomer} updateCart={updateCart} setCheckoutData={(data) => setCheckoutData(data)} />
            </div>
        </div>
    )
}
export default CheckoutPage;
