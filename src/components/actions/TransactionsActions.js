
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

