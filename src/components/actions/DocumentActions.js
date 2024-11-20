import axios from '../api/axios'



export const uploadDocument=(title,file,type) => {
    const formData=new FormData();
    formData.append("file",file);
    formData.append("title",title);
    formData.append("type",type);
    return axios.post('/documents',formData,
        {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        }
    )
}

export const getDocuments=(payload,cb) => {
    axios.get('/documents',{ params: payload })
        .then((response) => {
            if (response) {
                return cb(response.data);
            }
        })
        .catch(err => {
            console.log("err ",err);
            cb(null,err);
        })
}


