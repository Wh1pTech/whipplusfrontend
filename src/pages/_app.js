import dynamic from 'next/dynamic';
import { Fragment, useEffect, useState, useCallback } from 'react';
import Head from 'next/head';
import { ToastContainer } from 'react-toastify';
import Sidebar from '../../layout/Sidebar';
import LogisticsSidebar from '../../layout/LogisticsSidebar';
import { Provider, useSelector } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from '../redux/store';
import 'react-phone-input-2/lib/style.css'
import 'react-toastify/dist/ReactToastify.css';
import 'react-bootstrap-table-next/dist/react-bootstrap-table2.min.css';
import 'react-bootstrap-table2-paginator/dist/react-bootstrap-table2-paginator.min.css';
import 'rsuite/DateRangePicker/styles/index.css';
import 'rsuite/DatePicker/styles/index.css';
import 'ckeditor5/ckeditor5.css';
import 'react-confirm-alert/src/react-confirm-alert.css'; // Import css
import '@/styles/globals.css';
import '@/components/views/logistics/customer/logistics-customers-all.css';
import '@/components/views/logistics/customer/logistics-customer-view.css';
import '@/components/views/transactions/logistics-transaction.css';
import '@/components/views/report/logistics-report.css';
import '@/components/views/transactions/logistics-transaction-detail.css';
import { profile } from '@/components/actions';
import { GoogleOAuthProvider } from '@react-oauth/google'
import { useRouter } from 'next/router';
import { ROLE } from '@/components/constants/AppConstant';
import { useDispatch } from 'react-redux';
import { setUser } from '../redux/auth/user.slice';
import ScheltonPageLoading from '@/components/loaders/ScheltonPageLoading';
import AttendanceQRModal from '@/components/modals/AttendanceQRModal';
import can from '@/components/store/can';
import { getAttendanceStatus } from '@/components/actions/AttendanceActions';

const Header = dynamic(() => import('../../layout/Header'), {
  ssr: false
})

// const Footer = dynamic(() => import('../../layout/Footer'), {
//   ssr: false
// })


