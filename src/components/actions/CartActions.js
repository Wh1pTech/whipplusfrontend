import { toast } from "react-toastify";
import axios from "../api/axios";

export const AddToCartAction = (payload, cb) => {

    axios.post('/add-to-cart-product', payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message)
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
};

export const getProductDiscounts = (id, cb) => {
    axios.get(`/products/${id}/discounts`)
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}

export const applyDiscount = (payload, cb) => {

    axios.post('/discount-apply', payload)
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}

export const ViewAddedCartAction = (cb) => {
    axios.get('/checkout')
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}


export const getPaymentMethods = (type, cb) => {
    axios.get(`/payment-method`, { params: type })
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}
export const CardDetailsAction = (payload, cb) => {

    axios.post('transaction/card-details', payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message)
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
};
export const SaveOrderAsDraftAction = (cb) => {

    axios.post('/save-order-as-draft')
        .then((response) => {
            if (response) {
                toast.success(response.data.message)
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
};
export const SyncDraftOrderAction = (payload, cb) => {

    axios.post('/sync-order', payload)
        .then((response) => {
            if (response) {
                // toast.success(response.data.message)
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
};
export const updateActiveOrderAction = (payload, cb) => {

    axios.post('/active-order', payload)
        .then((response) => {
            if (response) {
                // toast.success(response.data.message)
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
};
export const createPosBalanceAction = (payload, cb) => {

    axios.post('/cash-drawer', payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message)
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
};
export const ViewPosCashAmountsAction = (cb) => {
    axios.get('/cash-drawer')
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}

export const addToCartNewOrderAction = (payload, cb) => {
    axios.post('/add-to-cart-new-order', payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message || 'New order added to cart successfully')
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}

export const removeSurchargeAmountAction = (payload, cb) => {
    axios.post('/surcharge-amount', payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message || 'Surcharge amount removed successfully')
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}