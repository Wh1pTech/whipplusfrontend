import { toast } from 'react-toastify';
import axios from '../api/axios'



export const uploadDocument = (title, file, type) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title);
    formData.append("type", type);
    return axios.post('/documents', formData,
        {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        }
    )
}

export const getDocuments = (payload, cb) => {
    axios.get('/documents', { params: payload })
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
}
export const viewAvailablePincodesAction = (payload, cb) => {
    axios.get('/zipcodes', { params: payload })
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            cb(null, err);
        })
}

export const AddPostCodesAction = (file, cb) => {
    let formdata = new FormData();
    if (file) {
        formdata.append("file", file);
    }
    axios.post('/zipcodes', formdata, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
        .then((response) => {
            if (response) {
                toast.success(response.data?.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}
export const CreatePostCodesAction = (payload, cb) => {
    axios.post('/zipcodes/add', payload)
        .then((response) => {
            if (response) {
                toast.success(response.data?.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}
export const updatePostCodesAction = (id, payload, cb) => {

    axios.post(`/zipcodes/${id}`, payload)
        .then((response) => {
            if (response) {
                toast.success(response.data?.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}
export const deletePostCodeAction = (id, cb) => {

    axios.delete(`/zipcodes/${id}`)
        .then((response) => {
            if (response) {
                toast.success(response.data.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);

        })
}

export const createShippingRatesAction = (payload, cb) => {
    axios.post('/shipping-rate', payload)
        .then((response) => {
            if (response) {
                toast.success(response.data?.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}
export const updateShippingRatesAction = (id, payload, cb) => {
    axios.post(`/shipping-rate/${id}`, payload)
        .then((response) => {
            if (response) {
                toast.success(response.data?.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}
export const getShippingRatesAction = (payload, cb) => {
    axios.get('/shipping-rate', { params: payload })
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
export const getShippingRateAction = (id, cb) => {
    axios.get(`/shipping-rate/${id}`)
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
export const deleteShippingRatesAction = (id, cb) => {
    axios.delete(`/shipping-rate/${id}`)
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

// Cold Chain Rate Actions
export const createColdChainRateAction = (payload, cb) => {
    axios.post('/cold-chain-rates', payload)
        .then((response) => {
            if (response) {
                toast.success(response.data?.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}

export const updateColdChainRateAction = (id, payload, cb) => {
    axios.put(`/cold-chain-rates/${id}`, payload)
        .then((response) => {
            if (response) {
                toast.success(response.data?.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}

export const getColdChainRatesAction = (payload, cb) => {
    axios.get('/cold-chain-rates', { params: payload })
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

export const getColdChainRateAction = (id, cb) => {
    axios.get(`/cold-chain-rates/${id}`)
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

export const deleteColdChainRateAction = (id, cb) => {
    axios.delete(`/cold-chain-rates/${id}`)
        .then((response) => {
            if (response) {
                toast.success(response.data?.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}

export const getColdChainRateByCountryAction = (country, cb) => {
    axios.get(`/cold-chain-rates/country/${country}`)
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

export const getColdChainRateForWeightAction = (payload, cb) => {
    axios.get('/cold-chain-rates/calculate', { params: payload })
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

export const bulkCreateColdChainRatesAction = (payload, cb) => {
    axios.post('/cold-chain-rates/bulk', payload)
        .then((response) => {
            if (response) {
                toast.success(response.data?.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}

export const getColdChainCountriesAction = (cb) => {
    axios.get('/cold-chain-rates/countries')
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

export const getColdChainStatisticsAction = (payload, cb) => {
    axios.get('/cold-chain-rates/statistics', { params: payload })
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

export const duplicateColdChainRateAction = (id, payload, cb) => {
    axios.post(`/cold-chain-rates/${id}/duplicate`, payload)
        .then((response) => {
            if (response) {
                toast.success(response.data?.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}

export const duplicateShippingRateAction = (id, cb) => {
    axios.post(`/shipping-rate/${id}/duplicate`)
        .then((response) => {
            if (response) {
                toast.success(response.data?.message);
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
}