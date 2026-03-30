import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import Router, { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { confirmAlert } from 'react-confirm-alert';
import { toast } from 'react-toastify';

// Components
import OrderSummary from '@/components/commons/OrderSummary';
import ScheltonCategoryCard from '@/components/loaders/ScheltonCategoryCard';
import ScheltonOrderLoading from '@/components/loaders/ScheltonOrderLoading';
import AttendanceQRModal from '@/components/modals/AttendanceQRModal';
import DiscountProductPopup from '@/components/commons/DiscountProductPopup';
import PosCashModal from '@/components/modals/PosCashModal';
import Product from './order-detail/index';
import SenderDetail from '../sender-details/index';
import ReceicersDetail from '../receiver-details/index';
import BulkOrderUpload from '@/components/commons/BulkOrderUpload';

// Actions & Utils
import {
    getCategories,
    ViewAddedCartAction,
    addToCartNewOrderAction,
    getProductDiscounts
} from '@/components/actions';
import {
    setActiveOrderData,
    setActiveOrderItems,
    setOrders
} from '@/redux/auth/user.slice';
import {
    removeOrderAction,
    saveOrderDiscountAction,
    saveOrderTypeAction
} from '@/components/actions/OrderActions';
import { getAttendanceStatus } from '@/components/actions/AttendanceActions';
import canAccess from '@/components/store/can';

// --- Constants (Moved out of render to prevent recreation) ---
const STYLES = {
    container: { overflow: 'hidden', position: 'relative', width: '100%' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', margin: '5px 25px' },
    summarySidebar: {
        position: 'fixed',
        top: '20px',
        right: '0',
        width: 'calc(33.333% - 20px)',
        height: 'calc(100vh - 40px)',
        overflowY: 'auto',
        maxHeight: 'calc(100vh - 40px)',
        zIndex: 1000
    }
};

const Menu = () => {
    const router = useRouter();
    const dispatch = useDispatch();
    const { slug, order_id } = router.query;

    // Redux Selectors
    const { activeOrderData } = useSelector(state => state.data);

    // --- State Management (Consolidated) ---
    const [status, setStatus] = useState({
        categoriesLoading: true,
        orderLoading: true,
        receiverLoading: false,
        isDeleting: false
    });

    const [data, setData] = useState({
        categories: [],
        orders: [],
        addedItems: {},
        upSellCategory: null,
        discounts: []
    });

    const [ui, setUi] = useState({
        currentCategory: null,
        isCategoryDisabled: false,
        showQRModal: false,
        showDiscountPopup: false
    });

    const [formStatus, setFormStatus] = useState({
        senderSaved: false,
        receiverSaved: false,
        pendingCategoryChange: null
    });

    // Refs
    const [ordersData, setOrdersData] = useState([]);
    const user = useSelector(state => state.data.user);
    const [showPosModal, setShowPosModal] = useState(false);
    let posState = localStorage.getItem('isPosAmountSet');
    const [cashDrawerData, setCashDrawerData] = useState({});
    const canEdit = canAccess('access', 'view orders');
    const [currentCategory, setCurrentCategory] = useState(null);
    const senderFormRef = useRef(null);
    const receiverFormRef = useRef(null);
    const pendingTimeoutRef = useRef(null);

    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : "";

    // --- Helpers ---

    const toggleStatus = useCallback((key, value) => {
        setStatus(prev => ({ ...prev, [key]: value }));
    }, []);

    const activeOrderId = useMemo(() => {
        if (order_id) return order_id;
        if (data.addedItems?.order?.id) return data.addedItems.order.id;
        if (data.orders?.length) return data.orders[0].id;
        return null;
    }, [order_id, data.addedItems, data.orders]);

    // --- Data Loading Actions ---

    const loadCartData = useCallback((callback) => {
        toggleStatus('orderLoading', true);
        return new Promise((resolve, reject) => {
            ViewAddedCartAction((response, err) => {
                if (response) {
                    const { data: cartData } = response;

                    setData(prev => ({
                        ...prev,
                        addedItems: cartData,
                        orders: cartData.orders
                    }));

                    dispatch(setActiveOrderItems(cartData.order.quantity));
                    dispatch(setActiveOrderData(cartData.order));
                    dispatch(setOrders(cartData.orders));

                    toggleStatus('orderLoading', false);
                    if (callback) callback(cartData);
                    resolve(cartData);
                } else {
                    console.error(err);
                    toggleStatus('orderLoading', false);
                    if (callback) callback(null);
                    reject(err);
                }
            });
        });
    }, [dispatch, toggleStatus]);

    // --- Effects ---

    // 1. Initial Load & Categories
    useEffect(() => {
        if (!token) return;

        loadCartData();

        getCategories({ perPage: 10000, page: 1 }, (response, err) => {
            if (response) {
                setData(prev => ({
                    ...prev,
                    categories: response.categories,
                    upSellCategory: response.categories.find(cat => cat.slug.includes("up-sell"))
                }));
                toggleStatus('categoriesLoading', false);
            } else {
                console.error(err);
            }
        });
    }, [token, loadCartData, toggleStatus]);

    useEffect(() => {
        if (!router.isReady) return;
        if (router.query?.refresh) {
            loadCartData().finally(() => {
                Router.replace('/logistics/menu', undefined, { shallow: true });
            });
        }
    }, [router.isReady, router.query, loadCartData]);

    // 2. Handle Router Params (Slug/Order ID)
    useEffect(() => {
        if (!router.isReady) return;
        if (slug) {
            setUi(prev => ({ ...prev, currentCategory: slug }));
        }
        if (slug?.match('cold_chain')) toggleStatus('categoriesLoading', false);
    }, [slug, toggleStatus, router.isReady]);

    useEffect(() => {
        if (order_id) {
            loadCartData((loadedData) => {
                if (loadedData?.shipping_address) {
                    setUi(prev => ({ ...prev, currentCategory: "new-order" }));
                } else if (loadedData?.cart?.length > 0) {
                    setUi(prev => ({ ...prev, currentCategory: "up-sell" })); // Fixed typo 'upesll'
                }
            });
        }
    }, [order_id, loadCartData]);

    // 3. Form Coordination (Sender + Receiver)
    useEffect(() => {
        if (formStatus.senderSaved && formStatus.receiverSaved) {
            loadCartData();

            if (pendingTimeoutRef.current) {
                clearTimeout(pendingTimeoutRef.current);
                pendingTimeoutRef.current = null;
            }

            const nextCategory = formStatus.pendingCategoryChange;

            setUi(prev => ({
                ...prev,
                currentCategory: nextCategory || null,
                isCategoryDisabled: !!nextCategory
            }));

            setFormStatus(prev => ({
                ...prev,
                senderSaved: false,
                receiverSaved: false,
                pendingCategoryChange: null
            }));
        }
    }, [formStatus.senderSaved, formStatus.receiverSaved, formStatus.pendingCategoryChange, loadCartData]);

    // 4. Attendance QR Check
    useEffect(() => {
        if (!user || !token) {
            setUi(prev => ({ ...prev, showQRModal: false }));
            return;
        }

        const checkAttendance = () => {
            try {
                const hasAccess = canAccess('access', 'access attendance');
                const branchEnabled = user?.branch?.attendance_enabled ?? true;
                const isAdmin = canAccess('access', 'switch attendance on off') && canAccess('access', 'view branch attendance');

                if (hasAccess && user?.branch_id && branchEnabled && !isAdmin) {
                    getAttendanceStatus((response) => {
                        if (!response?.data?.is_signed_in) {
                            setUi(prev => ({ ...prev, showQRModal: true }));
                        }
                    });
                }
            } catch (error) {
                console.error('Attendance check error:', error);
            }
        };

        // Small delay to ensure permissions are loaded in store/localstorage
        const timer = setTimeout(checkAttendance, 500);
        return () => clearTimeout(timer);
    }, [user, token]);

    // --- Action Handlers ---

    const handleCategoryChange = useCallback((val) => {
        setUi(prev => ({ ...prev, currentCategory: val }));
        if (val) {
            router.push({ pathname: router.pathname, query: { ...router.query, slug: val } }, undefined, { shallow: true });
        } else {
            const { slug: removed, ...restQuery } = router.query;
            router.push({ pathname: router.pathname, query: restQuery }, undefined, { shallow: true });
        }
    }, [router]);

    const handleOrderAdded = useCallback(() => {
        setUi(prev => ({ ...prev, isCategoryDisabled: false, currentCategory: null }));
        setFormStatus(prev => ({ ...prev, pendingCategoryChange: null }));

        loadCartData((loadedData) => {
            if (!loadedData) return;

            let nextSlug = 'rts';
            if (loadedData.shipping_address) {
                const newOrderCat = data.categories.find(item => item.is_upsell === 0);
                nextSlug = newOrderCat?.slug;
            } else if (loadedData.cart.length > 0) {
                const upSellCat = data.categories.find(item => item.is_upsell === 1);
                nextSlug = upSellCat?.slug;
            }

            handleCategoryChange(nextSlug);
            setUi(prev => ({
                ...prev,
                isCategoryDisabled: true
            }));
        });
    }, [loadCartData, data.categories, handleCategoryChange]);

    const handleCancelOrder = useCallback(() => {
        const id = activeOrderId;
        confirmAlert({
            title: 'Cancel Order',
            message: 'Are you sure you want to cancel this order?',
            buttons: [
                {
                    label: 'Yes',
                    onClick: () => {
                        if (!id || status.isDeleting) return;
                        toggleStatus('isDeleting', true);

                        removeOrderAction({ order_id: id }, (response, error) => {
                            toggleStatus('isDeleting', false);
                            if (response) {
                                toast.success('Order cancelled successfully');
                                setUi(prev => ({ ...prev, isCategoryDisabled: false, currentCategory: null }));
                                router.push({ pathname: router.pathname, query: {} });
                                loadCartData();
                            } else {
                                toast.error('Failed to cancel order');
                                console.error(error);
                            }
                        });
                    }
                },
                { label: 'No', onClick: () => { } }
            ]
        });
    }, [activeOrderId, status.isDeleting, toggleStatus, router, loadCartData]);

    const handleCheckout = () => {
        if (!data.orders) return;

        const invalidOrder = data.orders.find(o => !o.carts?.length || (!o.shipping_address || !o.receiving_address));

        if (!invalidOrder) {
            const defaultCat = data.categories[0]?.slug || 'new-order';
            Router.push(`/logistics/menu/${defaultCat}/products/checkout`);
        } else {
            if (!invalidOrder.carts?.length) {
                toast.error(`Cart item not found for Order ${invalidOrder.order_number}`);
            } else {
                toast.error(`Address not found for Order ${invalidOrder.order_number}`);
            }
        }
    };

    const handleNewOrderAction = (catSlug) => {
        return new Promise((resolve, reject) => {
            addToCartNewOrderAction({ category_slug: catSlug, quantity: 1 }, (response, err) => {
                if (response) {
                    handleCategoryChange(catSlug);
                    loadCartData();
                    resolve(response);
                } else {
                    handleCategoryChange(null);
                    reject(err);
                }
            });
        });
    };

    const saveOrderType = (cat, type) => {
        return new Promise((resolve, reject) => {
            loadCartData((loadedData) => {
                if (loadedData) {
                    saveOrderTypeAction(loadedData.order.id, { type }, (response, err) => {
                        if (response) {
                            handleCategoryChange(cat.slug);
                            loadCartData();
                            resolve(response);
                        } else reject(err);
                    });
                } else reject("No loaded data");
            });
        });
    };

    const checkForDiscounts = useCallback((cartData) => {
        if (cartData?.cart?.length > 0) {
            getProductDiscounts(cartData.cart[0].product_id, (response) => {
                if (response?.length > 0) {
                    setUi(prev => ({ ...prev, showDiscountPopup: true }));
                    setData(prev => ({ ...prev, discounts: response }));
                }
            });
        }
    }, []);

    const redirectToProduct = async (cat) => {
        if (ui.isCategoryDisabled) return;

        // Existing Order Flow
        if (order_id) {
            const activeOrder = data.orders.find(o => o.id == order_id);
            if (activeOrder) {
                let targetSlug = "up-sell";
                if (activeOrder.rts_amount) targetSlug = "rts";
                else if (activeOrder.shipping_address) targetSlug = "new-order";

                handleCategoryChange(targetSlug);
            }
            return;
        }

        // New Order Flow
        localStorage.setItem('current_cat', cat.slug);
        setUi(prev => ({ ...prev, isCategoryDisabled: true }));

        if (!cat.slug.match("new-order")) {
            try {
                await handleNewOrderAction(cat.slug);
            } catch (e) { console.error(e); }
            return;
        }

        // Partner Type 2 Special Logic
        if (user.branch?.partner_type == "2" && cat.title?.toUpperCase().match('NEW ORDER')) {
            confirmAlert({
                title: <p className='fs-4'>Select Order Type</p>,
                buttons: [
                    {
                        label: 'Normal',
                        onClick: async () => {
                            await handleNewOrderAction(cat.slug);
                            await saveOrderType(cat, "normal");
                            loadCartData(checkForDiscounts);
                        }
                    },
                    {
                        label: 'Homeless',
                        className: user.branch.is_homeless == "1" ? "d-block ms-3" : "d-none",
                        onClick: async () => {
                            await handleNewOrderAction(cat.slug);
                            await saveOrderType(cat, "homeless");
                            loadCartData(checkForDiscounts);
                        }
                    }
                ]
            });
            return;
        }

        // Standard New Order
        try {
            await handleNewOrderAction(cat.slug);
            setUi(prev => ({ ...prev, showDiscountPopup: true }));
            loadCartData(checkForDiscounts);
        } catch (e) { console.error(e); }
    };

    const handleFormSubmit = async () => {
        const senderValidation = senderFormRef.current?.validate
            ? await senderFormRef.current.validate()
            : { isValid: true, errors: {} };
        const receiverValidation = receiverFormRef.current?.validate
            ? await receiverFormRef.current.validate()
            : { isValid: true, errors: {} };

        if (!senderValidation.isValid || !receiverValidation.isValid) {
            const mergedErrors = {
                ...(senderValidation.errors || {}),
                ...(receiverValidation.errors || {}),
            };

            if (mergedErrors.product_item) {
                toast.error('Please add product item', { toastId: 'order-form-validation-error' });
                return false;
            }

            if (mergedErrors.item_description) {
                toast.error('Please add item description', { toastId: 'order-form-validation-error' });
                return false;
            }

            const fieldLabelMap = {
                mobile_number: 'Mobile Number',
                name: 'Name',
                email: 'Email',
                street_name: 'Address 1',
                postcode: 'Postcode',
                city: 'City',
                state: 'State',
                country: 'Country',
                product_item: 'Please add product item',
                item_description: 'Please add item description',
            };

            const fieldNames = Object.keys(mergedErrors).map((key) => {
                if (fieldLabelMap[key]) return fieldLabelMap[key];
                return key
                    .replace(/_/g, ' ')
                    .replace(/\b\w/g, (char) => char.toUpperCase());
            });

            toast.error(`Please fix: ${fieldNames.join(', ')}`, { toastId: 'order-form-validation-error' });
            return false;
        }

        if (senderFormRef.current) senderFormRef.current.submit();
        if (receiverFormRef.current) receiverFormRef.current.submit();
        return true;
    };

    const handleUpsellClick = async () => {
        if (!data.upSellCategory) return;

        setFormStatus(prev => ({ ...prev, pendingCategoryChange: data.upSellCategory.slug }));

        // Safety timeout
        pendingTimeoutRef.current = setTimeout(() => {
            setFormStatus(prev => ({ ...prev, pendingCategoryChange: null }));
        }, 30000);

        const isValid = await handleFormSubmit();
        if (!isValid) {
            if (pendingTimeoutRef.current) {
                clearTimeout(pendingTimeoutRef.current);
                pendingTimeoutRef.current = null;
            }
            setFormStatus(prev => ({ ...prev, pendingCategoryChange: null }));
        }
    };

    // --- Render ---

    const isNewOrderMode = ui.currentCategory && ui.currentCategory.includes('new-order');
    const isUpsellOrRts = ui.currentCategory && (ui.currentCategory.includes('up-sell') || ui.currentCategory.includes('rts'));

    return (
        <div style={STYLES.container} className='d-flex flex-row flex-wrap'>
            {(ui.showDiscountPopup && data.discounts?.length > 0) && (
                <DiscountProductPopup
                    setShowDiscountModal={(val) => setUi(prev => ({ ...prev, showDiscountPopup: val }))}
                    discountData={data.discounts}
                    addToCart={(id, s, dId) => saveOrderDiscountAction({ discount_id: dId, order_id: activeOrderData?.id })}
                    slug={slug}
                    productPrice={0}
                />
            )}

            <div className='pt-4 col-md-8 col-sm-6 col-12'>
                {/* Category Grid */}
                <div className='row g-3 mx-4'>
                    {status.categoriesLoading ? (
                        [1, 2, 3, 4].map(i => (
                            <div key={i} className="col-6 col-md-3">
                                <div className="p-3 rounded bg-light-subtle h-100"><ScheltonCategoryCard /></div>
                            </div>
                        ))
                    ) : (
                        <>
                            {data.categories.map((cat, index) => (
                                <div key={index} className="col-6 col-md-3">
                                    <div
                                        onClick={() => redirectToProduct(cat)}
                                        className={`bg-theme p-3 rounded align-content-end fs-22 category-box w-100 
                                            ${(cat.slug === slug || ui.currentCategory === cat.slug) ? "active" : ""} 
                                            ${ui.isCategoryDisabled && ui.currentCategory !== cat.slug ? "disabled" : ""}`}
                                    >
                                        {cat.title}
                                    </div>
                                </div>
                            ))}
                            <div className="col-6 col-md-3">
                                <div
                                    onClick={() => !ui.isCategoryDisabled && redirectToProduct({ slug: "rts" })}
                                    className={`bg-theme p-3 rounded align-content-end fs-22 category-box w-100
                                        ${ui.currentCategory === "rts" ? "active" : ""} 
                                        ${ui.isCategoryDisabled && ui.currentCategory !== "rts" ? "disabled" : ""}`}
                                >
                                    RTS
                                </div>
                            </div>

                            {/* Bulk upload controls under the tiles */}
                            {(process.env.NEXT_PUBLIC_SHOW_BULK_UPLOAD === 'true' && !ui.currentCategory) && (
                                <div className='col-12 col-md-9'>
                                    <BulkOrderUpload onUploadSuccess={() => { loadCartData(); }} />
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Main Content Area */}
                {!isNewOrderMode && ui.currentCategory && (
                    <Product
                        category={ui.currentCategory}
                        onOrderAdded={loadCartData}
                        details={data.addedItems}
                    />
                )}

                {isNewOrderMode && (
                    <>
                        <SenderDetail
                            ref={senderFormRef}
                            address={data.addedItems?.shipping_address}
                            onSuccess={() => setFormStatus(prev => ({ ...prev, senderSaved: true }))}
                        />

                        <div style={{ position: 'relative' }}>
                            {status.receiverLoading && (
                                <div className="absolute-loader"><div className="spinner-border text-primary"></div></div>
                            )}
                            <ReceicersDetail
                                ref={receiverFormRef}
                                address={data.addedItems?.receiving_address}
                                order={data.addedItems?.order}
                                orders={data.addedItems?.orders}
                                onSuccess={() => setFormStatus(prev => ({ ...prev, receiverSaved: true }))}
                            />
                        </div>

                        {/* Action Buttons for New Order */}
                        <div className='text-end w-100 px-4 pb-4'>
                            {data.upSellCategory && (
                                <button type="button" className='btn btn-pill px-4 me-2 btn-upsell' onClick={handleUpsellClick}>
                                    Upsell
                                </button>
                            )}
                            <button type="button" className='btn btn-pill px-4 me-2 btn-cancel' onClick={handleCancelOrder}>
                                Cancel
                            </button>
                            <button
                                type="button"
                                className='btn btn-pill px-4 btn-confirm'
                                onClick={async () => {
                                    const isValid = await handleFormSubmit();
                                    if (!isValid) return;
                                    setUi(prev => ({ ...prev, isCategoryDisabled: false }));
                                    router.push({ pathname: router.pathname, query: {} });
                                }}
                            >
                                Confirm
                            </button>
                        </div>
                    </>
                )}

                {isUpsellOrRts && (
                    <div className='text-end w-100 px-4 pb-4'>
                        <button type="button" className='btn btn-pill px-4 me-2 btn-cancel' onClick={handleCancelOrder}>
                            Cancel
                        </button>
                        <button
                            type="button"
                            className='btn btn-pill px-4 btn-confirm'
                            onClick={() => {
                                setUi(prev => ({ ...prev, currentCategory: null, isCategoryDisabled: false }));
                                router.push({ pathname: router.pathname, query: {} });
                            }}
                        >
                            Confirm
                        </button>
                    </div>
                )}
            </div>

            {/* {showPosModal && <PosCashModal show={showPosModal} onclose={() => { setShowPosModal(false); localStorage.setItem('isPosAmountSet', false); }} data={cashDrawerData} />} */}
            {showPosModal && <PosCashModal show={showPosModal} onclose={() => { setShowPosModal(false); localStorage.setItem('isPosAmountSet', false); }} data={cashDrawerData} />}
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
                {status.orderLoading ? (
                    <ScheltonOrderLoading />
                ) : (
                    <>
                        <OrderSummary
                            title={'Order'}
                            details={data.addedItems}
                            items={(data.orders || []).map((o, idx) => ({
                                id: o.id || idx,
                                name: o?.order_number ? `Order ${o.order_number}` : `Order ${idx + 1}`,
                                price: o.cod_total_amount || o.total_amount_with_tax,
                                ...o
                            }))}
                            discounts={[]}
                            summary={{
                                discount_amount: data.addedItems.discount_amount,
                                subTotal: data.addedItems.sub_total,
                                tax: data.addedItems.tax_amount,
                                gstTax: data.addedItems.sg_tax_amount,
                                surcharge: data.addedItems.surcharge_amount,
                                customDuties: data.addedItems.custom_duties,
                                total: data.addedItems.total_amount_with_tax,
                                round_off: data.addedItems.round_off,
                                roundOffLabel: data.addedItems.payment_method_amount > 0 ? 'COD Round Off' : 'Round Off'
                            }}
                            currency={'RM'}
                            setSelectedCategory={handleCategoryChange}
                            onSave={loadCartData}
                            onCheckout={handleCheckout}
                            onOrderAdded={handleOrderAdded}
                            onOrderDeleted={() => {
                                loadCartData();
                                handleCategoryChange(null);
                                setUi(prev => ({ ...prev, isCategoryDisabled: false }));
                            }}
                            selectedCategory={ui.currentCategory}
                        />
                    </>
                )}
            </div>

            {ui.showQRModal && <AttendanceQRModal show={ui.showQRModal} onClose={() => setUi(prev => ({ ...prev, showQRModal: false }))} />}
        </div>
    );
}

export default Menu;
