
import React, { useEffect, useRef, useState } from "react";
import { getBillingAction, UpdateUserBillingAction } from "@/components/actions";
import BootstrapTable from 'react-bootstrap-table-next';
import paginationFactory from 'react-bootstrap-table2-paginator';
import filterFactory, { textFilter, selectFilter } from 'react-bootstrap-table2-filter';
import overlayFactory from 'react-bootstrap-table2-overlay';
import { deleteShippingRatesAction, getShippingRatesAction } from "@/components/actions/DocumentActions";
import Router from "next/router";
import { confirmAlert } from "react-confirm-alert";
import { locationsOption, partnerTypeOptions, shippingTypeOptions } from "@/components/constants/AppConstant";
import { useSelector } from "react-redux";
import UserRolePermission from "@/components/commons/UserRolePermission";
import { CountryOptions } from "@/components/constants/AppConstant";
function ShippingTab() {
  const token = localStorage.getItem('auth_token');
  const [loading, setLoading] = useState(true);
  const [properties, setProperties] = useState([]);
  const user = useSelector(state => state.data.user);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [sizePerPage, setSizePerPage] = useState(10);
  const [tableState, setTableState] = useState();
  useEffect(() => {
    if (token) {
      loadData({ page: 1, per_page: 10 });
    }
  }, [token]);

  const columns = [
    {
      text: "Country",
      dataField: 'country',
      formatter: (cell, row) => {
        return CountryOptions.find(item => item.value == row.country)?.label
      },
    },
    // {
    //   dataField: 'id',
    //   text: '#',
    //   sort: true,    
    // },
    {
      text: 'Name',
      dataField: 'name',
      formatter: (cell, row) => {
        return locationsOption.find(item => item.value == row.name)?.label
      },
      // sort: true,
    },
    {
      text: 'Shipping Type',
      dataField: 'type',
      formatter: (cell, row) => {
        return shippingTypeOptions.find(item => item.value == row.type)?.label
      },
      // sort: true,
    },
    {
      text: 'Partner Type',
      dataField: 'partner_type',
      formatter: (cell, row) => {
        return partnerTypeOptions.find(item => item.value == row.partner_type)?.label
      },
    },
    // {
    //   text: 'Weight From',
    //   dataField: 'from_weight',
    //   // sort: true,
    // },
    // {
    //   text: 'Weight To',
    //   dataField: 'to_weight',
    //   // sort: true,
    // },
    // {
    //   dataField: 'price',
    //   text: 'Price',
    //   // sort: true,
    // },
    {
      dataField: 'actions',
      text: 'Actions',
      isDummyField: true,
      csvExport: false,
      formatter: (cell, row) => {
        return <>
          <div className=" d-flex gap-2">
            {UserRolePermission(user) && <><button onClick={() => Router.push(`/logistics/settings/shipping-price/${row.id}`)} className="btn px-3 btn-white text-dark text-white bg-primary">Edit</button>
              <button onClick={() => { deletePostCode(row.id); }} className="btn px-2 btn-white text-dark text-white bg-primary">Delete</button>
            </>}
            <button onClick={() => {
              Router.push(`/logistics/settings/shipping-price/${row.id}/view`);
            }} className="btn px-2 btn-white text-dark text-white bg-primary">
              <i className="bi bi-eye"></i>
            </button>
          </div>
        </>
      },
    },
  ];




  const deletePostCode = (id) => {
    confirmAlert({
      title: 'Shipping Rate',
      message: 'Are you sure. You want to delete this Shipping Rate.',
      buttons: [
        {
          label: 'Yes',
          onClick: () =>
            deleteShippingRatesAction(id, (response, err) => {
              if (response) {
                loadData({ page: 1, per_page: 10 });
              } else {
                console.log(err);
              }
            })
        },
        {
          label: 'No',
          onClick: () => { }
        }
      ]
    });
  }

  const loadData = (data) => {
    setLoading(true);
    getShippingRatesAction(data, (response, err) => {
      if (response) {
        setProperties(response?.data);
        setTotal(response?.pagination?.total);
        setLoading(false)
      } else {
        console.log(err);
      }
    });

  }

  const onTableChange = (type, newState) => {
    if (Number(newState.page) === 0) {
      newState.page = Number(newState.page) + 1
    }
    setPage(newState.page);
    setSizePerPage(newState.sizePerPage);
    let data = { ...newState };
    data.per_page = newState.sizePerPage;
    delete data.data;
    setTableState(data);
    loadData(data);
  }
  const pageListRenderer = ({ pages, onPageChange }) => {
    let pageWithoutIndication = pages.filter(p => typeof p.page !== 'string');

    const currentPage = pages.find(p => p?.active)?.page;
    const totalPages = Math.ceil(total / sizePerPage);
    const renderPages = () => {
      if (totalPages > 3) {
        pageWithoutIndication.splice(Math.floor(pageWithoutIndication?.length / 2), 0, {
          page: null, active: false, disabled: true, title: '...'
        });
      }

      return pageWithoutIndication?.map((p, index) => (
        <button
          key={index}
          style={{
            backgroundColor: p?.active ? '#FFD6DF' : '',
          }}
          className={`btn ${p?.active ? 'text-danger' : 'btn-outline-danger border border-white text-black'}`}
          onClick={() => onPageChange(p.page)}
          disabled={p.disabled}
        >
          {p.title}
        </button>
      ));



    };



    return (
      <table className='' >
        <tbody>
          <tr className="d-flex justify-content-between p-2  align-items-center ">
            <td>
              <button
                className="btn btn-white d-flex justify-content-center align-items-center gap-3 border"
                onClick={() => {
                  let num = pages.find(p => p?.active).page;
                  if (num > 1) onPageChange(num - 1);
                }}
                disabled={currentPage === 1}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12.8332 6.99935H1.1665M1.1665 6.99935L6.99984 12.8327M1.1665 6.99935L6.99984 1.16602" stroke="#344054" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Previous
              </button>
            </td>
            <td>
              <div className="mx-3">
                {renderPages()}
              </div>
            </td>
            <td>
              <button
                className="btn btn-white d-flex justify-content-center align-items-center gap-3 border"
                onClick={() => {
                  let num = pages.find(p => p.active).page;
                  if (num < totalPages) onPageChange(num + 1);
                }}
                disabled={currentPage === totalPages}
              >
                Next
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1.16699 6.99935H12.8337M12.8337 6.99935L7.00033 1.16602M12.8337 6.99935L7.00033 12.8327" stroke="#344054" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    );
  };



  return (
    <div>
      <div className="d-flex flex-row align-items-center">
        <div>
          <h3 className="fs-18">Rate of ranges </h3>
        </div>
        {UserRolePermission(user) && <div className="ms-auto">
          <button className="btn btn- border bg-white p-2 px-3 fs-14 fw-semibold" onClick={() => Router.push('/logistics/settings/shipping-price')}><i className="bi bi-plus-lg me-2"></i>Add</button>
        </div>}
      </div>
      <hr className="py-2" />
      <div className="body table-responsive user-table p-2" style={{ overflowX: 'unset' }}>
        <BootstrapTable bootstrap4={true}
          keyField='id'
          loading={loading}
          data={properties}
          columns={columns}
          noDataIndication={() => <p className="fw-bold fs-22 mb-0">No data found</p>}
          headerWrapperClasses="thead-light"
          pagination={paginationFactory({
            pageListRenderer,
            page,
            sizePerPage,
            totalSize: total,
            withFirstAndLast: true,
            alwaysShowAllBtns: true
          })}
          filter={filterFactory()}
          filterPosition="top"
          defaultSorted={[{ dataField: 'created_at', order: 'desc' }]}
          // overlay={overlayFactory()}
          onTableChange={onTableChange}
          remote={{
            filter: true,
            pagination: true,
            sort: true,
            cellEdit: false
          }}
        />
      </div>
    </div>
  );
}

export default ShippingTab;