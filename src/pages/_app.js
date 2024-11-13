

import dynamic from 'next/dynamic';
import { Fragment, useEffect, useState } from 'react';
import Head from 'next/head';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Sidebar from '../../layout/Sidebar';
import Router from 'next/router';
import { Provider, } from 'react-redux';
import store from '../redux/store';
import ProtectedRoute from '@/protectedRoute/ProtectedRoute';
import 'react-phone-input-2/lib/style.css'

const Header = dynamic(() => import('../../layout/Header'), {
  ssr: false
})

// const Footer = dynamic(() => import('../../layout/Footer'), {
//   ssr: false
// })

function RootLayout({ Component }) {
  const [token, setToken] = useState('');

  useEffect(() => {
    let authToken = localStorage.getItem('auth_token') || "";
    if (authToken) {
      setToken(authToken)
    } else {
      setToken(null);
      if (Router.pathname == '/signup')
        Router.replace('/signup');
      else if (Router.pathname == '/login')
        Router.replace('/login');
      else if (Router.pathname == '/forgot-password')
        Router.replace('/forgot-password');
    }
  }, []);


  const Layout = () => {
    if (token && Router.pathname.split('/')[1] != 'signup' && Router.pathname != '/login' && Router.pathname != '/reset-password' && Router.pathname != '/verify-email' && Router.pathname.split('/')[1] != 'forgot-password') {
      return <ProtectedRoute><div class="container-fluid">

        <div class="row flex-nowrap">
          <Sidebar />
          <div className="col px-0">
            <Header />
            <div className='layout-margin bg-theme'>
              <Component />
            </div>
          </div>
        </div>
      </div>
      </ProtectedRoute>
    } else {

      return <Component />
    }


  }

  return (
    <Fragment>
      <Head >
        <title>Whip</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0" />
      </Head>
      <ToastContainer />
      <Provider store={store}>
        <Layout />
      </Provider>
    </Fragment >
  )
}


export default RootLayout;
