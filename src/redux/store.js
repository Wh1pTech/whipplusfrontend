import { configureStore } from "@reduxjs/toolkit"
import { userReducer } from "./auth/user.slice";
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';

const persistConfig = {
    key: 'whip',
    storage, // Using localStorage by default
    whitelist: ['activeOrderData', 'user', 'activeOrderItems', 'orders'], // Only persist these slices of state
};

const persistedReducer = persistReducer(persistConfig, userReducer);

const store = configureStore({
    reducer: {
        data: persistedReducer, // Persist the `data` slice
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
                ignoredPaths: ['data'] // Avoid serializability check for persisted data
            },
        }),
})

const persistor = persistStore(store);

export { store, persistor };