// Separate component to use hooks inside Provider
function AppContent({ Component, pageProps }) {
  const dispatch = useDispatch();
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [showQRModal, setShowQRModal] = useState(false);
  const user = useSelector(state => state.data.user);
  const authToken = localStorage.getItem('auth_token');

  useEffect(() => {
    setLoading(true);
    const pathname = router.pathname;
    if (!pathname) {
      setLoading(false);
      return;
    }
    if (pathname.includes('/login') || pathname.includes('/signup') || pathname.includes('/forgot-password') || pathname.includes('/reset-password') || pathname.includes('/logistics/branch/request')||pathname.includes('/auto-login') || pathname.includes('/ninjavan/auth/')) {
      setLoading(false);
      return;
    }

    

    if (authToken && pathname && user?.id) {
      profile(async (response, err) => {
        if (response) {
          dispatch(setUser({ ...response?.user, token: response?.token, branch: response?.branch, google2fa_auth: response?.google2fa_auth }));
          setUserData({ ...response?.user, token: response?.token, branch: response?.branch });

          localStorage.setItem('auth_profile', JSON.stringify(response.user));
          localStorage.setItem('permissions', JSON.stringify(response?.permissions));

          if (response?.user?.steps < 6) {

            await router.replace('/signup/verify');
            setLoading(false);
            return;
          }
          // For logistics users
          if (response?.user?.role === ROLE.LOGISTICS && !pathname.includes('/logistics')) {
            // Only redirect if not already on a logistics page

            await router.replace('/logistics/menu');
            setLoading(false);

          }
          else {
            // Only redirect if on root path
            if (pathname === '/') {

              await router.replace('/dashboard');
              setLoading(false);
            }
          }
          setLoading(false);

        } else {
          // Only redirect to login if auth check fails

          await router.replace('/login');
          setLoading(false);
        }
        setLoading(false);
      });

    } else if (pathname) {
      // Only redirect to login if not already on an auth page
      if (!pathname.includes('/login') && !pathname.includes('/signup') && !pathname.includes('/forgot-password') && !pathname.includes('/reset-password') && !pathname.includes('/auto-login') && !pathname.includes('/ninjavan/auth/')) {
        router.replace('/login');
        setLoading(false);
        return;
      }

    }
    setLoading(false);
  }, [authToken]);

  // Check if user should see QR code modal on any page (global check)
  // Only show once per login session
  useEffect(() => {
    // Don't show on auth pages
    if (router.pathname.includes('/login') || router.pathname.includes('/signup') || 
        router.pathname.includes('/forgot-password') || router.pathname.includes('/reset-password') || 
        router.pathname.includes('/logistics/branch/request') || router.pathname.includes('/auto-login') || 
        router.pathname.includes('/ninjavan/auth/')) {
      setShowQRModal(false);
      return;
    }

    // Only check if user is logged in and modal is not already shown
    if (!user || !authToken || showQRModal || loading) return;

    // Check if QR modal has already been shown in this session
    const qrModalShown = sessionStorage.getItem('qr_modal_shown');
    if (qrModalShown === 'true') {
      return; // Don't show again in this session
    }

    // Wait a bit for permissions to be set in localStorage
    const checkQRCodeEligibility = setTimeout(() => {
      try {
        const hasAccessAttendance = can('access', 'access attendance');
        const hasViewBranchAttendance = can('access', 'view branch attendance');
        const hasSwitchAttendance = can('access', 'switch attendance on off');
        const branchAttendanceEnabled = user?.branch?.attendance_enabled ?? true;
        const isAdminUser = hasSwitchAttendance && hasViewBranchAttendance;
        
        if (hasAccessAttendance && user?.branch_id && branchAttendanceEnabled && !isAdminUser) {
          // Check if user is already signed in - if yes, don't show the modal
          getAttendanceStatus((response, err) => {
            if (response && response.success) {
              const attendanceData = response.data;
              const isSignedIn = attendanceData?.is_signed_in || false;
              
              // Only show QR modal if user is NOT already signed in
              if (!isSignedIn) {
                setShowQRModal(true);
                sessionStorage.setItem('qr_modal_shown', 'true'); // Mark as shown
              }
            } else {
              // If status check fails, still show the modal (let the modal handle it)
              setShowQRModal(true);
              sessionStorage.setItem('qr_modal_shown', 'true'); // Mark as shown
            }
          });
        }
      } catch (error) {
        console.error('Error checking QR code eligibility:', error);
      }
    }, 500); // Slightly longer delay to ensure permissions are loaded
    
    return () => clearTimeout(checkQRCodeEligibility);
  }, [user, authToken, router.pathname, showQRModal, loading]);


  const WithSideBar = useCallback(() => {
    if (loading || !user) {
      return (
        <div className="container- mt-5 d-flex justify-content-center align-items-center">
          {/* <div className="spinner-border text-danger" role="status">
            <span className="visually-hidden">Loading...</span>
          </div> */}
          <ScheltonPageLoading />
        </div>
      );
    }


    if (user.role === ROLE.LOGISTICS) {
      return (
        <div className="container-fluid">
          <div className="">
            <LogisticsSidebar userData={userData} />
            <div className="">
              <div className="layout-margin">
                <Component />
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="container-fluid">
        <div className="row flex-nowrap">
          <Sidebar setShow={setShow} show={show} userData={userData} />
          <div className="col px-0" style={{ overflow: 'hidden' }}>
            <Header setShow={setShow} userData={userData} />
            <div className="layout-margin bg-theme">
              <Component />
            </div>
          </div>
        </div>
      </div>
    );
  }, [router.pathname, user, loading])

  if (router.pathname.includes('/login') || router.pathname.includes('/signup') || router.pathname.includes('/forgot-password') || router.pathname.includes('/reset-password') || router.pathname.includes('/logistics/branch/request')||router.pathname.includes('/auto-login') || router.pathname.includes('/ninjavan/auth/')) {
    return (
      <>
        <Component />
        <AttendanceQRModal 
          show={showQRModal} 
          onClose={() => setShowQRModal(false)} 
        />
      </>
    );
  }
  return (
    <>
      <WithSideBar />
      <AttendanceQRModal 
        show={showQRModal} 
        onClose={() => setShowQRModal(false)} 
      />
    </>
  );
}

function RootLayout({ Component, pageProps }) {
  return (
    <Fragment>
      <Head>
        <title>Whip</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0" />
      </Head>
      <ToastContainer />
      <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ""}>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <AppContent Component={Component} pageProps={pageProps} />
          </PersistGate>
        </Provider>
      </GoogleOAuthProvider>
    </Fragment>
  );
}

export default RootLayout;