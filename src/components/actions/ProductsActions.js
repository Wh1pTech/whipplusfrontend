import { toast } from "react-toastify";
import axios from "../api/axios";

export const CreateProductAction = (payload, file, cb) => {
    // toast.success(`Email sent Successfully to ${payload.email}`);
    let formdata = new FormData();
    if (file) {
        formdata.append("image", file);
    }
    for (let field in payload) {
        formdata.append(field, payload[field]);
    }

    axios.post('/products', payload)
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
    axios.get('/products', { params: payload })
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
        formdata.append("image", file);
    }
    for (let field in payload) {
        formdata.append(field, payload[field]);
    }
    axios.post(`/products/${payload.id}`, payload)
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
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}   