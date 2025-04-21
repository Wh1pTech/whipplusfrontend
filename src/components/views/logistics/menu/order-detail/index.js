import { ViewAddedCartAction, ViewProductCategoryAction } from "@/components/actions";
import { addProductNote, CreateProductColdChainAction, CreateProductRtsAction, getProductNote } from "@/components/actions/ProductsActions";
import ProductCard from "@/components/cards/ProductCard";
import ScheltonOrderLoading from "@/components/loaders/ScheltonOrderLoading";
import ScheltonProductCard from "@/components/loaders/ScheltonProductCard";
import AddCustomer from "@/components/commons/AddCustomer";
import DiscountPopup from "@/components/commons/DiscountPopup";
import Order from "@/components/commons/Order";
import { setActiveOrderData, setActiveOrderItems, setOrders } from "@/redux/auth/user.slice";
import Router, { useRouter } from "next/router";
import React, { useState, useEffect } from "react";
import InfiniteScroll from 'react-infinite-scroll-component';
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

const Product = () => {
    const router = useRouter();
    let slug = router.query.category;
    const [productsListData, setProductsListData] = useState([]);
    const [categoryData, setCategoryData] = useState({});
    const [loading, setLoading] = useState(true);
    const [saveNoteLoading, setSaveNoteLoading] = useState(false);
    const [pageSize, setPageSize] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [perPageSize, setPerPageSize] = useState(1000);
    const [showNote, setShowNote] = useState({ show: false, productId: '' });
    const [selectedProduct, setSelectedProduct] = useState({});
    const [currentCustomer, setCurrentCustomer] = useState(0);
    const [updateCart, setUpdateCart] = useState(0);
    const [addedItemsData, setAddedItems] = useState({});
    const [confirmCustomer, setConfirmCustomer] = useState(false);
    const [ordersData, setOrdersData] = useState([]);
    const [loadOrder, setLoadOrder] = useState(true);
    const [loadRtsAmount, setLoadRtsAmount] = useState(false);
    const [loadColdChainAmount, setLoadColdChainAmount] = useState(false);
    const dispatch = useDispatch();
    let token = localStorage.getItem('auth_token');
    const [rtsAmount, setRtsAmount] = useState(addedItemsData?.rts_amount || 0);
    const [coldChainAmount, setColdChainAmount] = useState(addedItemsData?.cold_chain_amount || 0);
    const activeOrderItems = useSelector(state => state.data.activeOrderItems);
    const activeOrderData = useSelector(state => state.data.activeOrderData);

    const loadData = (isOverite = false) => {
        let payload = {
            page: isOverite ? 1 : pageSize,
            per_page: perPageSize,
        };
        setLoading(true);
        ViewProductCategoryAction((slug || "up-sell"), payload, (response, err) => {
            if (response) {
                if (isOverite) {
                    setProductsListData(response.products.data);
                    setCategoryData(response.category);
                } else {
                    setProductsListData([...productsListData, ...response.products.data]);
                    setCategoryData(response.category);
                }
                let totalpage = Math.ceil(response.products.total / perPageSize);
                setTotalPages(totalpage);
                setPageSize(Number(response.products.current_page) + 1);
                setLoading(false);

            }
        });
    };

    useEffect(() => {
        setPageSize(1);
        if (token) {
            loadData(true);
        }
    }, [slug, token]);

    function debounce(fn, delay) {
        let timer;
        return function () {
            let context = this,
                args = arguments;
            clearTimeout(timer);
            timer = setTimeout(() => {
                fn.apply(context, args);
            }, delay);
        };
    };
    const getMoreProducts = () => {
        if (loading) {
            return false
        } else {
            if (pageSize <= totalPages) {
                debounce(loadData(), 100);
            } else {
                return false;
            }
        }
    }
    const loadCartData = () => {
        setLoadOrder(true);
        ViewAddedCartAction((response, err) => {
            if (response) {
                setAddedItems(response.data);
                setLoadOrder(false);
                dispatch(setActiveOrderItems(response.data.order.quantity));
                dispatch(setActiveOrderData(response.data.order));
                dispatch(setOrders(response.data.orders));
                setOrdersData(response.data.orders);
                localStorage.setItem('order_number', response.data.order.order_number);
                setRtsAmount(response.data.rts_amount || 0);
                setColdChainAmount(response.data.cold_chain_amount || 0);

            } else {
                console.log(err);
            }
        });
    }

    const handleAddNote = (noteText, productId) => {
        if (addedItemsData?.cart.length > 0 && addedItemsData?.cart.some(item => item?.product?.id === productId)) {
            setSaveNoteLoading(true);
            addProductNote(productId, { note: noteText }, (response, error) => {
                if (response) {
                    setSaveNoteLoading(false);
                    setShowNote({ show: false });
                } else {
                    setSaveNoteLoading(false);
                }

            });
        } else {
            toast.error('Product not found in cart');
        }
    };
    const getProductNotes = (productId) => {
        setSaveNoteLoading(true);
        getProductNote(productId, (response, error) => {
            setShowNote({ ...showNote, note: response?.data });
            setSaveNoteLoading(false);
        });
    }
    useEffect(() => {
        if (showNote.productId)
            getProductNotes(showNote.productId);

    }, [showNote.productId]);

    useEffect(() => {
        if (token) {
            loadCartData();
        }
    }, [token, currentCustomer, updateCart]);

    const handleSaveRtsAmount = () => {
        if (rtsAmount > 0) {
            setLoadRtsAmount(true);
            let payload = {
                order_id: activeOrderData?.id,
                rts_amount: rtsAmount
            }
            CreateProductRtsAction(payload, (response, error) => {
                if (response) {
                    loadCartData();
                    setLoadRtsAmount(false);
                } else {
                    console.log(error);
                }
            });
        } else {
            toast.error('Please enter amount');
        }
    }
    const handleSaveColdChainAmount = () => {
        if (coldChainAmount > 0) {
            setLoadColdChainAmount(true);
            let payload = {
                order_id: activeOrderData?.id,
                cold_chain_amount: coldChainAmount
            }
            CreateProductColdChainAction(payload, (response, error) => {
                if (response) {
                    loadCartData();
                    setLoadColdChainAmount(false);
                } else {
                    console.log(error);
                }
            });
        } else {
            toast.error('Please enter amount');
        }
    }

    useEffect(() => {
        if (slug?.match('rts')) {
            setLoading(false);
        }
    }, [slug]);


    return (
        <div className=' d-flex flex-row flex-wrap h-auto'>
            <div className='pt-4 col-md-8 col-sm-6 col-12'>
            {slug?.match('rts') && <div className="w-100 ">
                    <div className=" col-md-6">
                        <div className="d-flex flex-row gap-3 mb-4">
                            <label className="col-form-label fs-16"> Amount</label>
                            <input type="number" className="form-control" placeholder="Enter Amount" min={0} value={rtsAmount} onChange={(e) => setRtsAmount(e.target.value)} />
                        </div>
                    </div>
                    <div className="text-end col-md-6">
                        <button className="btn btn-primary px-5" disabled={loadRtsAmount} onClick={() => handleSaveRtsAmount()}>Next</button>
                    </div>
                </div>
                }
                {slug?.match('cold_chain') && <div className="w-100 ">
                    <div className=" col-md-6">
                        <div className="d-flex flex-row gap-3 mb-4">
                            <label className="col-form-label fs-16"> Amount</label>
                            <input type="number" className="form-control" placeholder="Enter Amount" min={0} value={coldChainAmount} onChange={(e) => setColdChainAmount(e.target.value)} />
                        </div>
                    </div>
                    <div className="text-end col-md-6">
                        <button className="btn btn-primary px-5" disabled={loadColdChainAmount} onClick={() => handleSaveColdChainAmount()}>Next</button>
                    </div>
                </div>
                }
                <div className='d-flex flex-row flex-wrap gap-3 mb-4'>
                    <div id="scrollableDiv" className="" style={{
                        height: (slug?.match('rts') || slug?.match('cold_chain')) ? "auto" : "100vh",
                        overflow: 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                    }}>
                        <InfiniteScroll
                            // height={'95vh'}
                            // className="my-scroll"
                            loader={loading &&( !slug?.match('cold_chain')) ? <div className="d-flex flex-row flex-wrap gap-3">

                                {[1, 2, 3, 4, 5, 6].map((item, index) => (<div key={index} className="card-width product-card p-2 d-flex flex-column gap-1">
                                    <ScheltonProductCard />
                                </div>))}
                            </div> : null}
                            hasMore={pageSize <= totalPages}
                            dataLength={productsListData?.length}
                            scrollableTarget="scrollableDiv"
                            // endMessage={
                            //     <div className="text-center">
                            //         <h5 className="mx-auto">
                            //             {loading &&
                            //                 <div className="text-center"><div className="spinner-border text-primary mx-auto" role="status">
                            //                     <span className="visually-hidden">Loading...</span>
                            //                 </div></div>
                            //             }
                            //         </h5>
                            //     </div>
                            // }
                            style={{ msOverflowY: "hidden", overflow: 'unset', }}
                            next={getMoreProducts}>

                            <div className="d-flex flex-row flex-wrap  gap-3" id="scrollableDiv"   >
                                {/* insurance Product */}
                                {!!categoryData?.is_upsell && <div className="card-width product-card p-2 d-flex flex-column gap-1">
                                    <div className="d-flex  flex-row gap-4 ">
                                        <div>
                                            <img
                                                style={{ width: '90px', height: "90px", objectFit: 'cover' }}
                                                src="/assets/images/insurance.png"
                                                alt="Insurance Fees"
                                                className="img-fluid rounded"
                                                onError={({ currentTarget }) => {
                                                    currentTarget.onerror = null; // prevents looping
                                                    currentTarget.src = "https://dummyimage.com/67x90";
                                                }}

                                            />
                                        </div>
                                        <div>
                                            <div className="fs-16">Insurance Fees</div>
                                            {/* <div className="text-primary fs-15">RM 200</div> */}
                                        </div>
                                    </div>
                                    <div className="text-center mt-auto mb-4">
                                        <button disabled={loading} className="btn btn-primary rounded-pill px-5" onClick={() => Router.push(`/logistics/menu/${slug}/insurance`)}>Add</button>
                                    </div>

                                </div>}
                                {/* insurance Product */}




                                {productsListData && productsListData.length > 0 && productsListData.map((item, index) => {
                                    return <div className={` mb-3 ${showNote.show && (showNote.productId === item.id) ? "d-flex flex-row w-100 gap-3" : ""}`} key={index}>
                                        <ProductCard data={item} cartItemsData={addedItemsData} index={index} setSelectedProduct={(data) => setSelectedProduct(data)} setShowNote={(data) => setShowNote(data)} showNote={showNote} setUpdateCart={(data) => setUpdateCart(data)} updateCart={updateCart} />
                                        {showNote.show && (showNote.productId === item.id) && < div className="flex-grow-1 align-self-end me-3 ">
                                            <div className="mb-3">
                                                <label htmlFor="title" className=" col-form-label  fs-14">Add Note</label>
                                                <div className="mb-2">
                                                    {saveNoteLoading ? (
                                                        <div className="form-control note p-2 d-flex align-items-center justify-content-center" style={{ minHeight: '80px' }}>
                                                            <div className="spinner-border spinner-border-sm text-primary" role="status">
                                                                <span className="visually-hidden">Loading...</span>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <textarea
                                                            type="text"
                                                            row={2}
                                                            value={showNote.note}
                                                            onChange={(e) => setShowNote({ ...showNote, note: e.target.value })}
                                                            name="title"
                                                            onKeyDownCapture={(e) => {
                                                                if (e.key == "Enter") {
                                                                    e.stopPropagation();
                                                                }
                                                            }}
                                                            className="form-control note p-2"
                                                            id="title"
                                                        />
                                                    )}
                                                </div>
                                                <div className="text-end">
                                                    <button
                                                        disabled={saveNoteLoading}
                                                        onClick={() => handleAddNote(showNote.note, showNote.productId)}
                                                        type="button"
                                                        className="btn btn-primary rounded-pill px-5"
                                                    >
                                                        Save
                                                    </button>
                                                </div>
                                            </div>
                                        </div>}

                                    </div>
                                })}
                                {productsListData.length === 0 && !loading && !slug?.match('rts')&& !slug?.match('cold_chain') && !categoryData?.is_upsell && <div className="w-100"> <div className="text-center mx-auto"><h3 className="mt-3">No data found</h3></div> </div>}
                            </div>
                        </InfiniteScroll>
                    </div >
                </div>
            </div>
            {/* <DiscountPopup /> */}
            <AddCustomer currentCustomer={currentCustomer} confirmCustomer={confirmCustomer} setConfirmCustomer={(data) => setConfirmCustomer(data)} setCurrentCustomer={(data) => setCurrentCustomer(data)} cartItemsData={addedItemsData} />
            <div className='bg-theme p-3 col-md-4 col-sm-6 col-12'>
                {loadOrder ? <ScheltonOrderLoading /> : <Order cartItemsData={addedItemsData} setUpdateCart={(data) => setUpdateCart(data)} updateCart={updateCart} ordersData={ordersData} />}
            </div>
        </div>
    )
}
export default Product;