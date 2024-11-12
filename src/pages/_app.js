

import dynamic from 'next/dynamic';
import { Fragment, useEffect, useState } from 'react';
import Head from 'next/head';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Sidebar from '../../layout/Sidebar';
import Router from 'next/router';

// const Header = dynamic(() => import('../../layout/FrontLayout'), {
//   ssr: false
// })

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
      Router.push('/login');
    }
  }, []);

  const Layout = () => {
    if (token) {
      return <div class="container-fluid">
        <div class="row flex-nowrap">
          <Sidebar />
          <div class="col py-3">
            <div className='layout-margin'>
              <Component />
            </div>
          </div>
        </div>
      </div>
    } else {
      return <>
        <Component />
      </>
    }
  }
  return (
    <Fragment>
      <Head >
        <title>PeakFormAl</title>
      </Head>
      <ToastContainer />
      <Layout />

    </Fragment >
  )
}


export default RootLayout;
