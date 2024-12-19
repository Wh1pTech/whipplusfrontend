

import dynamic from 'next/dynamic';
import { Fragment, useEffect, useState } from 'react';
import Head from 'next/head';
import { ToastContainer } from 'react-toastify';
import Sidebar from '../../layout/Sidebar';
import LogisticsSidebar from '../../layout/LogisticsSidebar';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from '../redux/store';
import 'react-phone-input-2/lib/style.css'
import { usePathname } from 'next/navigation';
import 'react-toastify/dist/ReactToastify.css';
import 'react-bootstrap-table-next/dist/react-bootstrap-table2.min.css';
import 'react-bootstrap-table2-paginator/dist/react-bootstrap-table2-paginator.min.css';
import 'rsuite/DateRangePicker/styles/index.css';
import 'rsuite/DatePicker/styles/index.css';
import 'ckeditor5/ckeditor5.css';
import 'react-confirm-alert/src/react-confirm-alert.css'; // Import css
import { profile } from '@/components/actions';
import Router from 'next/router';
import { ROLE } from '@/components/constants/AppConstant';

const Header = dynamic(() => import('../../layout/Header'), {
  ssr: false
})

// const Footer = dynamic(() => import('../../layout/Footer'), {
//   ssr: false
// })

function RootLayout({ Component }) {

  const pathname = usePathname();
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (pathname?.includes('/login') || pathname?.includes('/signup') || pathname?.includes('/forgot-password')) {
      setLoading(false);
      return;
    }
    let authToken = localStorage.getItem('auth_token');
    let profileData = JSON.parse(localStorage.getItem('auth_profile') || "{}");

    if (profileData.role && profileData.role != ROLE.SUPERADMIN) {
      if (profileData?.role == ROLE.LOGISTICS && !Router.pathname.includes('/logistics')) {
        profile((response, err) => {
          if (response) {
            localStorage.setItem('auth_profile', JSON.stringify(response?.user));
            if (response?.user?.is_approved == "pending") {
              Router.replace(`/signup/verify`);
            } else {
              Router.replace(`/logistics/menu`);
              setLoading(false);
            }
          } else {
            Router.replace('/login');

          }
        });

      } else {
        if (authToken) {
          profile((response, err) => {
            if (response) {
              localStorage.setItem('auth_profile', JSON.stringify(response?.user));
              if (response?.user?.role != ROLE.SUPERADMIN && response?.user?.is_approved == "pending") {
                Router.replace(`/signup/verify`);
              } else {
                setLoading(false);
              }

            } else {
              Router.replace('/login');
            }
          });
        }
      }
    } else {
      if (authToken) {
        profile((response, err) => {
          if (response) {
            localStorage.setItem('auth_profile', JSON.stringify(response?.user));
            if (response?.user?.role != ROLE.SUPERADMIN && response?.user?.is_approved == "pending") {
              Router.replace(`/login`);
            } else {
              setLoading(false);
            }
          } else {
            Router.replace('/login');
          }
        });
      } else {
        setLoading(false);
        if (!pathname.match('/login') && !pathname.match('/signup') && !pathname.match('/forgot-password'))
          Router.replace('/login');
      }
    }

  }, []);


  const WithSideBar = () => {

    if (!loading) {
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
    } else {

      return <div className="container mt-5 d-flex justify-content-center align-items-center ">
        <div className="spinner-border text-danger" role="status">
          <span className="visually-hidden">Loading...</span>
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
        <PersistGate loading={null} persistor={persistor}>
          {getlayoutDesign()}
        </PersistGate>
      </Provider>
    </Fragment >
  )
}


export default RootLayout;
