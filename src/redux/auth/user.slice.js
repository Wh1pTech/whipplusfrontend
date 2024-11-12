import { createSlice } from "@reduxjs/toolkit";
import  Router  from "next/router";


const userSlice=createSlice({
    name: 'user',
    initialState: {
        user: null,
    },
    reducers: {
        setUser: (state,action) => {
            state.user=action.payload;
            console.log(state);
            localStorage.setItem('auth_token',action.payload.token);
        },
        logout: (state) => {
            localStorage.removeItem('auth_token');
            state.user=null;
            Router.replace('/login');
        },
    },
});

export const { setUser,logout }=userSlice.actions;
export const userReducer=userSlice.reducer; 
