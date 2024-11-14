


import axios from '../api/axios';



export const getCategories=({ perPage,page },cb) => {
    let url='categories';
    if (perPage&&page) {
        url='categories?per_page='+perPage+'&page='+page;
    }
    axios.get(url)
        .then((response) => {
            if (response) {
                cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            cb(null,err);
        })
}
export const addCategory=(payload,cb) => {
    axios.post('categories',payload)
        .then((response) => {
            if (response) {
                cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            cb(null,err);
        })
}
export const updateCategory=(payload,cb) => {
    axios.put('categories/'+payload.id,payload)
        .then((response) => {
            if (response) {
                cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            cb(null,err);
        })
}
export const deleteCategory=(id,cb) => {
    axios.delete('categories/'+id)
        .then((response) => {
            if (response) {
                cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            cb(null,err);
        })
}

export const getCategory=(id,cb) => {
    axios.get('categories/'+id)
        .then((response) => {
            if (response) {
                cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            cb(null,err);
        })
}   