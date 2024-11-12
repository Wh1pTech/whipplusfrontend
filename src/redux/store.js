import { configureStore } from "@reduxjs/toolkit"
import { userReducer } from "./auth/user.slice";

const store=configureStore({
    reducer: {
        auth: userReducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({
     
    })
})

export default store;