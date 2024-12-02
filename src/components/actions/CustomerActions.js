import axios from "../api/axios";
import { toast } from "react-toastify";

export const createCustomerAction=(payload,cb) => {
    console.log("payload ",payload);
    axios.post('/check-or-create-customer',payload)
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


