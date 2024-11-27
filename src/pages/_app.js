

import dynamic from 'next/dynamic';
import { Fragment, useEffect, useState } from 'react';
import Head from 'next/head';
import { ToastContainer } from 'react-toastify';
import Sidebar from '../../layout/Sidebar';
import LogisticsSidebar from '../../layout/LogisticsSidebar';
import { Provider, useSelector } from 'react-redux';
import store from '../redux/store';
import 'react-phone-input-2/lib/style.css'
import { usePathname } from 'next/navigation';
import 'react-toastify/dist/ReactToastify.css';
import 'react-bootstrap-table-next/dist/react-bootstrap-table2.min.css';
import 'react-bootstrap-table2-paginator/dist/react-bootstrap-table2-paginator.min.css';
import 'rsuite/DateRangePicker/styles/index.css';
import 'rsuite/DatePicker/styles/index.css';
import 'ckeditor5/ckeditor5.css';
import 'react-confirm-alert/src/react-confirm-alert.css'; // Import css
import { ROLE } from '@/components/constants/AppConstant';
import { PROFILE_KEY } from '@/components/constants/AuthConstant';
import Router from 'next/router';


const Header = dynamic(() => import('../../layout/Header'), {
  ssr: false
})

// const Footer = dynamic(() => import('../../layout/Footer'), {
//   ssr: false
// })

function RootLayout({ Component }) {

  const pathname = usePathname();
  const [show, setShow] = useState(false);
  const [userData, setUserData] = useState({});



  // useEffect(() => {
  //   let authToken = localStorage.getItem('auth_token') || "";
  //   if (authToken) {
  //     setToken(authToken)
  //   } else {
  //     setToken(null);
  //     if (Router.pathname == '/signup')
  //       Router.replace('/signup');
  //     else if (Router.pathname == '/login')
  //       Router.replace('/login');
  //     else if (Router.pathname == '/forgot-password')
  //       Router.replace('/forgot-password');
  //   }
  // }, []);


  const WithSideBar = () => {
    if (pathname.match('/logistics')) {
      return <div className="container-fluid">
        <div className="">
          <LogisticsSidebar />
          <div className="">
            <div className='layout-margin '>
              <Component />
            </div>
          </div>
        </div>
      </div >
    } else {
      return <div className="container-fluid">
        <div className="row flex-nowrap">
          <Sidebar setShow={setShow} show={show} />
          <div className="col px-0">
            <Header setShow={setShow} />
            <div className='layout-margin bg-theme'>
              <Component />
            </div>
          </div>
        </div>
      </div>
    }

  }
  const WithoutSideBar = () => {
    return <Component />
  }
  const getlayoutDesign = () => {

    if (pathname) {
      if (pathname.match('/login') || pathname.match('/signup') || pathname.match('/forgot-password')) {
        return <WithoutSideBar />
      } else {
        return <WithSideBar />
      }
    }

  };

  return (
    <Fragment>
      <Head >
        <title>Whip</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0" />
      </Head>
      <ToastContainer />
      <Provider store={store}>

        {getlayoutDesign()}
      </Provider>
    </Fragment >
  )
}


export default RootLayout;
