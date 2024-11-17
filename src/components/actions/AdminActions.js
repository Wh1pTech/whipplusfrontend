import { toast } from "react-toastify";
import axios from "../api/axios";

export const AddBillingAction = (payload, cb) => {
    // toast.success(`Email sent Successfully to ${payload.email}`);
    axios.post('/billing', payload)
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
export const ViewBillingAction = (cb) => {
    // toast.success(`Email sent Successfully to ${payload.email}`);
    axios.get('/billing')
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
}
export const ViewUsersAction = (payload, cb) => {
    axios.get('/admin/users', { params: payload })
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
}

export const CreateAdminUserAction = (payload, cb) => {
    axios.post('/admin/users', payload)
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
export const UpdateAdminUserAction = (id, payload, cb) => {
    axios.put(`/admin/users/${id}`, payload)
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
export const ViewUserDetailAction = (id, cb) => {
    axios.get(`/admin/users/${id}`)
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
}
export const ViewRolesAction = (cb) => {
    axios.get('/roles', { params: { page: 1, per_page: 100 } })
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
}