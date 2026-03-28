
import { toast } from "react-toastify";
import axios from "../api/axios";


export const ViewTransactionsAction=(params,cb) => {
    axios.get('/transaction',{ params: params })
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

export const exportTransactionsAction=(id,cb) => {
    axios.get(`/transaction-exports/${id}`)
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


export const deleteTransactionsAction=(id,cb) => {
    axios.delete(`/transaction/${id}`)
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
}

export const permanentDeleteTransactionsAction=(id,cb) => {
    axios.delete(`/transaction/${id}/delete`)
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
}

export const ViewTransactionAction=(id,cb) => {
    axios.get(`/transaction/${id}`)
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

export const updateTransactionAction = (id, payload, cb) => {
    axios
        .put(`/transaction/${id}`, payload)
        .then((response) => {
            if (response?.data) {
                if (response.data.message) {
                    toast.success(response.data.message);
                }
                return cb?.(response.data);
            }
            return cb?.(null);
        })
        .catch((err) => {
            console.log('err ', err);
            const msg =
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.message ||
                'Update failed';
            toast.error(msg);
            return cb?.(null, err);
        });
};
