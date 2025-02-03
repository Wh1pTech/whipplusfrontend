import { createSlice } from "@reduxjs/toolkit";
import Router from "next/router";


const userSlice = createSlice({
    name: 'user',
    initialState: {
        user: null,
        activeOrderItems: 0,
        activeOrderData: {},
        loading: true,
    },
    reducers: {
        setUser: (state, action) => {
            state.user = action.payload;
            state.loading = false;
        },
        setActiveOrderItems: (state, action) => {
            state.activeOrderItems = action.payload;
        },
        setActiveOrderData: (state, action) => {
            state.activeOrderData = action.payload;
        },
        logout: (state) => {
            localStorage.removeItem('auth_token');
            state.user = null;
            Router.replace('/login');
        },
    },
});

export const { setUser, logout, setActiveOrderItems, setActiveOrderData } = userSlice.actions;
export const userReducer = userSlice.reducer; 
