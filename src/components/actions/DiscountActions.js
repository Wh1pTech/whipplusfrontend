import axios from '../api/axios';   


export const getDiscounts=({ perPage,page },cb) => {    
    axios.get(`discounts?per_page=${perPage}&page=${page}`)        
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
export const addDiscount=(payload,cb) => {    
    axios.post('discounts',payload)        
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

export const updateDiscount=(payload,cb) => {    
    axios.put('discounts/'+payload.id,payload)        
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

export const deleteDiscount=(id,cb) => {    
    axios.delete('discounts/'+id)        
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

export const getDiscount=(id,cb) => {    
    axios.get('discounts/'+id)        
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