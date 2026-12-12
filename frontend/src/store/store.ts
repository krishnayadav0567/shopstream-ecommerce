// TODO (You write this!):
// 1. Import configureStore from '@reduxjs/toolkit'
// 2. Combine reducers: auth, products, cart, orders, notifications
// 3. Export store, RootState, and AppDispatch types


import { configureStore } from '@reduxjs/toolkit';
// import authReducer from './auth';
// import productsReducer from './products';
// import cartReducer from './cart';
// import ordersReducer from './orders';
// import notificationsReducer from './notifications';

export const store = configureStore({
  reducer: {
    // auth: authReducer,
    // products: productsReducer,
    // cart: cartReducer,
    // orders: ordersReducer,
    // notifications: notificationsReducer,
  },
});