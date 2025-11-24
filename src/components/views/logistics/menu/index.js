import Order from '@/components/commons/Order';
import Router, { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react'
import AddCustomer from '@/components/commons/AddCustomer';
import { getCategories, ViewAddedCartAction, ViewPosCashAmountsAction } from '@/components/actions';
import { setActiveOrderData, setActiveOrderItems, setOrders } from '@/redux/auth/user.slice';
import { useDispatch, useSelector } from 'react-redux';
import { confirmAlert } from 'react-confirm-alert';
import { removeOrderAction, saveOrderTypeAction } from '@/components/actions/OrderActions';
import ScheltonCategoryCard from '@/components/loaders/ScheltonCategoryCard';
import ScheltonOrderLoading from '@/components/loaders/ScheltonOrderLoading';
import PosCashModal from '@/components/modals/PosCashModal';
import AttendanceQRModal from '@/components/modals/AttendanceQRModal';
import canAccess from '@/components/store/can';
import can from '@/components/store/can';
import { getAttendanceStatus } from '@/components/actions/AttendanceActions';

const Menu = () => {
    const router = useRouter();
    let slug = router.query.slug;
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [addedItemsData, setAddedItems] = useState({})
    const [updateCart, setUpdateCart] = useState(0);
    const [loadOrder, setLoadOrder] = useState(true);
    const [confirmCustomer, setConfirmCustomer] = useState(false);
    const dispatch = useDispatch();
    const [currentCustomer, setCurrentCustomer] = useState(null);
    let token = localStorage.getItem('auth_token') || "";
    const activeOrderItems = useSelector(state => state.data.activeOrderItems);
    const [ordersData, setOrdersData] = useState([]);
    const user = useSelector(state => state.data.user);
    const [showPosModal, setShowPosModal] = useState(false);
    const [showQRModal, setShowQRModal] = useState(false);
    let posState = localStorage.getItem('isPosAmountSet');
    const [cashDrawerData, setCashDrawerData] = useState({});
    const canEdit = canAccess('access', 'view orders');

    console.log('*******canEdit', canEdit);
    useEffect(() => {
        if (token) {
            getCategories({ perPage: 10000, page: 1 }, (response, err) => {
                if (response) {
                    setCategories(response?.categories);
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
        if (slug?.match('cold_chain')) {
            setLoading(false);
        }
    }, [slug]);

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
            } else {
                console.log(err);
            }
        });
    }
    const handleDeleteOrder = (id) => {
        let payload = {
            order_id: id ? id : ''
        }

        removeOrderAction(payload, (response, err) => {
            if (response) {
                loadCartData();
            }
        })
    }
    useEffect(() => {
        if (token) {
            loadCartData();
        }
    }, [currentCustomer, updateCart, token]);

    const handleSaveOrder = (cat, order, type) => {
        let payload = {
            type: type
        };
        saveOrderTypeAction(order.id, payload, (response, err) => {
            if (response) {
                Router.push(`/logistics/menu/${cat.slug}`)
            } else {
                console.log(err);
            }
        })
    }
    const redirectToProduct = (cat, order) => {
        localStorage.setItem('current_cat', cat.slug)
        if (user.branch && user.branch.partner_type && user.branch.partner_type == "2" && cat.title.toUpperCase().match('NEW ORDER')) {
            confirmAlert({
                title: <p className='fs-4'>Select Order Type</p>,
                closeOnEscape: true,
                closeOnClickOutside: true,
                buttons: [
                    {
                        label: 'Normal',
                        className: 'bg-theme  p-3 rounded align-content-end fs-18 product-box mx-auto',
                        onClick: () => {
                            handleSaveOrder(cat, order, "normal");
                        }
                    },
                    {
                        label: 'Homeless',
                        className: `bg-theme  p-3 rounded align-content-end fs-18 product-box ${user.branch.is_homeless == "1" ? "d-block  ms-3" : "d-none"}`,
                        onClick: () => {
                            handleSaveOrder(cat, order, "homeless");
                        }
                    }
                ]
            });
        }
        else {
            Router.replace(`/logistics/menu/${cat.slug}`);
        }
    }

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
                    const hasAccessAttendance = can('access', 'access attendance');
                    const hasViewBranchAttendance = can('access', 'view branch attendance');
                    const hasSwitchAttendance = can('access', 'switch attendance on off');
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

    return (
        <div  style={{ 
            height: 'calc(100vh - 100px)', 
            overflow: 'hidden', 
            position: 'relative',
            width: '100%'
        }} className=' d-flex flex-row flex-wrap '>
            <div className='pt-4 col-md-8 col-sm-6 col-12'>
                <div className='d-flex flex-row flex-wrap gap-3 mb-4'>
                    {loading ? <div className="d-flex flex-row flex-wrap gap-3">

                        {[1, 2, 3, 4, 5, 6].map((item, index) => (<div key={index} className=" p-3 rounded align-content-end fs-22 category-box d-flex flex-column gap-1 bg-light-subtle">
                            <ScheltonCategoryCard />
                        </div>))}
                    </div> :
                        <>{categories?.map((cat, index) => {
                            return (
                                <div key={index}
                                    onClick={() => redirectToProduct(cat, addedItemsData?.order)}
                                    className={` bg-theme  p-3 rounded align-content-end fs-22 category-box ${cat.slug === slug && "active"}`} >
                                    {cat.title}
                                </div>
                            )
                        })
                        }
                            <div className='d-flex flex-row flex-wrap gap-3'>
                                <div
                                    onClick={() => Router.push('/logistics/menu/rts')}
                                    className=' bg-theme  p-3 rounded align-content-end fs-22 category-box' >
                                    RTS
                                </div>
                            </div>
                            {user?.branch.is_cold_chain == 1 && <div className='d-flex flex-row flex-wrap gap-3'>
                                <div
                                    onClick={() => Router.push('/logistics/menu/cold_chain')}
                                    className=' bg-theme  p-3 rounded align-content-end fs-22 category-box' >
                                    Cold Chain
                                </div>
                            </div>}
                            <div className='w-100'>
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
                            </div>
                        </>}
                </div>
            </div>
            {showPosModal && <PosCashModal show={showPosModal} onclose={() => { setShowPosModal(false);localStorage.setItem('isPosAmountSet', false); }} data={cashDrawerData} />}
            {showQRModal && <AttendanceQRModal show={showQRModal} onClose={() => setShowQRModal(false)} />}
            {/* <AddCustomer currentCustomer={currentCustomer} setCurrentCustomer={(data) => setCurrentCustomer(data)} confirmCustomer={confirmCustomer} setConfirmCustomer={(data) => setConfirmCustomer(data)} cartItemsData={addedItemsData} /> */}
            <div className='bg-theme p-3 col-md-4 col-sm-6 col-12'>
                {loadOrder ? <ScheltonOrderLoading /> : <Order cartItemsData={addedItemsData} setUpdateCart={(data) => setUpdateCart(data)} updateCart={updateCart} ordersData={ordersData} />}
            </div>

        </div >
    )
}

export default Menu