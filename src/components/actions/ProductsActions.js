import { toast } from "react-toastify";
import axios from "../api/axios";

export const CreateProductAction = (payload, file, cb) => {
    // toast.success(`Email sent Successfully to ${payload.email}`);
    let formdata = new FormData();
    if (file) {
        formdata.append("images[]", file);
    }
    for (let field in payload) {
        if (field == "category") {
            for (let i = 0; i < payload[field].length; i++) {
                formdata.append(field + "[]", payload[field][i]);
            }
        } else if (field == "merchant") {
            for (let i = 0; i < payload[field].length; i++) {
                formdata.append(field + "[]", payload[field][i]);
            }
        } else {
            formdata.append(field, payload[field]);
        }
    }

    axios.post('/products', formdata, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
};

export const ViewProductsAction = (payload, cb) => {
    console.log('🌐 ViewProductsAction API call started with payload:', payload);
    axios.get('/products', { params: payload })
        .then((response) => {
            console.log('✅ ViewProductsAction API response received:', {
                status: response.status,
                hasData: !!response.data,
                dataKeys: response.data ? Object.keys(response.data) : null
            });
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("❌ ViewProductsAction API error:", err);
            return cb(null, err);
        })
}
export const ViewProductAction = (slug, cb) => {
    axios.get(`/product-detail/${slug}`)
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

export const UpdateProductAction = (payload, file, cb) => {
    let formdata = new FormData();
    if (file) {
        formdata.append("images[]", file);
    }

    for (let field in payload) {
        if (field == "category") {
            for (let i = 0; i < payload[field].length; i++) {
                formdata.append(field + "[]", payload[field][i]);
            }
        } else if (field == "merchant") {
            for (let i = 0; i < payload[field].length; i++) {
                formdata.append(field + "[]", payload[field][i]);
            }
        } else {
            formdata.append(field, payload[field]);
        }
    }
    axios.post(`/products/${payload.id}`, formdata, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
        .then((response) => {
            if (response) {
                toast.success(response.data?.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}

export const DeleteProductAction = (id, cb) => {
    axios.delete(`/products/${id}`)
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
export const ViewProductCategoryAction = (slug, payload, cb) => {
    axios.get(`/product-cat/${slug}`, { params: payload })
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
export const CreateProductInsuranceAction = (payload, cb) => {

    axios.post('/insurance', payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
};
export const CreateProductRtsAction = (payload, cb) => {

    axios.post('/rts-amount', payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
};

export const CreateProductColdChainAction = (payload, cb) => {
    axios.post('/cold-chain-amount', payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
}


export const addProductNote = (productId, data, callback) => {
    axios.post(`/products/note/${productId}`, data)
        .then(response => {
            if (response.data) {
                callback(response.data, null);
            } else {
                callback(null, response.data);
            }
        })
        .catch(error => {
            callback(null, error);
        });
};

export const getProductNote = (productId, callback) => {
    axios.get(`/products/note/${productId}`)
        .then(response => {
            callback(response.data, null);
        })
        .catch(error => {
            callback(null, error);
        });
};  
