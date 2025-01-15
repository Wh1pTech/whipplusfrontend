

import dynamic from 'next/dynamic';
import { Fragment,useEffect,useState } from 'react';
import Head from 'next/head';
import { ToastContainer } from 'react-toastify';
import Sidebar from '../../layout/Sidebar';
import LogisticsSidebar from '../../layout/LogisticsSidebar';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store,persistor } from '../redux/store';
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
import { useRouter } from 'next/router';
import { ROLE } from '@/components/constants/AppConstant';

const Header=dynamic(() => import('../../layout/Header'),{
  ssr: false
})

// const Footer = dynamic(() => import('../../layout/Footer'), {
//   ssr: false
// })
function RootLayout({ Component }) {
  const router=useRouter();
  const [show,setShow]=useState(false);
  const [loading,setLoading]=useState(true);

  useEffect(() => {

    const pathname=router.pathname;

    if (pathname.includes('/login')||pathname.includes('/signup')||pathname.includes('/forgot-password')) {
      setLoading(false);
      return;
    }
    const authToken=localStorage.getItem('auth_token');
    // const profileData=JSON.parse(localStorage.getItem('auth_profile')||"{}");
    // if (profileData.role&&profileData.role!==ROLE.SUPERADMIN) {
    //   if (profileData.role===ROLE.LOGISTICS&&!pathname.includes('/logistics')) {
    //     profile((response,err) => {
    //       if (response) {
    //         localStorage.setItem('auth_profile',JSON.stringify(response.user));
    //         // if (response.user.is_approved === "pending") {
    //         //   router.replace(`/signup/verify`);
    //         // } else {
    //         router.push(`/logistics/menu`);
    //         setLoading(false);
    //         // }
    //       } else {
    //         router.replace('/login');
    //       }
    //     });
    //   } else {
    //     if (authToken) {
    //       profile((response,err) => {
    //         if (response) {
    //           localStorage.setItem('auth_profile',JSON.stringify(response.user));
    //           // if (response.user.role !== ROLE.SUPERADMIN ) {
    //           //   router.replace(`/signup/verify`);
    //           // } else {
    //           router.push(`/logistics/menu`);
    //           setLoading(false);
    //           // }
    //         } else {
    //           router.replace('/login');
    //         }
    //       });
    //     }
    //   }
    // } else {
    //   if (authToken) {
    //     profile((response,err) => {
    //       if (response) {
    //         localStorage.setItem('auth_profile',JSON.stringify(response.user));
    //         if (response.user.role!==ROLE.SUPERADMIN) {
    //           router.push(`/login`);
    //         } else {
    //           setLoading(false);
    //         }
    //       } else {
    //         router.push('/login');
    //       }
    //     });
    //   } else {
    //     setLoading(false);
    //     if (!pathname.match('/login')&&!pathname.match('/signup')&&!pathname.match('/forgot-password'))
    //       router.replace('/login');
    //   }
    // }

    if (authToken) {
      profile((response,err) => {
        if (response) {
          localStorage.setItem('auth_profile',JSON.stringify(response.user));

          if (response?.user?.role==ROLE.LOGISTICS) {
            if (router.pathname.includes('/logistics')) {
              router.replace(router.pathname);
            } else {
              router.replace(`/logistics/menu`);
            }
          }
          else {
            if (router.pathname.match('/')) {
              router.replace("/dashboard");
            } else {
              router.replace(router.pathname);
            }
          }
        } else {
          router.replace('/login');
        }
        setLoading(false);
      });
    }
    else {
      setLoading(false);
      router.replace('/login');
    }
  },[]);

  const WithSideBar=() => {
    if (!loading) {
      if (router.pathname.match('/logistics')) {
        return (
          <div className="container-fluid">
            <div className="">
              <LogisticsSidebar />
              <div className="">
                <div className="layout-margin">
                  <Component />
                </div>
              </div>
            </div>
          </div>
        );
      } else {
        return (
          <div className="container-fluid">
            <div className="row flex-nowrap">
              <Sidebar setShow={setShow} show={show} />
              <div className="col px-0">
                <Header setShow={setShow} />
                <div className="layout-margin bg-theme">
                  <Component />
                </div>
              </div>
            </div>
          </div>
        );
      }
    } else {
      return (
        <div className="container mt-5 d-flex justify-content-center align-items-center">
          <div className="spinner-border text-danger" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      );
    }
  };

  const WithoutSideBar=() => <Component />;

  const getLayoutDesign=() => {
    if (router.pathname.match('/login')||router.pathname.match('/signup')||router.pathname.match('/forgot-password')) {
      return <WithoutSideBar />;
    } else {
      return <WithSideBar />;
    }
  };

  return (
    <Fragment>
      <Head>
        <title>Whip</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0" />
      </Head>
      <ToastContainer />
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          {getLayoutDesign()}
        </PersistGate>
      </Provider>
    </Fragment>
  );
}

export default RootLayout;