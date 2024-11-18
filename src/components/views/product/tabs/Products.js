

function Products() {

  
  const columns=[
    { dataField: 'image',text: 'Product Image' },
    { dataField: 'title',text: 'Name' },
    { dataField: 'products',text: 'Products' },
    {
        dataField: null,text: 'Action'
        ,formatter: (cellContent,row) => {
            return (
                <div className=' '>
                    <button className="btn btn-primary" onClick={() => {

                        if (row.parent_id)
                            Router.push(`/product/Add?type=category&id=${row.id}&title=${row.title}&parent_id=${row.parent_id}`);
                        else
                            Router.push(`/product/Add?type=category&id=${row.id}&title=${row.title}`);
                    }}>Edit</button>
                    <button className="btn btn-danger m-3" onClick={() => {

                        deleteCategory(row.id,(response,err) => {
                            if (response) {

                                loadCategories({ perPage: sizePerPage,page: page });
                            } else {
                                console.log(err);
                            }
                        });
                    }}>Delete</button>
                </div>
            );
        }
    }
];


  return (
    <div>
      <h1>Products</h1>
    </div>
  );
}
export default Products;