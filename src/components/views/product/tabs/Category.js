import React,{ useEffect,useState } from 'react';
import 'react-bootstrap-table-next/dist/react-bootstrap-table2.min.css';
import paginationFactory from 'react-bootstrap-table2-paginator';
import BootstrapTable from 'react-bootstrap-table-next';
import { getCategories } from '@/components/actions/CategoryActions';


function Category() {
    const [categories,setCategories]=useState([]);
    const [page,setPage]=useState(1);
    const [sizePerPage,setSizePerPage]=useState(1);
    const [total,setTotal]=useState(0);

    const columns=[
        { dataField: 'id',text: 'ID' },
        { dataField: 'title',text: 'Name' },
        { dataField: 'products',text: 'Products' },
    ];
    function loadCategories(params) {
        getCategories(params,(response,err) => {
            if (response) {
                console.log(response);
                setCategories(response?.categories);
            } else {
                console.log(err);
            }
        });
    }


    useEffect(() => {
        loadCategories({ perPage: sizePerPage,page: page });
    },[]);
    const pageListRenderer=({ pages,onPageChange }) => {
        let pageWithoutIndication=pages.filter(p => typeof p.page!=='string');

        const currentPage=pages.find(p => p?.active)?.page;
        const totalPages=pageWithoutIndication.length;

        const renderPages=() => {
            if (totalPages>3) {
                pageWithoutIndication.splice(Math.floor(pageWithoutIndication.length/2),0,{
                    page: null,active: false,disabled: true,title: '...'
                });
            }

            return pageWithoutIndication.map((p,index) => (
                <button
                    key={index}
                    style={{
                        backgroundColor: p?.active? '#FFD6DF':'',
                    }}
                    className={`btn ${p?.active? 'text-danger':'btn-outline-danger border border-white text-black'}`}
                    onClick={() => onPageChange(p.page)}
                    disabled={p.disabled}
                >
                    {p.title}
                </button>
            ));



        };

        return (
            <table>
                <tbody>
                    <tr className="d-flex justify-content-between p-2  align-items-center ">
                        <td>
                            <button
                                className="btn btn-white d-flex justify-content-center align-items-center gap-3 border"
                                onClick={() => {
                                    let num=pages.find(p => p?.active).page;
                                    if (num>1) onPageChange(num-1);
                                }}
                                disabled={currentPage===1}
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
                                    let num=pages.find(p => p.active).page;
                                    if (num<totalPages) onPageChange(num+1);
                                }}
                                disabled={currentPage===totalPages}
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


    const options={
        pageListRenderer,
        hideSizePerPage: true,
        page: page,
        sizePerPage: sizePerPage,
        totalSize: total,
        // sizePerPageList: [{ text: '5',value: 5 }],
    };

    // const categories=[
    //     { id: 1,name: 'Category 1',products: 0 },
    //     { id: 2,name: 'Category 2',products: 0 },
    //     { id: 3,name: 'Category 3',products: 0 },
    //     { id: 4,name: 'Category 4',products: 0 },
    //     { id: 5,name: 'Category 5',products: 0 },
    //     { id: 6,name: 'Category 6',products: 0 },
    //     { id: 7,name: 'Category 7',products: 0 },
    //     { id: 8,name: 'Category 8',products: 0 },
    //     { id: 9,name: 'Category 9',products: 0 },
    //     { id: 10,name: 'Category 10',products: 0 },
    //     { id: 11,name: 'Category 11',products: 0 },
    //     { id: 12,name: 'Category 12',products: 0 },
    //     { id: 13,name: 'Category 13',products: 0 },
    //     { id: 14,name: 'Category 14',products: 0 },
    //     { id: 15,name: 'Category 15',products: 0 },
    //     { id: 16,name: 'Category 16',products: 0 },
    //     { id: 17,name: 'Category 17',products: 0 },
    //     { id: 18,name: 'Category 18',products: 0 },
    // ];
    const onTableChange=(type,newState) => {
        if (Number(newState.page)===0) {
            newState.page=Number(newState.page)+1
        }
        setPage(newState.page);
        setSizePerPage(newState.sizePerPage);
        let data={ ...newState };
        data.perPage=newState.sizePerPage;
        delete data.data;
        setTableState(data);
    }


    return (
        <div>
            <h1>Category</h1>
            <BootstrapTable
                keyField="id"
                data={categories}
                columns={columns}
                pagination={paginationFactory(options)}
        
            />
        </div>
    );
}

export default Category;
