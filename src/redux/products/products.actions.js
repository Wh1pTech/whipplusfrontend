import { 
    setLoading, 
    setProducts, 
    setError, 
    addProduct, 
    updateProduct, 
    deleteProduct 
} from './products.slice';
import { 
    ViewProductsAction, 
    CreateProductAction, 
    UpdateProductAction, 
    DeleteProductAction 
} from '../../components/actions/ProductsActions';

// Async thunk for fetching products
export const fetchProducts = (params = {}) => async (dispatch) => {
    console.log('🚀 fetchProducts action called with params:', params);
    console.log('📤 Dispatching setLoading(true)');
    dispatch(setLoading(true));
    
    console.log('🌐 Calling ViewProductsAction with params:', params);
    ViewProductsAction(params, (data, error) => {
        console.log('📥 ViewProductsAction callback received:', { 
            hasData: !!data, 
            hasError: !!error,
            dataKeys: data ? Object.keys(data) : null,
            errorMessage: error?.message
        });
        
        if (data) {
            console.log('✅ Dispatching setProducts with data:', data);
            dispatch(setProducts(data));
        } else {
            console.log('❌ Dispatching setError:', error?.message || 'Failed to fetch products');
            dispatch(setError(error?.message || 'Failed to fetch products'));
        }
    });
};

// Async thunk for creating a product
export const createProduct = (payload, file) => async (dispatch) => {
    try {
        dispatch(setLoading(true));
        
        CreateProductAction(payload, file, (data, error) => {
            if (data) {
                dispatch(addProduct(data.product));
                dispatch(setLoading(false));
            } else {
                dispatch(setError(error?.message || 'Failed to create product'));
            }
        });
    } catch (error) {
        dispatch(setError(error.message));
    }
};

// Async thunk for updating a product
export const updateProductAction = (payload, file) => async (dispatch) => {
    try {
        dispatch(setLoading(true));
        
        UpdateProductAction(payload, file, (data, error) => {
            if (data) {
                dispatch(updateProduct(data.product));
                dispatch(setLoading(false));
            } else {
                dispatch(setError(error?.message || 'Failed to update product'));
            }
        });
    } catch (error) {
        dispatch(setError(error.message));
    }
};

// Async thunk for deleting a product
export const deleteProductAction = (id) => async (dispatch) => {
    try {
        dispatch(setLoading(true));
        
        DeleteProductAction(id, (data, error) => {
            if (data) {
                dispatch(deleteProduct(id));
                dispatch(setLoading(false));
            } else {
                dispatch(setError(error?.message || 'Failed to delete product'));
            }
        });
    } catch (error) {
        dispatch(setError(error.message));
    }
};
