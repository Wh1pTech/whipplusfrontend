// import Order from '@/components/commons/Order';
import OrderSummary from '@/components/commons/OrderSummary';
import Router, { useRouter } from 'next/router';
import React, { useEffect, useState, useRef } from 'react'
// import AddCustomer from '@/components/commons/AddCustomer';
import { getCategories, ViewAddedCartAction, ViewPosCashAmountsAction, addToCartNewOrderAction, getProductDiscounts } from '@/components/actions';
import { setActiveOrderData, setActiveOrderItems, setOrders } from '@/redux/auth/user.slice';
import { useDispatch, useSelector } from 'react-redux';
import { confirmAlert } from 'react-confirm-alert';
import { removeOrderAction, saveOrderDiscountAction, saveOrderTypeAction } from '@/components/actions/OrderActions';
import ScheltonCategoryCard from '@/components/loaders/ScheltonCategoryCard';
import ScheltonOrderLoading from '@/components/loaders/ScheltonOrderLoading';
import PosCashModal from '@/components/modals/PosCashModal';
import AttendanceQRModal from '@/components/modals/AttendanceQRModal';
import canAccess from '@/components/store/can';
import can from '@/components/store/can';
import { getAttendanceStatus } from '@/components/actions/AttendanceActions';
import Product from './order-detail/index';
import SenderDetail from '../sender-details/index';
import ReceicersDetail from '../receiver-details/index';
import { toast } from 'react-toastify';
import DiscountProductPopup from '@/components/commons/DiscountProductPopup';

import { getAttendanceStatus } from '@/components/actions/AttendanceActions';

