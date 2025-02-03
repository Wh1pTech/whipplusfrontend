import { ViewAddedCartAction, ViewProductCategoryAction } from "@/components/actions";
import { addProductNote, getProductNote } from "@/components/actions/ProductsActions";
import ProductCard from "@/components/cards/ProductCard";
import AddCustomer from "@/components/commons/AddCustomer";
import DiscountPopup from "@/components/commons/DiscountPopup";
import Order from "@/components/commons/Order";
import { setActiveOrderData, setActiveOrderItems } from "@/redux/auth/user.slice";
import Router, { useRouter } from "next/router";
import React, { useState, useEffect } from "react";
import InfiniteScroll from 'react-infinite-scroll-component';
import { useDispatch, useSelector } from "react-redux";

const Product = () => {
    const router = useRouter();
    let slug = router.query.category || "up-sell";
    const [productsListData, setProductsListData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pageSize, setPageSize] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [perPageSize, setPerPageSize] = useState(10);
    const [showNote, setShowNote] = useState({ show: false, productId: '' });
    const [selectedProduct, setSelectedProduct] = useState({});
    const [currentCustomer, setCurrentCustomer] = useState(0);
    const [updateCart, setUpdateCart] = useState(0);
    const [addedItemsData, setAddedItems] = useState({});
    const [confirmCustomer, setConfirmCustomer] = useState(false);
    const [loadOrder, setLoadOrder] = useState(true);
    const dispatch = useDispatch();
    let token = localStorage.getItem('auth_token');
    const activeOrderItems = useSelector(state => state.data.activeOrderItems);

    const loadData = (isOverite = false) => {
        let payload = {
            page: isOverite ? 1 : pageSize,
            per_page: perPageSize,
        };
        setLoading(true);
        ViewProductCategoryAction(slug, payload, (response, err) => {
            if (response) {
                if (isOverite) {
                    setProductsListData(response.products.data);
                } else {
                    setProductsListData([...productsListData, ...response.products.data]);
                }

                setTotalPages(response.products.total);
                setLoading(false);

            }
        });
    };
    useEffect(() => {
        if (pageSize > 1) {
            loadData();
        }

    }, [pageSize]);

    useEffect(() => {
        setPageSize(1);
        loadData(true);
    }, [slug]);

    const loadFunc = () => {
        if (productsListData.length <= totalPages && !loading) {
            setPageSize(pageSize + 1);
        }
    };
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
        let pages = Math.ceil(totalPages / 10);
        if (loading) {
            return false
        } else {
            if (pageSize < pages) {
                debounce(loadFunc(), 5000);
            } else if (pages === pageSize) {
                return false;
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
                localStorage.setItem('order_number', response.data.order.order_number);

            } else {
                console.log(err);
            }
        });
    }

    const handleAddNote = (noteText, productId) => {
        setLoading(true);
        addProductNote(productId, { note: noteText }, (response, error) => {
            setLoading(false);
            setShowNote({ show: false });
        });
    };
    const getProductNotes = (productId) => {
        setLoading(true);
        getProductNote(productId, (response, error) => {
            setShowNote({ ...showNote, note: response?.data?.note });
            setLoading(false);
        });
    }
    useEffect(() => {
        if (showNote.productId)
            getProductNotes(showNote.productId);

    }, [showNote.productId]);

    useEffect(() => {
        loadCartData();
    }, [token, currentCustomer, activeOrderItems, updateCart]);

    return (
        <div className=' d-flex flex-row flex-wrap '>
            <div className='pt-4 col-md-8 col-sm-6 col-12'>
                <div className='d-flex flex-row flex-wrap gap-3 mb-4'>
                    <div id="scrollableDiv" className="" style={{
                        height: "100vh",
                        overflow: 'auto',
                        display: 'flex'
                    }}>
                        <InfiniteScroll
                            // height={'95vh'}
                            // className="my-scroll"
                            loader={loading ? <div className="text-center"><div className="spinner-border text-info" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div></div> : null}
                            hasMore={(totalPages !== productsListData?.length && (totalPages > perPageSize)) ? true : false}
                            dataLength={productsListData?.length}
                            onScroll={() => getMoreProducts()}
                            scrollableTarget="scrollableDiv"
                            endMessage={
                                <div className="text-center">
                                    <h5 className="mx-auto">
                                        {loading &&
                                            <div className="text-center"><div className="spinner-border text-primary mx-auto" role="status">
                                                <span className="visually-hidden">Loading...</span>
                                            </div></div>
                                        }
                                    </h5>
                                </div>
                            }
                            style={{ msOverflowY: "hidden", overflow: 'unset', }}
                            next={loadFunc}>

                            <div className="d-flex flex-row flex-wrap  gap-3"   >
                                {/* insurance Product */}
                                {slug.match('up-sell') && <div className="card-width product-card p-2 d-flex flex-column gap-1">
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
                                            <div className="text-primary fs-15">RM 200</div>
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
                                                    {loading ? (
                                                        <div className="form-control note p-2 d-flex align-items-center justify-content-center" style={{ minHeight: '80px' }}>
                                                            <div className="spinner-border spinner-border-sm text-primary" role="status">
                                                                <span className="visually-hidden">Loading...</span>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <textarea
                                                            type="text"
                                                            value={showNote.note}
                                                            onChange={(e) => setShowNote({ ...showNote, note: e.target.value })}
                                                            name="title"
                                                            className="form-control note p-2"
                                                            id="title"
                                                        />
                                                    )}
                                                </div>
                                                <div className="text-end">
                                                    <button
                                                        disabled={loading}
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
                                {productsListData.length === 0 && !loading && <div className="w-100"> <div className="text-center mx-auto"><h3 className="mt-3">No data found</h3></div> </div>}
                                {(totalPages !== productsListData?.length && (totalPages > perPageSize)) &&
                                    <div className="text-center mx-auto"><h3 className="mt-3">Loading...</h3></div>}

                            </div>
                        </InfiniteScroll>
                    </div >
                </div>
            </div>
            {/* <DiscountPopup /> */}
            <AddCustomer currentCustomer={currentCustomer} confirmCustomer={confirmCustomer} setConfirmCustomer={(data) => setConfirmCustomer(data)} setCurrentCustomer={(data) => setCurrentCustomer(data)} cartItemsData={addedItemsData} />
            <div className='bg-theme p-3 col-md-4 col-sm-6 col-12'>
                {loadOrder ? <div className='w-100 text-center'>
                    <div className="spinner-border text-danger" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div></div> : <Order cartItemsData={addedItemsData} setUpdateCart={(data) => setUpdateCart(data)} updateCart={updateCart} />}
            </div>
        </div>
    )
}
export default Product;