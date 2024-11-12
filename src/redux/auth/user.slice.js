import { createSlice } from "@reduxjs/toolkit";


const userSlice=createSlice({
    name: 'user',
    initialState: {
        user: null,
    },
    reducers: {
        setUser: (state,action) => {
            state.user=action.payload;
            localStorage.setItem('auth_token',action.payload.token);
        },
        logout: (state) => {
            localStorage.removeItem('auth_token');
            state.user=null;
            window.location.href="/login";
        },
    },
});

export const { setUser, logout }=userSlice.actions;
export const userReducer=userSlice.reducer; 
