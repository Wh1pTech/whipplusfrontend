import { createSlice } from "@reduxjs/toolkit";
import Router from "next/router";


const userSlice = createSlice({
    name: 'user',
    initialState: {
        user: null,
        activeOrderItems: 0,
    },
    reducers: {
        setUser: (state, action) => {
            state.user = action.payload;
        },
        setActiveOrderItems: (state, action) => {
            state.activeOrderItems = action.payload;
        },
        logout: (state) => {
            localStorage.removeItem('auth_token');
            state.user = null;
            Router.replace('/login');
        },
    },
});

export const { setUser, logout, setActiveOrderItems } = userSlice.actions;
export const userReducer = userSlice.reducer; 
