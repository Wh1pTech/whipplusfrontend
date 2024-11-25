



import { toast } from 'react-toastify';
import axios from '../api/axios';



export const getCategories=({ perPage,page },cb) => {

    axios.get(`categories?per_page=${perPage}&page=${page}`)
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
export const addCategory=(payload,cb) => {
    axios.post('categories',payload)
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
export const updateCategory=(payload,cb) => {
    axios.put('categories/'+payload.id,payload)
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
export const deleteCategory=(id,cb) => {

    axios.delete('categories/'+id)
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

export const getCategory=(id,cb) => {
    axios.get('categories/'+id)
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