import Order from '@/components/commons/Order';
import Router, { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react'
import DiscountPopup from '@/components/commons/DiscountPopup';
import AddCustomer from '@/components/commons/AddCustomer';
import { getCategories, ViewAddedCartAction } from '@/components/actions';
import { setActiveOrderData, setActiveOrderItems } from '@/redux/auth/user.slice';
import { useDispatch, useSelector } from 'react-redux';
import { confirmAlert } from 'react-confirm-alert';
import { saveOrderTypeAction } from '@/components/actions/OrderActions';


const Menu = () => {
    const router = useRouter();
    let slug = router.query.slug;
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [addedItemsData, setAddedItems] = useState({})
    const [updateCart, setUpdateCart] = useState(0);;
    const [loadOrder, setLoadOrder] = useState(true);
    const [confirmCustomer, setConfirmCustomer] = useState(false);
    const dispatch = useDispatch();
    const [currentCustomer, setCurrentCustomer] = useState(null);
    let token = localStorage.getItem('auth_token');
    const activeOrderItems = useSelector(state => state.data.activeOrderItems);
    const user = useSelector(state => state.data.user);

    useEffect(() => {
        getCategories({ perPage: 10000, page: 1 }, (response, err) => {
            if (response) {
                setCategories(response?.categories);
                setLoading(false);
            } else {
                console.log(err);
            }
        });
    }, []);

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
        loadCartData();
    }, [token, currentCustomer, activeOrderItems, updateCart]);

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
        if (user.branch && user.branch.partner_type && user.branch.partner_type == "2" && cat.title.toUpperCase().match('NEW ORDER')) {
            confirmAlert({
                title: <p className='fs-4'>Select Order Type</p>,
                closeOnEscape: true,
                closeOnClickOutside: true,
                buttons: [
                    {
                        label: 'Normal',
                        className: 'bg-theme  p-3 rounded align-content-end fs-18 product-box',
                        onClick: () => {
                            handleSaveOrder(cat, order, "normal");
                        }
                    },
                    {
                        label: 'Homeless',
                        className: 'bg-theme  p-3 rounded align-content-end fs-18 product-box',
                        onClick: () => {
                            handleSaveOrder(cat, order, "homeless");
                        }
                    }
                ]
            });
        }
        else {
            Router.replace(`/logistics/menu/${cat.slug}`);
            localStorage.setItem('current_cat', cat.slug)
        }
    }

    return (
        <div className=' d-flex flex-row flex-wrap '>
            <div className='pt-4 col-md-8 col-sm-6 col-12'>
                <div className='d-flex flex-row flex-wrap gap-3 mb-4'>
                    {loading ? <div className='w-100 text-center'>
                        <div className="spinner-border text-danger" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div></div> :
                        <>{categories?.map((cat, index) => {
                            return (
                                <div key={index}
                                    onClick={() => redirectToProduct(cat, addedItemsData?.order)}
                                    className={` bg-theme  p-3 rounded align-content-end fs-22 category-box ${cat.slug === slug && "active"}`} >
                                    {cat.title}
                                </div>
                            )
                        })
                        }</>}
                </div>
            </div>
            <DiscountPopup />
            <AddCustomer currentCustomer={currentCustomer} setCurrentCustomer={(data) => setCurrentCustomer(data)} confirmCustomer={confirmCustomer} setConfirmCustomer={(data) => setConfirmCustomer(data)} cartItemsData={addedItemsData} />
            <div className='bg-theme p-3 col-md-4 col-sm-6 col-12'>
                {loadOrder ? <div className='w-100 text-center'>
                    <div className="spinner-border text-danger" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div></div> : <Order cartItemsData={addedItemsData} setUpdateCart={(data) => setUpdateCart(data)} updateCart={updateCart} />}
            </div>
        </div >
    )
}

export default Menu