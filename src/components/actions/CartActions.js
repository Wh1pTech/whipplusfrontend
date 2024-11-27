import { toast } from "react-toastify";
import axios from "../api/axios";

export const AddToCartAction = (payload, cb) => {
    // axios.post('/', payload)
    //     .then((response) => {
    //         if (response) {
    //             toast.success(response.data.message);
    //             return cb(response.data);
    //         }
    //     })
    //     .catch(err => {
    //         console.log("err ", err);
    //         cb(null, err);
    //     })
};

export const ViewAddedCartAction = (cb) => {
    axios.get('/checkout')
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