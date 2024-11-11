import { toast } from "react-toastify";
import axios from "../api/axios";
import Router from "next/router";



export const ResendPasswordEmail = (payload) => {
    toast.success(`Email sent Successfully to ${payload.email}`);
    // axios.post('/url',payload)
    //     .then((response) => {
    //         if (response) {
    //             if (response.data.redirect_url) {
    //                 Router.replace(response.data.redirect_url);
    //             }

    //         }
    //     })
    //     .catch(err => {
    //         console.log("err ", err);
    //     }) 
}
