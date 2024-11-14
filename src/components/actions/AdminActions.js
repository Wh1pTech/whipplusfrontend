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
                console.log("*****get billing", response.data);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
}