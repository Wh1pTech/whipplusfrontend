


import axios from '../api/axios';



export const getProducts=({ perPage,page },cb) => {
    axios.get(`products?per_page=${perPage}&page=${page}`)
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
export const addProduct=(payload,cb) => {
    axios.post('products',payload)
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

export const updateProduct=(payload,cb) => {
    axios.put('products/'+payload.id,payload)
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

export const deleteProduct=(id,cb) => {
    axios.delete('products/'+id)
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