import axios from "../api/axios";
import { toast } from "react-toastify";

export const saveOrderAction = (payload, cb) => {

    axios.post('/save-order', payload)
        .then((response) => {
            if (response) {
                // toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
};


export const saveOrderDiscountAction = (payload, cb) => {
    axios.post('/add-discount', payload)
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

export const saveOrderTypeAction = (id, payload, cb) => {

    axios.put(`/orders/${id}`, payload)
        .then((response) => {
            if (response) {
                // toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
};

export const removeShippingCostAction = (cb) => {
    axios.delete('/customer-addresses-pending-delete')
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}
export const removeOrderAction = (payload, cb) => {
    axios.delete('/delete-pending-order', { data: payload })
        .then((response) => {
            if (response) {
                // Toast removed to prevent duplicate notifications - handled in component
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}


export const payemntMethodsAction = (payload, cb) => {

    axios.post('/payment-method', payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
};
export const payemntMethodsSelectAction = (payload, cb) => {

    axios.post('/payment-method-select', payload)
        .then((response) => {
            if (response) {
                // toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
};
export const addNewOrderAction = (payload, cb) => {

    axios.post('/add-order', payload)
        .then((response) => {
            if (response) {
                // toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
};

export const bulkUploadOrderAction = (formData, cb) => {
    axios.post('/bulk-upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    })
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
};

export const downloadBulkOrderSampleAction = (cb) => {
    axios.get('/bulk-order-sample', {
        responseType: 'blob',
    })
        .then((response) => {
            if (response) {
                // Create a blob URL and trigger download
                const url = window.URL.createObjectURL(new Blob([response.data]));
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', `bulk_order_sample_${new Date().toISOString().split('T')[0]}.xlsx`);
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.URL.revokeObjectURL(url);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
};
