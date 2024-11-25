import { toast } from "react-toastify";
import axios from "../api/axios";


export const ViewTransactionsAction = (payload, cb) => {
    return cb([]);
    // axios.get('/products', { params: payload })
    //     .then((response) => {
    //         if (response) {
    //             return cb(response.data);
    //         }
    //     })
    //     .catch(err => {
    //         console.log("err ", err);
    //         return cb(null, err);
    //     })
}