const Menu = () => {
    const router = useRouter();
    let slug = router.query.slug;
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [addedItemsData, setAddedItems] = useState({});
    const [senderAddress, setSenderAddress] = useState(null);
    const [receiverAddress, setReceiverAddress] = useState(null);
    // const [updateCart, setUpdateCart] = useState(0);
    const [loadOrder, setLoadOrder] = useState(true);
    // const [confirmCustomer, setConfirmCustomer] = useState(false);
    const dispatch = useDispatch();
    // const [currentCustomer, setCurrentCustomer] = useState(null);
    let token = localStorage.getItem('auth_token') || "";
    // const activeOrderItems = useSelector(state => state.data.activeOrderItems);
    const activeOrderData = useSelector(state => state.data.activeOrderData);

    const [ordersData, setOrdersData] = useState([]);
    const user = useSelector(state => state.data.user);
    const [showPosModal, setShowPosModal] = useState(false);
    const [showQRModal, setShowQRModal] = useState(false);
    let posState = localStorage.getItem('isPosAmountSet');
    const [cashDrawerData, setCashDrawerData] = useState({});
    const canEdit = canAccess('access', 'view orders');
    const [currentCategory, setCurrentCategory] = useState(null);
    const senderFormRef = useRef(null);
    const receiverFormRef = useRef(null);
    const [senderSaved, setSenderSaved] = useState(false);
    const [receiverSaved, setReceiverSaved] = useState(false);
    const [receiverLoading, setReceiverLoading] = useState(false);
    const [upSellCategories, setUpSellCategories] = useState(null);
    const [isCategoryDisabled, setIsCategoryDisabled] = useState(false);
    const [pendingCategoryChange, setPendingCategoryChange] = useState(null);
    const [pendingTimeout, setPendingTimeout] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showDiscountPopup, setShowDiscountPopup] = useState(false);
    const [discountData, setDiscountData] = useState([]);


    console.log('*******canEdit', canEdit);
    useEffect(() => {
        if (token) {
            getCategories({ perPage: 10000, page: 1 }, (response, err) => {
                if (response) {
                    setCategories(response?.categories);
                    setUpSellCategories(response?.categories.find(cat => cat.slug.includes("up-sell")));
                    setLoading(false);
                } else {
                    console.log(err);
                }
            });
            ViewPosCashAmountsAction((response, err) => {
                if (response) {
                    localStorage.setItem('pos_balance', JSON.stringify(response?.data));
                    const date = localStorage.getItem('pos_date');
                    if (!date || (date !== response.data.date + '-' + response.data.user_id)) {
                        setShowPosModal(true);
                        setCashDrawerData(response.data);
                    } else {
                        setShowPosModal(false);
                    }
                } else {
                    console.log("****err", err);
                }
            })
        }
    }, [token]);

    useEffect(() => {
        console.log('*******slug', slug);
        if (slug?.match('cold_chain')) {
            setLoading(false);
        }
    }, [slug]);

    const loadCartData = (callback) => {
        return new Promise((resolve, reject) => {
            console.log('call');
            setLoadOrder(true);
            ViewAddedCartAction((response, err) => {
                if (response) {
                    console.log('Load Order', response.data);
                    setAddedItems(response.data);
                    setSenderAddress(response.data.shipping_address);
                    setReceiverAddress(response.data.receiving_address);
                    setLoadOrder(false);
                    dispatch(setActiveOrderItems(response.data.order.quantity));
                    dispatch(setActiveOrderData(response.data.order));
                    dispatch(setOrders(response.data.orders));
                    setOrdersData(response.data.orders);

                    // Execute callback with the loaded data if provided (backward compatibility)
                    if (callback && typeof callback === 'function') {
                        callback(response.data);
                    }
                    
                    resolve(response.data); // ✅ resolve when done
                } else {
                    console.log(err);
                    setLoadOrder(false);

                    // Execute callback with null data if there's an error (backward compatibility)
                    if (callback && typeof callback === 'function') {
                        callback(null);
                    }
                    
                    reject(err); // ❌ reject if error
                }
            });
        });
    }

    const handleOrderDeleted = () => {
        loadCartData();
        setCurrentCategory(null); // Clear category slug after deleting order
        setIsCategoryDisabled(false); // Re-enable category selection
        setPendingCategoryChange(null); // Clear any pending category change        
    }

    const getActiveOrderId = () => {
        if (router.query.order_id) return router.query.order_id;
        if (addedItemsData?.order?.id) return addedItemsData.order.id;
        if (ordersData && ordersData.length) return ordersData[0].id;
        return null;
    }

    const handleCancelOrder = () => {
        const orderId = getActiveOrderId();
        confirmAlert({
            title: 'Cancel Order',
            message: 'Are you sure you want to cancel this order?',
            buttons: [
                {
                    label: 'Yes',
                    onClick: () => {
                        if (!orderId || isDeleting) return;
                        setIsDeleting(true);
                        removeOrderAction({ order_id: orderId }, (response, error) => {
                            setIsDeleting(false);
                            if (response) {
                                toast.success('Order cancelled successfully');
                                setIsCategoryDisabled(false);
                                handleOrderDeleted();
                                router.push({ pathname: router.pathname, query: {} });
                            } else {
                                toast.error('Failed to cancel order');
                                console.error('Cancel order error:', error);
                            }
                        });
                    }
                },
                {
                    label: 'No',
                    onClick: () => {}
                }
            ]
        });
    }

    const handleOrderAdded = () => {
        setCurrentCategory(null);
        setIsCategoryDisabled(false); // Re-enable category selection
        setPendingCategoryChange(null); // Clear any pending category change
        loadCartData((loadedData) => {
            if (loadedData) {
                console.log('addedItemsData', loadedData, categories);
                const upSell = categories.find(item => item.is_upsell === 1);
                const newOrder = categories.find(item => item.is_upsell === 0);
                if (loadedData.shipping_address) {
                    setCurrentCategory(newOrder?.slug);
                } else if (loadedData.cart.length > 0) {
                    setCurrentCategory(upSell?.slug)
                } else {
                    setCurrentCategory('rts');
                }
                // setCurrentCategory(null); // Clear category slug after deleting order
                setIsCategoryDisabled(true); // Re-enable category selection
                setPendingCategoryChange(null); // Clear any pending category change
            }
        });
    }

    useEffect(() => {
        if (senderSaved && receiverSaved) {
            loadCartData();

            // Clear any pending timeout
            if (pendingTimeout) {
                clearTimeout(pendingTimeout);
                setPendingTimeout(null);
            }

            // If there's a pending category change, apply it now
            if (pendingCategoryChange) {
                setCurrentCategory(pendingCategoryChange);
                setPendingCategoryChange(null);
            } else {
                setCurrentCategory(null); // Clear category slug when both forms submit successfully
                setIsCategoryDisabled(false); // Re-enable category selection
            }

            setSenderSaved(false);
            setReceiverSaved(false);
        }
    }, [senderSaved, receiverSaved, pendingCategoryChange, pendingTimeout]);

    // const handleDeleteOrder = (id) => {
    //     let payload = {
    //         order_id: id ? id : ''
    //     }

    //     removeOrderAction(payload, (response, err) => {
    //         if (response) {
    //             setCurrentCategory(null); // Clear category slug after deleting order
    //             loadCartData();
    //         }
    //     })
    // }
    useEffect(() => {
        if (token) {
            loadCartData();
        }
    }, [token]);


    const handleCheckout = () => {

        if (ordersData) {
            let isAllOrderSaved = true;
            let missingAddressOrderNumber = null;
            let missingCartItem = null;
            for (let order of ordersData) {
                console.log('order', order);
                if (order.carts && order.carts.length > 0) {
                    missingCartItem = null;
                } else {
                    isAllOrderSaved = false;
                    missingCartItem = order.order_number;
                    break;
                }
                if (order.shipping_address && order.receiving_address) {
                    isAllOrderSaved = true;
                    missingAddressOrderNumber = null;
                } else {
                    isAllOrderSaved = false;
                    missingAddressOrderNumber = order.order_number;
                    break;
                }
            }
            if (isAllOrderSaved) {
                Router.push(`/logistics/menu/${categories[0]?.slug || 'new-order'}/products/checkout`);
            } else {
                if (missingCartItem) {
                    toast.error(`Cart item not found for Order ${missingCartItem}. Please provide your cart item.`, {
                        toastId: 'cartItemNotFound',
                    });
                }
                if (missingAddressOrderNumber) {
                    toast.error(`Address not found for Order ${missingAddressOrderNumber}. Please provide your shipping and receiving address.`, {
                        toastId: 'addressNotFound',
                    });
                }
            }

        } else {
            console.log('ordersData is not found');
        }

    }
    const handleNewOrder = (cat) => {
        return new Promise((resolve, reject) => {
            let payload = {
                category_slug: cat.slug,
                quantity: 1
            };
    
            addToCartNewOrderAction(payload, (response, err) => {
                if (response) {
                    setCurrentCategory(cat.slug);
                    loadCartData();
                    resolve(response); // ✅ resolve when done
                } else {
                    setCurrentCategory(null);
                    console.log(err);
                    reject(err); // ❌ reject if error
                }
            });
        });
    };
    const addToCart = (id, slug, discountId) => {
        // setSlug(slug);
        // // Only proceed if quantity is greater than 0 and slug is provided
        // if (!slug || quantity <= 0) {
        //     console.warn('Cannot add to cart: invalid slug or quantity', { slug, quantity });
        //     return;
        // }
        
        // setLoading(true);
        let payload = {
            discount_id: discountId,
            order_id: activeOrderData?.id
        }

        saveOrderDiscountAction(payload, (response, err) => {
            if (response) {
                console.log('response', response);
            } else {
                console.log(err);
            }
        });
        
    };

    const handleSaveOrder = (cat, order, type) => {
        return new Promise((resolve, reject) => {
            let payload = {
                type: type
            };
            loadCartData((loadedData) => {
                if (loadedData) {
                    console.log('loadedData', loadedData);
                    saveOrderTypeAction(loadedData.order.id, payload, (response, err) => {
                        if (response) {
                            setCurrentCategory(cat.slug);
                            loadCartData();
                            // Router.push(`/logistics/menu/${cat.slug}`)
                            resolve(response); // ✅ resolve when done
                        } else {
                            setCurrentCategory(null);
                            console.log(err);
                            reject(err); // ❌ reject if error
                        }
                    });
                } else {
                    setCurrentCategory(null);
                    console.log(err);
                    reject(err); // ❌ reject if error
                }
            });
            
        });
    }
    
    const redirectToProduct = async (cat, order) => {
        return new Promise((resolve, reject) => {
            try {
                console.log('cat', cat);
                console.log('isCategoryDisabled', isCategoryDisabled);
                console.log('router.query.order_id', router.query.order_id);
                
                // Don't allow category selection if already disabled
                if (isCategoryDisabled) {
                    resolve({ skipped: true, reason: 'Category selection is disabled' });
                    return;
                }

                // Handle existing order_id case
                if (router.query.order_id) {
                    const activeOrder = ordersData.find(order => order.id == router.query.order_id);
                    if (activeOrder) {
                        if (activeOrder.rts_amount) {
                            cat = { slug: "rts" };
                        } else if (activeOrder.shipping_address) {
                            cat = { slug: "new-order" };
                        } else {
                            cat = { slug: "up-sell" };
                        }
                        setCurrentCategory(cat.slug);
                    }
                    console.log('activeOrder', activeOrder, ordersData);
                    resolve({ success: true, category: cat.slug, reason: 'Order ID found' });
                    return;
                }

                localStorage.setItem('current_cat', cat.slug);
                setIsCategoryDisabled(true); // Disable category selection when a category is selected

                // Handle non-new-order categories
                if (!cat.slug.match("new-order")) {
                    handleNewOrder(cat)
                        .then((response) => {
                            resolve({ success: true, response, category: cat.slug });
                        })
                        .catch((err) => {
                            console.error('Error in handleNewOrder:', err);
                            reject(err);
                        });
                    return;
                }

                // Handle partner type 2 with NEW ORDER category
                if (user.branch && user.branch.partner_type && user.branch.partner_type == "2" && cat.title && cat.title.toUpperCase().match('NEW ORDER')) {
                    confirmAlert({
                        title: <p className='fs-4'>Select Order Type</p>,
                        closeOnEscape: true,
                        closeOnClickOutside: true,
                        buttons: [
                            {
                                label: 'Normal',
                                className: 'bg-theme  p-3 rounded align-content-end fs-18 product-box mx-auto',
                                onClick: async () => {
                                    try {
                                        await handleNewOrder(cat);
                                        const result = await handleSaveOrder(cat, activeOrderData, "normal");
                                        loadCartData().then((data) => {
                                            console.log('result of loadCartData', data);
                                            if (data?.cart?.length > 0) {
                                                getProductDiscounts(data?.cart[0]?.product_id, (response, err) => {
                                                    if (response) {
                                                        console.log(response);
                                                        if (response.length > 0) {
                                                            setShowDiscountPopup(true);
                                                            setDiscountData(response);
                                                        } else {
                                                            return;
                                                        }
                                                    } else {
                                                        console.log(err);
                                                        return;
                                                    }
                                                })
                                            }
                                        }).catch((err) => {
                                            console.error('Error loading cart data:', err);
                                        });
                                      
                                        resolve({ success: true, result, orderType: "normal", category: cat.slug });
                                    } catch (err) {
                                        console.error('Error saving normal order:', err);
                                        reject(err);
                                    }
                                }
                            },
                            {
                                label: 'Homeless',
                                className: `bg-theme  p-3 rounded align-content-end fs-18 product-box ${user.branch.is_homeless == "1" ? "d-block  ms-3" : "d-none"}`,
                                onClick: async () => {
                                    try {
                                        await handleNewOrder(cat);
                                        const result = await handleSaveOrder(cat, activeOrderData, "homeless");
                                        loadCartData().then((data) => {
                                            console.log('result of loadCartData', data);
                                            if (data?.cart?.length > 0) {
                                            getProductDiscounts(data?.cart[0]?.product_id, (response, err) => {
                                                if (response) {
                                                    console.log(response);
                                                    if (response.length > 0) {
                                                        setShowDiscountPopup(true);
                                                        setDiscountData(response);
                                                    } else {
                                                        return;
                                                    }
                                                } else {
                                                    console.log(err);
                                                    return;
                                                    }
                                                })
                                            }
                                        }).catch((err) => {
                                            console.error('Error loading cart data:', err);
                                        });
                                        resolve({ success: true, result, orderType: "homeless", category: cat.slug });
                                    } catch (err) {
                                        console.error('Error saving homeless order:', err);
                                        reject(err);
                                    }
                                }
                            }
                        ]
                    });
                    // Return early as confirmAlert handles the promise resolution
                    return;
                }

                // Handle new-order category
                if (cat.slug.match("new-order")) {
                    handleNewOrder(cat)
                        .then((response) => {
                            console.log('response', response);
                            setShowDiscountPopup(true);
                            loadCartData().then((data) => {
                                console.log('result of loadCartData', data);
                                if (data?.cart?.length > 0) {
                                    getProductDiscounts(data?.cart[0]?.product_id, (response, err) => {
                                    if (response) {
                                        console.log(response);
                                        if (response.length > 0) {
                                            setShowDiscountPopup(true);
                                            setDiscountData(response);
                                        } else {
                                            return;
                                        }
                                    } else {
                                        console.log(err);
                                        return;
                                    }
                                })
                                }
                            }).catch((err) => {
                                console.error('Error loading cart data:', err);
                            });
                            resolve({ success: true, response, category: cat.slug });
                        })
                        .catch((err) => {
                            console.error('Error in handleNewOrder:', err);
                            reject(err);
                        });
                    return;
                }

                // Default case - just set category
                setCurrentCategory(cat.slug);
                resolve({ success: true, category: cat.slug });
                // Router.replace(`/logistics/menu/${cat.slug}`);
            } catch (error) {
                console.error('Error in redirectToProduct:', error);
                reject(error);
            }
        });
    }


    useEffect(() => {
        if (router.query.order_id) {
            loadCartData();
            // const order = ordersData.find(order => order.id === router.query.order_id);
            console.log('order', addedItemsData, categories);
            if (addedItemsData?.shipping_address) {
                setCurrentCategory("new-order");
                return;
            }

            if (addedItemsData?.cart?.length > 0) {
                setCurrentCategory("upesll");
                return;
            }

            // setCurrentCategory(router.query.order_id);
        }
    }, [router.query.order_id]);

    useEffect(() => {
        if (posState === "true") {
            setShowPosModal(true);
        } else {
            setShowPosModal(false);
        }
    }, [posState]);

    // Check if user should see QR code modal when Clock in modal is shown
    useEffect(() => {
        if (showPosModal && user && token) {
            // Wait a bit for permissions to be set in localStorage
            const checkQRCodeEligibility = setTimeout(() => {
                try {
                    const hasAccessAttendance = canAccess('access', 'access attendance');
                    const hasViewBranchAttendance = canAccess('access', 'view branch attendance');
                    const hasSwitchAttendance = canAccess('access', 'switch attendance on off');
                    const branchAttendanceEnabled = user?.branch?.attendance_enabled ?? true;
                    const isAdminUser = hasSwitchAttendance && hasViewBranchAttendance;
                    
                    if (hasAccessAttendance && user?.branch_id && branchAttendanceEnabled && !isAdminUser) {
                        // Check if user is already signed in - if yes, don't show the modal
                        getAttendanceStatus((response, err) => {
                            if (response && response.success) {
                                const attendanceData = response.data;
                                const isSignedIn = attendanceData?.is_signed_in || false;
                                
                                // Only show QR modal if user is NOT already signed in
                                if (!isSignedIn) {
                                    setShowQRModal(true);
                                }
                            } else {
                                // If status check fails, still show the modal (let the modal handle it)
                                setShowQRModal(true);
                            }
                        });
                    }
                } catch (error) {
                    console.error('Error checking QR code eligibility:', error);
                }
            }, 200);
            
            return () => clearTimeout(checkQRCodeEligibility);
        } else {
            setShowQRModal(false);
        }
    }, [showPosModal, user, token]);

    // Cleanup timeout on component unmount
    useEffect(() => {
        return () => {
            if (pendingTimeout) {
                clearTimeout(pendingTimeout);
            }
        };
    }, [pendingTimeout]);

    return (
        <div style={{
            // height: 'calc(100vh - 100px)', 
            overflow: 'hidden',
            position: 'relative',
            width: '100%'
        }} className=' d-flex flex-row flex-wrap '>
        {(showDiscountPopup && discountData?.length > 0) && <DiscountProductPopup setShowDiscountModal={setShowDiscountPopup} discountData={discountData} addToCart={addToCart} slug={slug} productPrice={0} />}
            {/* Hello */}
            <div className='pt-4 col-md-8 col-sm-6 col-12'>
                <div className='d-flex flex-row flex-wrap gap-3' style={{
                    display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px',
                    margin: '5px 25px 5px 25px'
                }}>
                    {loading ? <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', width: '100%' }}>

                        {[1, 2, 3, 4, 5, 6].map((item, index) => (<div key={index} className=" p-3 rounded align-content-end fs-22 category-box d-flex flex-column gap-1 bg-light-subtle">
                            <ScheltonCategoryCard />
                        </div>))}
                    </div> :
                        <>{categories?.map((cat, index) => {
                            return (
                                <div key={index}
                                    onClick={() => redirectToProduct(cat, addedItemsData?.order)}
                                    className={` bg-theme  p-3 rounded align-content-end fs-22 category-box ${(cat.slug === slug || currentCategory === cat.slug) && "active"} ${isCategoryDisabled && currentCategory !== cat.slug ? "disabled" : ""}`}
                                    style={{
                                        cursor: isCategoryDisabled && currentCategory !== cat.slug ? 'not-allowed' : 'pointer',
                                        opacity: isCategoryDisabled && currentCategory !== cat.slug ? 0.5 : 1,
                                        pointerEvents: isCategoryDisabled && currentCategory !== cat.slug ? 'none' : 'auto'
                                    }} >
                                    {cat.title}
                                </div>
                            )
                        })
                        }
                            <div className='d-flex flex-row flex-wrap gap-3'>
                                <div
                                    // onClick={() => Router.push('/logistics/menu/rts')}
                                    onClick={() => {
                                        if (!isCategoryDisabled) {
                                            redirectToProduct({ slug: "rts" }, addedItemsData?.order);
                                        }
                                    }}
                                    className={` bg-theme  p-3 rounded align-content-end fs-22 category-box ${currentCategory === "rts" && "active"} ${isCategoryDisabled && currentCategory !== "rts" ? "disabled" : ""}`}
                                    style={{
                                        cursor: isCategoryDisabled && currentCategory !== "rts" ? 'not-allowed' : 'pointer',
                                        opacity: isCategoryDisabled && currentCategory !== "rts" ? 0.5 : 1,
                                        pointerEvents: isCategoryDisabled && currentCategory !== "rts" ? 'none' : 'auto'
                                    }}>
                                    RTS
                                </div>
                            </div>
                            {/* {user?.branch.is_cold_chain == 1 && <div className='d-flex flex-row flex-wrap gap-3'>
                                <div
                                    // onClick={() => Router.push('/logistics/menu/cold_chain')}
                                    onClick={() => setCurrentCategory("cold_chain")}
                                    className={` bg-theme  p-3 rounded align-content-end fs-22 category-box ${currentCategory === "cold_chain" && "active"} `}>
                                    Cold Chain
                                </div>
                            </div>} */}
                            {/* <div className='w-100'>
                                {ordersData.length > 1 && <div className='d-flex flex-row flex-wrap gap-3'>
                                    <div
                                        onClick={() => Router.push(`/logistics/menu/${categories[0]?.slug || "new-order"}/products/checkout`)}
                                        className=' bg-theme  p-3 rounded align-content-end fs-22 category-box' >
                                        Checkout <br /> Previous Orders
                                    </div>
                                    <div
                                        onClick={() => handleDeleteOrder()}
                                        className=' bg-theme  p-3 rounded align-content-end fs-22 category-box' >
                                        Clear Orders
                                    </div>
                                </div>
                                }
                            </div> */}
                        </>}
                </div>
                {currentCategory && !currentCategory.includes('new-order') && <Product category={currentCategory} onOrderAdded={loadCartData} details={addedItemsData} />}
                {currentCategory && currentCategory.includes('new-order') && <SenderDetail ref={senderFormRef} address={senderAddress} onSuccess={() => setSenderSaved(true)} />}
                {ordersData && ordersData.length ? <>


                </> : <></>}

                {/* Master Toggle for All Orders */}
                {/* {currentCategory && currentCategory.includes('new-order') && ordersData && ordersData.length > 0 && (
                <div 
                    className="d-flex align-items-center justify-content-between p-3" 
                    style={{ 
                        backgroundColor: 'rgba(248, 248, 248, 1)', 
                        borderRadius: '8px', 
                        margin: '5px 25px 5px 25px',
                        cursor: 'pointer',
                        transition: 'background-color 0.2s ease, transform 0.1s ease',
                        userSelect: 'none'
                    }}
                    onClick={toggleAllOrders}
                    onMouseEnter={(e) => {
                        e.target.style.backgroundColor = 'rgba(240, 240, 240, 1)';
                        e.target.style.transform = 'translateY(-1px)';
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.backgroundColor = 'rgba(248, 248, 248, 1)';
                        e.target.style.transform = 'translateY(0)';
                    }}
                >
                    <div className="d-flex align-items-center gap-2">
                        <div
                            style={{
                                color: '#666',
                                fontSize: '18px',
                                width: '28px',
                                height: '28px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'transform 0.2s ease'
                            }}
                        >
                            <i 
                                className={`bi ${allOrdersExpanded ? 'bi-chevron-up' : 'bi-chevron-down'}`}
                                style={{
                                    transition: 'transform 0.2s ease'
                                }}
                            />
                        </div>
                        <div className="fw-semibold fs-16">All Orders ({ordersData.length})</div>
                    </div>
                    <div className="text-muted small">
                        {allOrdersExpanded ? 'Click to hide all orders' : 'Click to show all orders'}
                    </div>
                </div>
            )} */}

                {/* <div 
                style={{
                    maxHeight: allOrdersExpanded ? '2000px' : '0',
                    overflow: 'hidden',
                    opacity: allOrdersExpanded ? '1' : '0',
                    transition: 'max-height 0.4s ease, opacity 0.3s ease',
                    transform: allOrdersExpanded ? 'translateY(0)' : 'translateY(-10px)',
                    transitionProperty: 'max-height, opacity, transform'
                }}
            >
                {ordersData.map((order, index)=>
                {
                    if (currentCategory && currentCategory.includes('new-order')) {
                       return <OrderDetailsCard 
                            key={order.id || index} 
                            details={addedItemsData} 
                            onOrderAdded={loadCartData} 
                            onEditLoading={(v)=> setReceiverLoading(v)} 
                            orderDetail={order} 
                            index={index}
                            isExpanded={true}
                            isControlled={false}
                        />
                    }
                    return null;
                })}
            </div> */}


                {currentCategory && currentCategory.includes('new-order') && (
                    <div style={{ position: 'relative' }}>
                        {receiverLoading && (
                            <div style={{
                                position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.6)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2
                            }}>
                                <div className="spinner-border text-primary" role="status" aria-label="Loading receiver details"></div>
                            </div>
                        )}
                        <ReceicersDetail ref={receiverFormRef} address={receiverAddress} order={addedItemsData?.order} orders={addedItemsData?.orders} onSuccess={() => setReceiverSaved(true)} />
                    </div>
                )}
                {/* Example parent submit button to trigger child form */}
                {currentCategory && currentCategory.includes('new-order') && <div className='text-end w-100 px-4 pb-4'>
                    {upSellCategories && <button
                        type="button"
                        className='btn btn-pill px-4 me-2'
                        style={{
                            backgroundColor: 'var(--default-color)',
                            color: 'var(--font-color-white)',
                            border: '1px solid var(--default-color)',
                            transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.backgroundColor = 'var(--default-color-100)';
                            e.target.style.borderColor = 'var(--default-color-100)';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.backgroundColor = 'var(--default-color)';
                            e.target.style.borderColor = 'var(--default-color)';
                        }}
                        onClick={() => {
                            // Set pending category change to be applied after successful API responses
                            setPendingCategoryChange(`${upSellCategories.slug}`);

                            // Set a timeout to clear pending category change if forms take too long (30 seconds)
                            const timeout = setTimeout(() => {
                                setPendingCategoryChange(null);
                                setPendingTimeout(null);
                            }, 30000);
                            setPendingTimeout(timeout);

                            if (senderFormRef.current) {
                                senderFormRef.current.submit();
                            }
                            if (receiverFormRef.current) {
                                receiverFormRef.current.submit();
                            }
                        }}
                    >
                        Upsell
                    </button>}
                    <button
                        type="button"
                        className='btn btn-pill px-4 me-2'
                        style={{
                            backgroundColor: 'var(--color-light-red-50)',
                            color: 'var(--font-color-black)',
                            border: '1px solid var(--default-color)',
                            transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.backgroundColor = '#ffc7d2';
                            e.target.style.borderColor = 'var(--default-color-100)';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.backgroundColor = 'var(--color-light-red-50)';
                            e.target.style.borderColor = 'var(--default-color)';
                        }}
                        onClick={handleCancelOrder}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        className='btn btn-pill px-4'
                        style={{
                            backgroundColor: '#FFF0F0',
                            color: 'var(--font-color-black)',
                            border: '1px solid var(--default-color)',
                            transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.backgroundColor = '#ffe8e8';
                            e.target.style.borderColor = 'var(--default-color-100)';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.backgroundColor = '#FFF0F0';
                            e.target.style.borderColor = 'var(--default-color)';
                        }}
                        onClick={async () => {
                            // Submit sender form first
                            if (senderFormRef.current) {
                                senderFormRef.current.submit();
                                // Wait a bit to ensure sender form submission completes
                                await new Promise(resolve => setTimeout(resolve, 100));
                            }
                            
                            // Then submit receiver form
                            if (receiverFormRef.current) {
                                receiverFormRef.current.submit();
                            }
                            
                            setIsCategoryDisabled(false); // Re-enable category selection after confirmation
                            router.push({
                                pathname: router.pathname,
                                query: {}
                            });
                        }}
                    >
                        Confirm
                    </button>
                </div>}
                {console.log('currentCategory', currentCategory)}
                {currentCategory && (currentCategory.includes('up-sell') || currentCategory.includes('rts')) && <div className='text-end w-100 px-4 pb-4'>
                    <button
                        type="button"
                        className='btn btn-pill px-4 me-2'
                        style={{
                            backgroundColor: 'var(--color-light-red-50)',
                            color: 'var(--font-color-black)',
                            border: '1px solid var(--default-color)',
                            transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.backgroundColor = '#ffc7d2';
                            e.target.style.borderColor = 'var(--default-color-100)';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.backgroundColor = 'var(--color-light-red-50)';
                            e.target.style.borderColor = 'var(--default-color)';
                        }}
                        onClick={handleCancelOrder}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        className='btn btn-pill px-4'
                        style={{
                            backgroundColor: '#FFF0F0',
                            color: 'var(--font-color-black)',
                            border: '1px solid var(--default-color)',
                            transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.backgroundColor = '#ffe8e8';
                            e.target.style.borderColor = 'var(--default-color-100)';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.backgroundColor = '#FFF0F0';
                            e.target.style.borderColor = 'var(--default-color)';
                        }}
                        onClick={() => {
                            setCurrentCategory(null);
                            setIsCategoryDisabled(false); // Re-enable category selection after confirmation
                            router.push({
                                pathname: router.pathname,
                                query: {}
                            });
                        }}
                    >
                        Confirm
                    </button>
                </div>}
            </div>

            {/* {showPosModal && <PosCashModal show={showPosModal} onclose={() => { setShowPosModal(false); localStorage.setItem('isPosAmountSet', false); }} data={cashDrawerData} />} */}
            {showPosModal && <PosCashModal show={showPosModal} onclose={() => { setShowPosModal(false);localStorage.setItem('isPosAmountSet', false); }} data={cashDrawerData} />}
            {showQRModal && <AttendanceQRModal show={showQRModal} onClose={() => setShowQRModal(false)} />}
            {/* <AddCustomer currentCustomer={currentCustomer} setCurrentCustomer={(data) => setCurrentCustomer(data)} confirmCustomer={confirmCustomer} setConfirmCustomer={(data) => setConfirmCustomer(data)} cartItemsData={addedItemsData} /> */}
            <div
                className='bg-theme p-3 col-md-4 col-sm-6 col-12'
                style={{
                    position: 'fixed',
                    top: '20px',
                    right: '0',
                    width: 'calc(33.333% - 20px)',
                    height: 'calc(100vh - 40px)',
                    overflowY: 'auto',
                    maxHeight: 'calc(100vh - 40px)',
                    zIndex: 1000
                }}
            >
                {loadOrder ? (
                    <ScheltonOrderLoading />
                ) : (

                    <OrderSummary
                        title={'Order'}
                        trackingNumber={''}
                        details={addedItemsData}
                        items={(ordersData || []).map((o, idx) => ({ id: o.id || idx, name: o?.order_number ? `Order ${o.order_number}` : `Order ${idx + 1}`, price: o.cod_total_amount || o.total_amount_with_tax, ...o }))}
                        discounts={[]}
                        summary={{ discount_amount: addedItemsData.discount_amount, taxLabel: 'SST', gstTaxLabel: 'GST', subTotal: addedItemsData.sub_total, tax: addedItemsData.tax_amount, gstTax: addedItemsData.sg_tax_amount, total: addedItemsData.total_amount_with_tax, round_off: addedItemsData.round_off, roundOffLabel: 'Round Off' }}
                        currency={'RM'}
                        setSelectedCategory={setCurrentCategory}
                        onSave={() => { loadCartData }}
                        onCheckout={handleCheckout}
                        onOrderAdded={handleOrderAdded}
                        onOrderDeleted={handleOrderDeleted}
                        selectedCategory={currentCategory}
                    />

                )}
            </div>

        </div >
    )
}



export default Menu