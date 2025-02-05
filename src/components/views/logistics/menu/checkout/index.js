import { ViewAddedCartAction, ViewProductCategoryAction } from "@/components/actions";
import ProductCard from "@/components/cards/ProductCard";
import ScheltonOrderLoading from "@/components/loaders/ScheltonOrderLoading";
import ScheltonProductCard from "@/components/loaders/ScheltonProductCard";
import AddCustomer from "@/components/commons/AddCustomer";
import DiscountPopup from "@/components/commons/DiscountPopup";
import Order from "@/components/commons/Order";
import { setActiveOrderData, setActiveOrderItems } from "@/redux/auth/user.slice";
import { useRouter } from "next/router";
import React, { useState, useEffect } from "react";
import InfiniteScroll from 'react-infinite-scroll-component';
import { useDispatch, useSelector } from "react-redux";

const CheckoutPage = () => {
    const router = useRouter();
    let slug = router.query.category;
    const [showNote, setShowNote] = useState({ show: false, productId: '' });
    const [selectedProduct, setSelectedProduct] = useState({});
    const [currentCustomer, setCurrentCustomer] = useState(0);
    const [updateCart, setUpdateCart] = useState(0);
    const [userAddresses, setUserAddresses] = useState();
    const [loadOrder, setLoadOrder] = useState(true);
    const [confirmCustomer, setConfirmCustomer] = useState(false);
    const [addedItemsData, setAddedItems] = useState({});
    const activeOrderItems = useSelector(state => state.data.activeOrderItems);
    const dispatch = useDispatch();
    const token = localStorage.getItem('auth_token');

    const loadCartData = () => {
        setLoadOrder(true);
        ViewAddedCartAction((response, err) => {
            if (response) {
                setAddedItems(response.data);
                setLoadOrder(false);
                dispatch(setActiveOrderItems(response.data.order.quantity));
                dispatch(setActiveOrderData(response.data.order));
            } else {
                console.log(err);
            }
        });
    }

    useEffect(() => {
        if (token) {
            loadCartData();
        }
    }, [token, currentCustomer, activeOrderItems, updateCart]);

    return (<div>
        <div className=' d-flex flex-row flex-wrap '>
            <div className='pt-4 col-md-8 col-sm-6 col-12'>
                {loadOrder ? <div className="d-flex flex-row flex-wrap gap-3">

                    {[1, 2, 3, 4, 5, 6].map((item, index) => (<div key={index} className="card-width product-card p-2 d-flex flex-column gap-1">
                        <ScheltonProductCard />
                    </div>))}
                </div> : <div className='d-flex flex-row flex-wrap gap-3 mb-4'>
                    <div id="scrollableDiv" className="">
                        <div className="d-flex flex-row flex-wrap  gap-3"   >
                            {addedItemsData && addedItemsData.cart && addedItemsData.cart.length > 0 && addedItemsData.cart.map((item, index) => {
                                return <div className={` mb-3 ${showNote.show && (showNote.productId === item?.product?.id) ? "d-flex flex-row w-100 gap-3" : ""}`} key={index}>
                                    <ProductCard cartItemsData={addedItemsData} data={item?.product} index={index} setSelectedProduct={(data) => setSelectedProduct(data)} setShowNote={(data) => setShowNote(data)} showNote={showNote} setUpdateCart={(data) => setUpdateCart(data)} updateCart={updateCart} />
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
                            {addedItemsData && addedItemsData.cart && addedItemsData.cart.length === 0 && <p className="text-center">No selected products</p>}
                        </div>
                    </div >
                </div>}
            </div>
            {/* <DiscountPopup /> */}

            <div className='bg-theme p-3 col-md-4 col-sm-6 col-12'>
                {loadOrder ? <ScheltonOrderLoading /> : <Order cartItemsData={addedItemsData} setUpdateCart={(data) => setUpdateCart(data)} updateCart={updateCart} />}
            </div>
        </div>
        <AddCustomer currentCustomer={currentCustomer} setCurrentCustomer={(data) => setCurrentCustomer(data)} confirmCustomer={confirmCustomer} setConfirmCustomer={(data) => setConfirmCustomer(data)} cartItemsData={addedItemsData} />
    </div>
    )
}
export default CheckoutPage;
