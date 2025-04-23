import { createSlice } from "@reduxjs/toolkit";
import Router from "next/router";

const initialState = {
    user: null,
    activeOrderItems: 0,
    activeOrderData: {},
    orders: [],
    loading: true,
    isCashModalOpen: false,
};
const userSlice = createSlice({
    name: 'user',
    initialState: initialState,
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
        setOrders: (state, action) => {
            state.orders = action.payload;
        },
        setIsCashModalOpen: (state, action) => {
            state.isCashModalOpen = action.payload;
        },

        logout: (state) => {
            localStorage.removeItem('auth_token');
            state.user = null;
            Router.replace('/login');
            localStorage.removeItem('active_user_id');
            return initialState; // ✅ Reset Redux state completely
        },
    },
});

export const { setUser, logout, setActiveOrderItems, setActiveOrderData, setOrders, setIsCashModalOpen } = userSlice.actions;
export const userReducer = userSlice.reducer; 
