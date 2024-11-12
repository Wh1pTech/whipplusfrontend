import { configureStore } from "@reduxjs/toolkit"
import { userReducer } from "./auth/user.slice";

const store=configureStore({
    reducer: userReducer,
    defaultMiddleware: (getDefaultMiddleware) => getDefaultMiddleware({
        serializableCheck: false,
    }),
})

export default store;