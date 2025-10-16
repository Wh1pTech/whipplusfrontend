import React, { useEffect, useState } from "react";
import BootstrapTable from 'react-bootstrap-table-next';
import paginationFactory from 'react-bootstrap-table2-paginator';
import filterFactory, { selectFilter } from 'react-bootstrap-table2-filter';
import { 
    getColdChainRatesAction, 
    deleteColdChainRateAction,
} from "@/components/actions/DocumentActions";
import Router from "next/router";
import { confirmAlert } from "react-confirm-alert";
import { useSelector } from "react-redux";
import UserRolePermission from "@/components/commons/UserRolePermission";
import { toast } from "react-toastify";

function ColdChainWeightTab() {
  const token = localStorage.getItem('auth_token');
  const [loading, setLoading] = useState(true);
  const [rates, setRates] = useState([]);
  const user = useSelector(state => state.data.user);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [sizePerPage, setSizePerPage] = useState(10);

  useEffect(() => {
    if (token) {
      loadData({ page: 1, per_page: 10 });
    }
  }, [token]);

  const columns = [
    {
      text: 'Max Weight (kg)',
      dataField: 'max_weight',
      formatter: (cell, row) => {
        return `${row.max_weight} kg`;
      },
      sort: true,
    },
    {
      text: 'KV Rate (RM)',
      dataField: 'rate_kv',
      formatter: (cell, row) => {
        return `RM ${row.rate_kv}`;
      },
      sort: true,
    },
    {
      text: 'Non-KV Rate (RM)',
      dataField: 'rate_nkv',
      formatter: (cell, row) => {
        return `RM ${row.rate_nkv}`;
      },
      sort: true,
    },
    {
      dataField: 'actions',
      text: 'Actions',
      isDummyField: true,
      csvExport: false,
      formatter: (cell, row) => {
        return <>
          <div className="d-flex gap-2">
            {UserRolePermission(user) && <>
              <button 
                onClick={() => Router.push(`/logistics/settings/cold-chain-rate/${row.id}/edit`)} 
                className="btn px-3 btn-white text-dark text-white bg-primary"
                title="Edit Rate"
              >
                <i className="bi bi-pencil"></i>
              </button>
              <button 
                onClick={() => { deleteColdChainRate(row.id); }} 
                className="btn px-2 btn-white text-dark text-white bg-danger"
                title="Delete Rate"
              >
                <i className="bi bi-trash"></i>
              </button>
            </>}
            <button 
              onClick={() => {
                Router.push(`/logistics/settings/cold-chain-rate/${row.id}/view`);
              }} 
              className="btn px-2 btn-white text-dark text-white bg-info"
              title="View Details"
            >
              <i className="bi bi-eye"></i>
            </button>
          </div>
        </>
      },
    },
  ];

  const deleteColdChainRate = (id) => {
    confirmAlert({
      title: 'Cold Chain Rate',
      message: 'Are you sure you want to delete this Cold Chain Rate?',
      buttons: [
        {
          label: 'Yes',
          onClick: () =>
            deleteColdChainRateAction(id, (response, err) => {
              if (response) {
                loadData({ page: 1, per_page: 10 });
              } else {
                toast.error(err?.response?.data?.message);
                setLoading(false);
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
    const params = { ...data };
    
    getColdChainRatesAction(params, (response, err) => {
      if (response) {
        setRates(response?.data?.rates || []);
        setTotal(response?.data?.pagination?.total || 0);
        setLoading(false);
      } else {
        toast.error(err?.response?.data?.message);
        setLoading(false);
        setRates([]);
        setTotal(0);
      }
    });
  }

  const onTableChange = (type, newState) => {
    if (Number(newState.page) === 0) {
      newState.page = Number(newState.page) + 1;
    }
    setPage(newState.page);
    setSizePerPage(newState.sizePerPage);
    let data = { ...newState };
    data.per_page = newState.sizePerPage;
    delete data.data;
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
      <div className="d-flex flex-row align-items-center justify-content-between">
        <div>
          <h3 className="fs-18">Cold Chain Rate of Ranges</h3>
        </div>
        <div className="d-flex gap-2">
          {UserRolePermission(user) && (
            <button 
              className="btn btn-primary p-2 px-3 fs-14 fw-semibold" 
              onClick={() => Router.push('/logistics/settings/cold-chain-rate/create')}
            >
              <i className="bi bi-plus-lg me-2"></i>Add Rate
            </button>
          )}
        </div>
      </div>
      <hr className="py-2" />

   

 
      <div className="body table-responsive user-table p-2" style={{ overflowX: 'unset' }}>
        <BootstrapTable bootstrap4={true}
          keyField='id'
          loading={loading}
          data={rates}
          columns={columns}
          noDataIndication={() => <p className="fw-bold fs-22 mb-0">No cold chain rates found</p>}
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

export default ColdChainWeightTab;
