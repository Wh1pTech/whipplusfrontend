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
}