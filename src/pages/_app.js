

import dynamic from 'next/dynamic';
import { Fragment } from 'react';
import Head from 'next/head';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// const Header = dynamic(() => import('../../layout/FrontLayout'), {
//   ssr: false
// })

// const Footer = dynamic(() => import('../../layout/Footer'), {
//   ssr: false
// })

function RootLayout({ Component }) {
  return (
    <Fragment>
      <Head >
        <title>PeakFormAl</title>
      </Head>
      <ToastContainer />
      <div className='layout-margin'>
        <Component />
      </div>
    </Fragment >
  )
}


export default RootLayout;
