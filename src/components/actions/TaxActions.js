import axios from '../api/axios';

// Tax API Actions
export const getTaxesAction = (callback, page = 1, perPage = 15) => {
    axios.get(`/taxes?page=${page}&per_page=${perPage}`)
        .then(response => {
            callback(response, null);
        })
        .catch(error => {
            callback(null, error);
        });
};

export const getTaxByIdAction = (id, callback) => {
    axios.get(`/taxes/${id}`)
        .then(response => {
            callback(response, null);
        })
        .catch(error => {
            callback(null, error);
        });
};

export const createTaxAction = (data, callback) => {
    axios.post('/taxes', data)
        .then(response => {
            callback(response, null);
        })
        .catch(error => {
            callback(null, error);
        });
};

export const updateTaxAction = (id, data, callback) => {
    axios.put(`/taxes/${id}`, data)
        .then(response => {
            callback(response, null);
        })
        .catch(error => {
            callback(null, error);
        });
};

export const deleteTaxAction = (id, callback) => {
    axios.delete(`/taxes/${id}`)
        .then(response => {
            callback(response, null);
        })
        .catch(error => {
            callback(null, error);
        });
};

export const forceDeleteTaxAction = (id, callback) => {
    axios.delete(`/taxes/${id}/force`)
        .then(response => {
            callback(response, null);
        })
        .catch(error => {
            callback(null, error);
        });
};

export const restoreTaxAction = (id, callback) => {
    axios.post(`/taxes/${id}/restore`)
        .then(response => {
            callback(response, null);
        })
        .catch(error => {
            callback(null, error);
        });
};

export const getTaxByCountryCodeAction = (countryCode, callback) => {
    axios.get(`/taxes/country/${countryCode}`)
        .then(response => {
            callback(response, null);
        })
        .catch(error => {
            callback(null, error);
        });
};

export const getTaxByAlpha2CountryCodeAction = (alpha2Code, callback) => {
    axios.get(`/taxes/country-alpha2/${alpha2Code}`)
        .then(response => {
            callback(response, null);
        })
        .catch(error => {
            callback(null, error);
        });
};

export const getActiveTaxesAction = (callback) => {
    axios.get('/taxes/active/list')
        .then(response => {
            callback(response, null);
        })
        .catch(error => {
            callback(null, error);
        });
};

export const calculateTaxAction = (data, callback) => {
    axios.post('/taxes/calculate', data)
        .then(response => {
            callback(response, null);
        })
        .catch(error => {
            callback(null, error);
        });
};

export const searchTaxesAction = (query, callback) => {
    axios.get(`/taxes/search?query=${encodeURIComponent(query)}`)
        .then(response => {
            callback(response, null);
        })
        .catch(error => {
            callback(null, error);
        });
};

export const getAvailableCountriesAction = (callback) => {
    axios.get('/taxes/available-countries')
        .then(response => {
            callback(response, null);
        })
        .catch(error => {
            callback(null, error);
        });
};

export const getDeletedTaxesAction = (callback, page = 1, perPage = 15) => {
        axios.get(`/taxes/deleted/list?page=${page}&per_page=${perPage}`)
        .then(response => {
            callback(response, null);
        })
        .catch(error => {
            callback(null, error);
        });
};

export const bulkDeleteTaxesAction = (ids, callback) => {
    axios.post('/taxes/bulk-delete', { ids })
        .then(response => {
            callback(response, null);
        })
        .catch(error => {
            callback(null, error);
        });
};

export const bulkRestoreTaxesAction = (ids, callback) => {
    axios.post('/taxes/bulk-restore', { ids })
        .then(response => {
            callback(response, null);
        })
        .catch(error => {
            callback(null, error);
        });
};

export const calculateTaxWithRulesAction = (data, callback) => {
    axios.post('/taxes/calculate-with-rules', data)
        .then(response => {
            callback(response, null);
        })
        .catch(error => {
            callback(null, error);
        });
};
