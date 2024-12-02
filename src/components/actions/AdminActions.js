import { toast } from "react-toastify";
import axios from "../api/axios";

export const AddBillingAction=(payload,cb) => {
    // toast.success(`Email sent Successfully to ${payload.email}`);
    axios.post('/billing/add',payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            cb(null,err);
        })
}
export const AddUserBillingAction=(payload,cb) => {
    // toast.success(`Email sent Successfully to ${payload.email}`);
    axios.post('/billing',payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            cb(null,err);
        })
}
export const UpdateUserBillingAction=(payload,cb) => {
    // toast.success(`Email sent Successfully to ${payload.email}`);
    axios.put('/billing',payload,{ params: { id: payload.id } })
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            cb(null,err);
        })
}
export const ViewBillingAction=(payload,cb) => {
    // toast.success(`Email sent Successfully to ${payload.email}`);
    axios.get('/billing',{ params: payload })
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
export const ViewUserBillingAction=(id,cb) => {
    // toast.success(`Email sent Successfully to ${payload.email}`);
    axios.get('/billing/'+id)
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
export const getBillingAction=(cb) => {
    axios.get(`/billing`,{ params: { self: true } })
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
export const updateBranchStatus=(id,payload,cb) => {
    axios.put(`billing/approved/${id}`,payload)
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
export const ViewUsersAction=(payload,cb) => {
    axios.get('/admin/users',{ params: payload })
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

export const CreateAdminUserAction=(payload,cb) => {
    axios.post('/admin/users',payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            cb(null,err);
        })
}
export const UpdateAdminUserAction=(id,payload,cb) => {
    axios.put(`/admin/user/${id}`,payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            cb(null,err);
        })
}
export const ViewUserDetailAction=(id,cb) => {
    axios.get(`/admin/user/${id}`)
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

export const ViewRolesAction=(cb) => {
    axios.get('/roles',{ params: { page: 1,per_page: 100 } })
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

export const updateRequestStatus=(id,payload,cb) => {

    axios.put(`/admin/profileApproved/${id}`,payload)
        .then((response) => {
            if (response) {
                toast.success(response?.data?.message||"Status Updated Successfully");
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            cb(null,err);
        })
}   