import React, { useState, useEffect } from 'react';
import { productAPI } from '../services/api';
import Swal from 'sweetalert2';
import './ProductDataTable.css';
import ProductForm from './ProductForm';

const ProductDataTable = () => {
    const [products, setProducts] = useState([]);
    const [allProducts, setAllProducts] = useState([]); // Store unfiltered products
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [availableCategories, setAvailableCategories] = useState([]);
    const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 10,
        hasNextPage: false,
        hasPrevPage: false
    });

    const fetchProducts = async (page = 1, search = '') => {
        setLoading(true);
        setError(null);
        try {
            const response = await productAPI.getProducts(page, 10, search);
            if (response.success) {
                setAllProducts(response.data);
                setProducts(response.data);
                setPagination(response.pagination);
                
                // Extract unique categories from all products
                const categories = new Set();
                response.data.forEach(product => {
                    if (product.category_names && Array.isArray(product.category_names)) {
                        product.category_names.forEach(cat => categories.add(cat));
                    }
                });
                setAvailableCategories(Array.from(categories).sort());
            }
        } catch (err) {
            setError(err.message || 'Failed to fetch products');
            
            Swal.fire({
                icon: 'error',
                title: 'Error!',
                text: err.message || 'Failed to fetch products',
                confirmButtonColor: '#dc3545'
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    // Apply filters whenever search term or selected categories change
    useEffect(() => {
        applyFilters();
    }, [searchTerm, selectedCategories, allProducts]);

    const applyFilters = () => {
        let filtered = [...allProducts];

        // Filter by search term (product name)
        if (searchTerm.trim()) {
            filtered = filtered.filter(product =>
                product.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Filter by selected categories
        if (selectedCategories.length > 0) {
            filtered = filtered.filter(product => {
                // Check if product has any of the selected categories
                if (!product.category_names || product.category_names.length === 0) {
                    return false;
                }
                return product.category_names.some(cat => 
                    selectedCategories.includes(cat)
                );
            });
        }

        setProducts(filtered);
        
        // Update pagination for filtered results
        setPagination(prev => ({
            ...prev,
            totalItems: filtered.length,
            totalPages: Math.ceil(filtered.length / prev.itemsPerPage),
            currentPage: 1
        }));
    };

    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleCategoryToggle = (category) => {
        setSelectedCategories(prev => {
            if (prev.includes(category)) {
                return prev.filter(cat => cat !== category);
            } else {
                return [...prev, category];
            }
        });
    };

    const handleClearCategories = () => {
        setSelectedCategories([]);
    };

    const handleProductAdded = () => {
        setShowAddModal(false);
        fetchProducts(1, searchTerm);
    };

    const handleDelete = async (productId, productName) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            html: `You are about to delete <strong>"${productName}"</strong>`,
            text: "This action cannot be undone!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc3545',
            cancelButtonColor: '#6c757d',
            confirmButtonText: 'Yes, delete it!',
            cancelButtonText: 'Cancel',
            reverseButtons: true,
            focusCancel: true
        });

        if (!result.isConfirmed) return;

        setDeleteLoading(productId);
        try {
            const response = await productAPI.deleteProduct(productId);
            if (response.success) {
                await Swal.fire({
                    icon: 'success',
                    title: 'Deleted!',
                    text: 'Product has been deleted successfully.',
                    confirmButtonColor: '#28a745',
                    timer: 2000,
                    timerProgressBar: true
                });

                fetchProducts(pagination.currentPage, searchTerm);
            }
        } catch (err) {
            Swal.fire({
                icon: 'error',
                title: 'Error!',
                text: err.message || 'Failed to delete product',
                confirmButtonColor: '#dc3545'
            });
        } finally {
            setDeleteLoading(null);
        }
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.totalPages) {
            setPagination(prev => ({ ...prev, currentPage: newPage }));
        }
    };

    const renderPagination = () => {
        const pages = [];
        const maxVisible = 5;
        let startPage = Math.max(1, pagination.currentPage - Math.floor(maxVisible / 2));
        let endPage = Math.min(pagination.totalPages, startPage + maxVisible - 1);

        if (endPage - startPage < maxVisible - 1) {
            startPage = Math.max(1, endPage - maxVisible + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(
                <button
                    key={i}
                    onClick={() => handlePageChange(i)}
                    className={`page-btn ${pagination.currentPage === i ? 'active' : ''}`}
                    disabled={loading}
                >
                    {i}
                </button>
            );
        }

        return pages;
    };

    const getPaginatedProducts = () => {
        const startIndex = (pagination.currentPage - 1) * pagination.itemsPerPage;
        const endIndex = startIndex + pagination.itemsPerPage;
        return products.slice(startIndex, endIndex);
    };

    const renderCategories = (categoryNames) => {
        if (!categoryNames || categoryNames.length === 0) {
            return <span className="no-category">No Category</span>;
        }

        return (
            <div className="category-tags">
                {categoryNames.map((category, index) => (
                    <span key={index} className="category-tag">
                        {category}
                    </span>
                ))}
            </div>
        );
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (!event.target.closest('.category-filter-container')) {
                setShowCategoryDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="datatable-container">
            <div className="datatable-header">
                <h2>Products List</h2>
                <div className="header-actions">
                    <input
                        type="text"
                        placeholder="Search by product name..."
                        value={searchTerm}
                        onChange={handleSearch}
                        className="search-input"
                    />
                    
                    {/* Category Filter Dropdown */}
                    <div className="category-filter-container">
                        <button 
                            className="category-filter-btn"
                            onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                        >
                            <span className="filter-icon">🏷️</span>
                            Filter by Category
                            {selectedCategories.length > 0 && (
                                <span className="filter-count">{selectedCategories.length}</span>
                            )}
                        </button>
                        
                        {showCategoryDropdown && (
                            <div className="category-dropdown">
                                <div className="dropdown-header">
                                    <span>Select Categories</span>
                                    {selectedCategories.length > 0 && (
                                        <button 
                                            className="clear-btn"
                                            onClick={handleClearCategories}
                                        >
                                            Clear All
                                        </button>
                                    )}
                                </div>
                                <div className="category-options">
                                    {availableCategories.length === 0 ? (
                                        <div className="no-categories">No categories available</div>
                                    ) : (
                                        availableCategories.map(category => (
                                            <label key={category} className="category-option">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedCategories.includes(category)}
                                                    onChange={() => handleCategoryToggle(category)}
                                                />
                                                <span>{category}</span>
                                            </label>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <button 
                        className="btn-add-product"
                        onClick={() => setShowAddModal(true)}
                    >
                        <span className="plus-icon">+</span>
                        Add Product
                    </button>
                </div>
            </div>

            {/* Active Filters Display */}
            {(searchTerm || selectedCategories.length > 0) && (
                <div className="active-filters">
                    <span className="filter-label">Active Filters:</span>
                    {searchTerm && (
                        <span className="filter-chip">
                            Name: "{searchTerm}"
                            <button onClick={() => setSearchTerm('')}>×</button>
                        </span>
                    )}
                    {selectedCategories.map(cat => (
                        <span key={cat} className="filter-chip">
                            {cat}
                            <button onClick={() => handleCategoryToggle(cat)}>×</button>
                        </span>
                    ))}
                </div>
            )}

            {error && <div className="error-message">{error}</div>}

            <div className="table-wrapper">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Product Name</th>
                            <th>Categories</th>
                            <th>Added On</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="4" className="loading-cell">
                                    <div className="spinner"></div>
                                    Loading...
                                </td>
                            </tr>
                        ) : getPaginatedProducts().length === 0 ? (
                            <tr>
                                <td colSpan="4" className="no-data-cell">
                                    {searchTerm || selectedCategories.length > 0 
                                        ? 'No products match your filters'
                                        : 'No products found'}
                                </td>
                            </tr>
                        ) : (
                            getPaginatedProducts().map((product) => (
                                <tr key={product.id}>
                                    <td className="product-name-cell">
                                        <strong>{product.name}</strong>
                                        {product.description && (
                                            <div className="product-description">
                                                {product.description}
                                            </div>
                                        )}
                                    </td>
                                    <td>{renderCategories(product.category_names)}</td>
                                    <td>{formatDate(product.created_at)}</td>
                                    <td>
                                        <button
                                            onClick={() => handleDelete(product.id, product.name)}
                                            disabled={deleteLoading === product.id}
                                            className="delete-btn"
                                        >
                                            {deleteLoading === product.id ? (
                                                <>
                                                    <span className="btn-spinner"></span>
                                                    Deleting...
                                                </>
                                            ) : (
                                                'Delete'
                                            )}
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {pagination.totalPages > 1 && (
                <div className="pagination-container">
                    <div className="pagination-info">
                        Showing {getPaginatedProducts().length} of {products.length} products
                    </div>
                    <div className="pagination-controls">
                        <button
                            onClick={() => handlePageChange(pagination.currentPage - 1)}
                            disabled={pagination.currentPage === 1 || loading}
                            className="page-btn nav-btn"
                        >
                            Previous
                        </button>
                        
                        {renderPagination()}
                        
                        <button
                            onClick={() => handlePageChange(pagination.currentPage + 1)}
                            disabled={pagination.currentPage === pagination.totalPages || loading}
                            className="page-btn nav-btn"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}

            {/* Add Product Modal */}
            {showAddModal && (
                <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <button 
                            className="modal-close"
                            onClick={() => setShowAddModal(false)}
                        >
                            &times;
                        </button>
                        <ProductForm onSuccess={handleProductAdded} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductDataTable;