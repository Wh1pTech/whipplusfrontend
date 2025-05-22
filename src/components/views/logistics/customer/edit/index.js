
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { ViewLogisticsCustomerAction } from '@/components/actions';
import { CountryOptions } from '@/components/constants/AppConstant';
import ScheltonPageLoading from '@/components/loaders/ScheltonPageLoading';
import { GetState } from 'react-country-state-city';

const CustomerRequest = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [currentUser, setCurrentUser] = useState([]);
    const [stateOptions, setStateOptions] = useState([]);
    const id = router?.query?.id;

    const loadData = (id) => {
        setLoading(true);

        ViewLogisticsCustomerAction(id, (response, err) => {
            if (response) {
                setCurrentUser(response?.data);
                setLoading(false)
            } else {
                setLoading(false);
                console.log(err);
            }
        });
    }

    useEffect(() => {
        if (id) {
            loadData(id);
        }
    }, [id]);

    useEffect(() => {
        if (currentUser && currentUser?.sender_address && currentUser?.sender_address?.country) {
            setLoading(true);
            let option = CountryOptions.find(item => item.value === currentUser?.sender_address?.country);
            GetState(parseInt(option?.id)).then((result) => {
                let states = result.map((item) => {
                    return {
                        value: item.name,
                        label: item.name
                    }
                })
                setStateOptions(states);
                setLoading(false);
            });
        }
    }, [currentUser?.sender_address?.country]);

    return <div className='px-5 mt-4'>
        <button disabled={loading} onClick={() => router.back()} className='btn btn-primary'>Back</button>
        <h2 className='mt-3'>Customers Detail</h2>
        {loading ? <ScheltonPageLoading /> :
            <div className='mt-3'>
                <div className=''>
                    <div className=' d-flex flex-row justify-content-between flex-wrap mb-3'>
                        <div className='d-flex flex-column flex-wrap col-md-5'>
                            <p><strong>Name:- </strong>{currentUser?.name}</p>
                        </div>
                        <div className='d-flex flex-column flex-wrap col-md-5'>
                            <p><strong>Email:- </strong>{currentUser?.email}</p>
                        </div>
                        <div className='d-flex flex-column flex-wrap col-md-5'>
                            <p><strong>Phone number:- </strong>{currentUser?.phone_number}</p>
                        </div>
                        <div className='d-flex flex-column flex-wrap col-md-5'>
                            <p><strong>Date of Birth:- </strong>{currentUser?.dob}</p>
                        </div>
                        <div className='d-flex flex-column flex-wrap col-md-5'>
                            <p><strong>Created at:- </strong>{moment(currentUser?.created_at).format('DD-MM-YYYY H:m:s')}</p>
                        </div>
                    </div>
                    <div className='d-flex flex-row justify-content-between'>
                        <div className=''>
                            <h5 className='mb-3'> Sender  Address</h5>
                            <div className=' d-flex flex-row justify-content-between flex-wrap mb-3'>
                                <div className='d-flex flex-column flex-wrap col-md-5'>
                                    <p><strong>Name:- </strong>{currentUser?.sender_address?.name || "N/A"}</p>
                                </div>
                                <div className='d-flex flex-column flex-wrap col-md-5'>
                                    <p><strong>Email:- </strong>{currentUser?.sender_address?.email || "N/A"}</p>
                                </div>
                                <div className='d-flex flex-column flex-wrap col-md-5'>
                                    <p><strong>Phone number:- </strong>{currentUser?.sender_address?.mobile_number || "N/A"}</p>
                                </div>
                                <div className='d-flex flex-column flex-wrap col-md-5'>
                                    <p><strong>Address 1:- </strong>{currentUser?.sender_address?.street_name || "N/A"}</p>
                                </div>
                                <div className='d-flex flex-column flex-wrap col-md-5'>
                                    <p><strong>Address 2:- </strong>{currentUser?.sender_address?.street_name_2 || "N/A"}</p>
                                </div>
                                <div className='d-flex flex-column flex-wrap col-md-5'>
                                    <p><strong>Area:- </strong>{currentUser?.sender_address?.area || "N/A"}</p>
                                </div>
                                <div className='d-flex flex-column flex-wrap col-md-5'>
                                    <p><strong>City:- </strong>{currentUser?.sender_address?.city || "N/A"}</p>
                                </div>
                                <div className='d-flex flex-column flex-wrap col-md-5'>
                                    <p><strong>Postcode:- </strong>{currentUser?.sender_address?.postcode || "N/A"}</p>
                                </div>
                                <div className='d-flex flex-column flex-wrap col-md-5'>
                                    <p><strong>State:- </strong>{stateOptions?.find(item => item.value === currentUser?.sender_address?.state)?.label || "N/A"}</p>
                                </div>
                                <div className='d-flex flex-column flex-wrap col-md-5'>
                                    <p><strong>Country:- </strong>{CountryOptions?.find(item => item.value === currentUser?.sender_address?.country)?.label || "N/A"}</p>
                                </div>
                            </div>
                        </div>
                        {/* <div className='col-md-5 card p-4'>
                        <div className='d-flex flex-column flex-wrap '>
                            <p><strong>Name:- </strong>{currentUser?.name}</p>
                        </div>
                        <div className='d-flex flex-column flex-wrap '>
                            <p><strong>Email:- </strong>{currentUser?.email}</p>
                        </div>
                        <div className='d-flex flex-column flex-wrap'>
                            <p><strong>Phone number:- </strong>{currentUser?.phone_number}</p>
                        </div>
                        <div className='d-flex flex-column flex-wrap '>
                            <p><strong>Date of Birth:- </strong>{currentUser?.dob}</p>
                        </div>
                        <div className='d-flex flex-column flex-wrap'>
                            <p><strong>Created at:- </strong>{moment(currentUser?.created_at).format('DD-MM-YYYY H:m:s')}</p>
                        </div>
                    </div> */}
                    </div>
                </div>

            </div>
        }
    </div >
}

export default CustomerRequest