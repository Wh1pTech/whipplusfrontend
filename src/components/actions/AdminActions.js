import { toast } from "react-toastify";
import axios from "../api/axios";

export const AddBillingAction = (payload, cb) => {
    axios.post('/branch/add', payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message, {
                    toastId: 'branchAdded',
                });
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
}
export const AddUserBillingAction = (payload, cb) => {
    axios.post('/branch', payload)
        .then((response) => {
            if (response) {
                toast.success(response.data.message, {
                    toastId: 'billingAdded',
                });
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
}
export const UpdateUserBillingAction = (payload, cb) => {
    axios.put('/branch', payload, { params: { id: payload.id } })
        .then((response) => {
            if (response) {
                toast.success(response.data.message, {
                    toastId: 'billingUpdated',
                });
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
}
export const ViewBillingAction = (payload, cb) => {
    axios.get('/branch', { params: payload })
        .then((response) => {
            if (response) {
                console.log("response ", response);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
    
}

export const getAllPermissions = (payload, cb) => {
    axios.get('/permissions', { params: payload })
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        }).catch(err => {
            console.log("****err to get permissions", err);
            cb(null, err);
        })
}

export const ViewUserBranchAction = (payload, cb) => {
    axios.get('/user_branch', { params: payload })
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
export const ViewBranchReportDate = (payload, cb) => {
    axios.get('/getallreportdate', { params: payload })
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
export const ViewBranchReportByDate = (payload, cb) => {
    axios.get('/reportbydate', { params: payload })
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


export const updateInviteBranchStatus = (id, payload, cb) => {
    axios.put(`user_branch/${id}`, payload)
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
export const ViewUserBillingAction = (id, cb) => {
    // toast.success(`Email sent Successfully to ${payload.email}`);
    axios.get('/branch/' + id)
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
export const getBillingAction = (cb) => {
    axios.get(`/branch`, { params: { self: true } })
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
export const updateBranchStatus = (id, payload, cb) => {
    axios.put(`branch/approved/${id}`, payload)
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
    axios.put(`/admin/user/${id}`, payload)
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
export const DeleteAdminUserAction = (id, cb) => {
    axios.delete(`/admin/users/${id}`)
        .then((response) => {
            if (response) {
                toast.success(response?.data?.message || "User Deleted Successfully");
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
}
export const ViewUserDetailAction = (id, cb) => {
    axios.get(`/admin/user/${id}`)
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

export const updateRequestStatus = (id, payload, cb) => {

    axios.put(`/admin/profileApproved/${id}`, payload)
        .then((response) => {
            if (response) {
                toast.success(response?.data?.message || "Status Updated Successfully");
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
}
export const ViewStroesAction = (payload, cb) => {
    axios.get(`/branch/store/${payload.parentId}`,)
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
export const SetAccessPermissionAction = (payload, cb) => {
    axios.post('/user_branch', payload)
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

export const DeleteAccessPermissionAction = (payload, cb) => {
    axios.delete('/user_branch/' + payload)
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