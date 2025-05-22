import axios from "../api/axios";
import { toast } from "react-toastify";

export const createCustomerAction=(payload,cb) => {

    axios.post('/check-or-create-customer',payload)
        .then((response) => {
            if (response) {
                // toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            return cb(null,err);
        })
};

export const deleteCustomerAction=(id,cb) => {
    axios.delete(`/customers/${id}`)
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        }
        )
        .catch(err => {
            console.log("err ",err);
            return cb(null,err);
        })
};


export const getCustomerAddressByPhoneAction=(payload,cb) => {

    axios.get('/customer-addresses-by-phone',{ params: payload })
        .then((response) => {
            if (response) {
                // toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            return cb(null,err);
        })
};
export const customerProfileAction=(id,cb) => {
    axios.get(`/customers/${id}`)
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err profile",err);
            return cb(null,err);
        })
}

export const customerAddressSummaryAction=(cb) => {
    axios.get('/customer-addresses-pending')
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err profile",err);
            return cb(null,err);
        })
}
export const createCustomerAddressAction=(payload,cb) => {
    if (payload.address_type=="shipping") {
        let formData=new FormData();
        const activeUserId = localStorage.getItem('active_user_id') || "";
        Object.keys(payload).forEach(key => {
            if (key!=="items") {
                formData.append(key,payload[key]);
            } else {
                formData.append(key,JSON.stringify(payload[key]));
            }
        });
        axios.post('/customer-addresses',formData,{
            headers: {
                'Content-Type': 'multipart/form-data',
                'X-Branch-Id': activeUserId
            }
        })
            .then((response) => {
                if (response) {
                    // toast.success(response.data.message);
                    return cb(response.data);
                }
            })
            .catch(err => {
                console.log("err ",err);
                return cb(null,err);
            })
    } else {
        axios.post('/customer-addresses',payload)
            .then((response) => {
                if (response) {
                    return cb(response.data);
                }
            })
            .catch(err => {
                console.log("err ",err);
                return cb(null,err);
            })
    }
};
export const sendCustomerInvoiceAction=(payload,cb) => {

    axios.post('/send-invoice',payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            return cb(null,err);
        })
};
export const printOrderInvoiceAction=(payload,cb) => {

    axios.post('/invoice-html',payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            return cb(null,err);
        })
};
export const printOrderThermalInvoiceAction=(payload,cb) => {

    axios.post('/send-thermal-invoice',payload)
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            return cb(null,err);
        })
};
export const printOrderThermalInvoiceMultiAction=(payload,cb) => {

    axios.post('/thermal-invoice-multi',payload)
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            return cb(null,err);
        })
};
export const printOrderAirwayInvoiceMultiAction=(payload,cb) => {

    axios.post('/airway-bill-multi',payload)
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            return cb(null,err);
        })
};
export const printAirwayInvoiceAction=(payload,cb) => {

    axios.post('/airway-bill-html',payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            return cb(null,err);
        })
};

export const ViewLogisticsCustomersAction=(payload,cb) => {
    axios.get('/customers',{ params: payload })
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            cb(null,err);
        })
}
export const ViewLogisticsCustomerAction=(id,cb) => {
    axios.get(`/customers/${id}`)
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            cb(null,err);
        })
}
export const updateCustomerTransactionAddressAction=(id,payload,cb) => {
    axios.put(`/customer-addresses/${id}`,payload)
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            return cb(null,err);
        })
}
export const createEinvoiceAction=(payload,cb) => {
    axios.post('/create-einvoice', payload)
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