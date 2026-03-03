import React, { useEffect, useState, useCallback, useRef } from "react";
import { AddToCartAction, ViewAddedCartAction, getProductDiscounts } from "../actions";
// import { setActiveOrderData, setActiveOrderItems } from "@/redux/auth/user.slice";
// import { useDispatch } from "react-redux";
import { useRouter } from "next/router";
import DiscountProductPopup from "../commons/DiscountProductPopup";
// Debounce utility function
const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(null, args), delay);
    };
};

const ProductCard = ({ index, data, cartItemsData, setSelectedProduct, setShowNote, showNote, updateCart, setUpdateCart, onOrderAdded }) => {
    const [quantity, setQuantity] = useState(1);
    // const dispatch = useDispatch();
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    let catSlug = router.query.category;
    const [isProductAdded, setIsProductAdded] = useState(false);
    const [showDiscountModal, setShowDiscountModal] = useState(false);
    const [discountData, setDiscountData] = useState([]);
    const [slug, setSlug] = useState('');
    const [productPrice, setProductPrice] = useState(0);
    const [productDiscount, setProductDiscount] = useState(0);
    // Function to update cart with new quantity
    const updateCartQuantity = useCallback((newQuantity, productSlug) => {
        if (!productSlug) return;
        
        setLoading(true);
        let payload = {
            quantity: newQuantity,
            product_slug: productSlug
        }
        AddToCartAction(payload, (response, err) => {
            if (response) {
                updateCartItems();
                if (newQuantity === 0) {
                    setUpdateCart(Number(updateCart) - 1);
                } else {
                    setUpdateCart(Number(updateCart) + 1);
                }
                if (typeof onOrderAdded === 'function') {
                    onOrderAdded();
                }
                setLoading(false);
            } else {
                setLoading(false);
                console.log(err);
            }
        })
    }, [updateCart, onOrderAdded]);

    // Debounced version of updateCartQuantity
    const debouncedUpdateCart = useRef(
        debounce((newQuantity, productSlug) => {
            updateCartQuantity(newQuantity, productSlug);
        }, 500) // 500ms delay
    ).current;

    const handleAddQuantity = (data) => {
        const newQuantity = quantity + 1;
        setQuantity(newQuantity);
        
        // If product is already added to cart, update cart with new quantity (debounced)
        if (isProductAdded && data?.slug) {
            debouncedUpdateCart(newQuantity, data.slug);
        }
    }
    const handleRemoveQuantity = (data) => {
        let newQuantity;
        if (quantity > 0) {
            newQuantity = quantity - 1;
            setQuantity(newQuantity);
        } else {
            newQuantity = 0;
            setQuantity(0);
            setProductPrice(0);
            setProductDiscount(0);
        }
        
        // If product is already added to cart, update cart with new quantity (debounced)
        if (isProductAdded && data?.slug) {
            debouncedUpdateCart(newQuantity, data.slug);
        }
    }
    useEffect(() => {
        if (data && cartItemsData && cartItemsData?.cart && cartItemsData?.cart.length) {
            let filteritem = cartItemsData?.cart?.find(item => item?.product?.id === data?.id);

            if (filteritem) {
                console.log('filteritem', filteritem);
                setProductPrice(filteritem?.product?.price);
                setProductDiscount(filteritem.price);
                if (filteritem.quantity > 0) {
                    setQuantity(filteritem.quantity);
                } else {
                    setQuantity(1);
                }
            } else {
                setQuantity(1);
                setProductPrice(0);
                setProductDiscount(0);
            }
        } else {
            // Set to 1 only when no cart data is available
            setQuantity(1);
            setProductPrice(0);
            setProductDiscount(0);
        }
    }, [cartItemsData?.cart, data]);
    const updateCartItems = () => {
        // ViewAddedCartAction((response, err) => {
        //     if (response) {
        //         dispatch(setActiveOrderItems(response.data.order.quantity));
        //         dispatch(setActiveOrderData(response.data.order));
        //     }
        // });
    };
    // const redirectUrl = () => {
    //     Router.push(`/logistics/menu/${catSlug || "new-order"}/sender-detail`);
    // }

    const handleProductDiscounts = (id, slug) => {
        setSlug(slug);
        if (id) {
            getProductDiscounts(id, (response, err) => {
                if (response) {
                    console.log(response);
                    if (response.length > 0) {
                        setShowDiscountModal(true);
                        setDiscountData(response);
                    } else {
                        addToCart(id, slug, 0);
                        return;
                    }
                } else {
                    console.log(err);
                    return;
                }
            })
        }
    }
    const addToCart = (id, slug, discountId) => {
        setSlug(slug);
        // Only proceed if quantity is greater than 0 and slug is provided
        if (!slug || quantity <= 0) {
            console.warn('Cannot add to cart: invalid slug or quantity', { slug, quantity });
            return;
        }
        
        setLoading(true);
        let payload = {
            quantity: quantity,
            product_slug: slug,
            discount_id: discountId
        }
        AddToCartAction(payload, (response, err) => {
            setUpdateCart(Number(updateCart) + 1);
            if (response) {
                updateCartItems();
                if (typeof onOrderAdded === 'function') {
                    onOrderAdded();
                }
                // setUpdateCart(Number(updateCart) + 1);

                // if ((!cartItemsData.receiving_address || !cartItemsData.shipping_address) && !catSlug.toUpperCase().match('UP-SELL')) {
                //     redirectUrl();
                // }
                setLoading(false);
            } else {
                setLoading(false);
                console.log(err);
            }
        })
    };
    const removeToCart = (slug) => {
        setLoading(true);
        let payload = {
            quantity: 0,
            product_slug: slug
        }
        AddToCartAction(payload, (response, err) => {
            if (response) {
                updateCartItems();
                setUpdateCart(Number(updateCart) - 1);
                if (typeof onOrderAdded === 'function') {
                    onOrderAdded();
                }
                setLoading(false);
            } else {
                setLoading(false);
                console.log(err);
            }
        })
    };

    useEffect(() => {
        if (data && cartItemsData && cartItemsData?.cart) {
            // Check if product exists in cart with quantity > 0 (not just price === 0)
            const cartItem = cartItemsData?.cart.find(item => item?.product?.id === data?.id);
            if (cartItem && cartItem.quantity > 0) {
                setIsProductAdded(true);
            }
            else {
                setIsProductAdded(false);
            }
        } else {
            setIsProductAdded(false);
        }
    }, [data, cartItemsData])


    return (
        <>
        {showDiscountModal && <DiscountProductPopup setShowDiscountModal={setShowDiscountModal} discountData={discountData} addToCart={addToCart} slug={slug} productPrice={data?.price} />}
        <div key={index} className="card-width product-card p-2 d-flex flex-column gap-1" style={{ overflow: 'hidden' }}>
            <div className="d-flex flex-row gap-2" style={{ minWidth: 0 }}>
                <div style={{ flexShrink: 0 }}>
                    <img
                        style={{ width: '90px', height: "90px", objectFit: 'cover' }}
                        src={data && data?.image_url ? data?.image_url : "https://dummyimage.com/67x90"}
                        alt={data?.title}
                        className="img-fluid rounded"
                        onError={({ currentTarget }) => {
                            currentTarget.onerror = null; // prevents looping
                            currentTarget.src = "https://dummyimage.com/67x90";
                        }}

                    />
                </div>
                <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
                    <div className="fs-16 truncate-text-1" style={{ wordBreak: 'break-word' }}>{data?.title}</div>
                    {productPrice > 0 ? <div className={ (productDiscount > 0 && productDiscount != productPrice) ? "text-decoration-line-through text-muted fs-15" : "text-primary fs-15"}>RM {Number(productPrice).toFixed(2)}</div>:data && data?.price > 0 && <div className="text-primary fs-15">RM {Number(data?.price).toFixed(2)}</div>}
                    {((productDiscount > 0) && (productDiscount != productPrice) ) && <div className="text-danger fs-15">RM {Number(productDiscount).toFixed(2)}</div>}
                    
                    <div className="truncate-text-4 fs-12 description">{data?.description}</div>
                </div>

            </div>
            {/* <div className="row text-center">
                <div className="col-4 option-text">Small</div>
                <div className="col-4 option-text active">Regular</div>
                <div className="col-4 option-text">Large</div>
            </div> */}
            <div className="d-flex flex-row my-2 my-auto" style={{ gap: '8px', minWidth: 0 }}>
                <div className="d-flex flex-row gap-3 justify-content-center align-items-center" style={{ flex: 1, minWidth: 0 }}>
                    <div type="button" className="btn-add" onClick={() => handleRemoveQuantity(data)}>-</div>
                    <div>{quantity}</div>
                    <div type="button" className="btn-add" onClick={() => handleAddQuantity(data)}>+</div>
                </div>
                <div style={{ flexShrink: 0 }}>
                    <div className="border-input d-flex flex-row justify-content-center align-items-center cursor-pointer" style={{ padding: '4px 8px' }} onClick={() => {
                        setSelectedProduct(data); setShowNote((prev) => ({ ...prev, show: !prev.show, productId: data?.id }))
                    }}>
                        <i className="bi bi-clipboard fw-bolder fs-15 me-1 "></i>
                        <div className="fs-14 option-text">+ Note</div></div>
                </div>
            </div>
            <div className="text-center mt-auto mb-4">
                {isProductAdded ? <button disabled={loading} className='btn  border border-1 border-danger rounded-pill' style={{ background: "#FFD6DF", paddingBlock: "6px", paddingInline: "33px" }} onClick={() => removeToCart(data?.slug)}>{loading ? "Removing..." : "Remove"}</button> :
                    <button disabled={loading} className="btn btn-primary rounded-pill px-5" onClick={() => handleProductDiscounts(data?.id, data?.slug)}>{loading ? "Adding..." : "Add"}</button>
                }

            </div>
        </div>
        </>
    )
}
export default ProductCard
