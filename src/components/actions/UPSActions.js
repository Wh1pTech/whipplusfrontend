import axios from "../api/axios";

export const getUPSRatingAction = (payload, cb) => {
    // payload should contain { RateRequest: { ... } }
    // endpoint: /api/ups/rating/{version}/{requestoption}
    // We'll use defaults: version=v2409, requestoption=Shop
    axios.post('/ups/rating/v2409/Shop', payload)
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
};

export const validateAddressAction = (payload, cb) => {
    axios.post('/ups/validate-address', payload)
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ", err);
            return cb(null, err);
        })
};
