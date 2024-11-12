import { toast } from "react-toastify";
import axios from "../api/axios";
import Router from "next/router";



export const ResendPasswordEmail=(payload) => {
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

export const signup=(payload,cb) => {
    console.log(payload);
    axios.post('/register',payload)
        .then((response) => {
            if (response) {
                cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err?.response?.data);
            cb(null,err);
        })
}
export const login=(payload,cb) => {
    console.log(payload);
    axios.post('/login',payload)
        .then((response) => {
            if (response) {
                cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err?.response?.data);
            cb(null,err);
        })
}