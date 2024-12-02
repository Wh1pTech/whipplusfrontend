import { createSlice } from "@reduxjs/toolkit";
import Router from "next/router";


const userSlice=createSlice({
    name: 'user',
    initialState: {
        user: null,
        activeOrderItems: 0,
        currentCustomer: {},
    },
    reducers: {
        setUser: (state,action) => {
            state.user=action.payload;
        },
        setActiveOrderItems: (state,action) => {
            state.activeOrderItems=action.payload;
        },
        logout: (state) => {
            localStorage.removeItem('auth_token');
            state.user=null;
            Router.replace('/login');
        },
        setCurrentCustomer: (state,action) => { 
            state.currentCustomer=action.payload;
        }

    },
});

export const { setUser,logout,setActiveOrderItems,setCurrentCustomer }=userSlice.actions;
export const userReducer=userSlice.reducer; 
