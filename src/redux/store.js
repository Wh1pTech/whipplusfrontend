import { configureStore } from "@reduxjs/toolkit"
import { userReducer } from "./auth/user.slice";
import { reportReducer } from "./report/report.slice";
import { taxReducer } from "./tax/tax.slice";
import { coldChainReducer } from "./coldChain/coldChain.slice";
import productsReducer from "./products/products.slice";
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';

const persistConfig = {
    key: 'whip',
    storage, // Using localStorage by default
    whitelist: ['activeOrderData', 'user', 'activeOrderItems', 'orders', 'report'], // Added report to whitelist
};

const persistedReducer = persistReducer(persistConfig, userReducer);

const store = configureStore({
    reducer: {
        data: persistedReducer, // Persist the `data` slice
        report: reportReducer, // Add report reducer
        tax: taxReducer, // Add tax reducer
        coldChain: coldChainReducer, // Add cold chain reducer
        products: productsReducer, // Add products reducer
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                // Only check certain actions and paths for non-serializable values
                ignoredActions: [
                    'persist/PERSIST',
                    'persist/REHYDRATE',
                    'persist/REGISTER',
                    'persist/PURGE',
                    'persist/FLUSH',
                    'persist/PAUSE'
                ], // Ignore persist-related actions
                ignoredPaths: ['data', 'report', 'tax', 'coldChain', 'products'] // Added products and surcharge to ignored paths
            },
        }),
    devTools: process.env.NODE_ENV !== 'production',
})

const persistor = persistStore(store);

export { store, persistor };