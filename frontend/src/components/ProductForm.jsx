import * as yup from 'yup';
import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { productAPI } from '../services/api';
import Swal from 'sweetalert2';
import Select from 'react-select';
import './ProductForm.css';

const productSchema = yup.object().shape({
    name: yup
        .string()
        .trim()
        .min(3, 'Product name must be at least 3 characters long')
        .max(255, 'Product name must not exceed 255 characters')
        .required('Product name is required'),
    
    description: yup
        .string()
        .trim()
        .max(1000, 'Description must not exceed 1000 characters')
        .nullable()
        .transform((value) => value || null),
    
    quantity: yup
        .number()
        .typeError('Quantity must be a number')
        .integer('Quantity must be an integer')
        .min(0, 'Quantity must be at least 0')
        .default(0)
        .transform((value) => (isNaN(value) ? 0 : value)),
    
    category_id: yup
        .array()
        .of(yup.number().positive('Category ID must be a positive number'))
        .min(1, 'Please select at least one category')
        .required('Category is required'),
    
    is_active: yup
        .boolean()
        .default(true)
});

const ProductForm = ({ onSuccess, editProduct = null }) => {
    const [categories, setCategories] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors }
    } = useForm({
        resolver: yupResolver(productSchema),
        defaultValues: {
            name: editProduct?.name || '',
            description: editProduct?.description || '',
            quantity: editProduct?.quantity || 0,
            category_id: editProduct?.category_ids || [],
            is_active: editProduct?.is_active !== undefined ? editProduct.is_active : true
        }
    });

    // Fetch categories on mount
    useEffect(() => {
        fetchCategories();
    }, []);

    // Update form when editProduct changes
    useEffect(() => {
        if (editProduct) {
            reset({
                name: editProduct.name,
                description: editProduct.description || '',
                quantity: editProduct.quantity || 0,
                category_id: editProduct.category_ids || [],
                is_active: editProduct.is_active
            });
        }
    }, [editProduct, reset]);

    const fetchCategories = async () => {
        try {
            const response = await productAPI.getCategories();
            if (response.success) {
                setCategories(response.data);
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error!',
                text: 'Failed to fetch categories',
                confirmButtonColor: '#dc3545'
            });
        }
    };

    const onSubmit = async (data) => {
        setIsSubmitting(true);
        try {
            const response = await productAPI.addProduct(data);
            
            if (response.success) {
                await Swal.fire({
                    icon: 'success',
                    title: 'Success!',
                    text: 'Product added successfully',
                    confirmButtonColor: '#28a745',
                    timer: 2000,
                    timerProgressBar: true
                });

                // Reset form
                reset();
                
                // Call success callback
                if (onSuccess) onSuccess();
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error!',
                text: error.message || 'Failed to add product',
                confirmButtonColor: '#dc3545'
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Transform categories for react-select
    const categoryOptions = categories.map(cat => ({
        value: cat.id,
        label: cat.name
    }));

    return (
        <div className="product-form-container">
            <h2>{editProduct ? 'Edit Product' : 'Add New Product'}</h2>
            
            <form onSubmit={handleSubmit(onSubmit)} className="product-form">
                {/* Product Name */}
                <div className="form-group">
                    <label htmlFor="name">
                        Product Name <span className="required">*</span>
                    </label>
                    <input
                        type="text"
                        id="name"
                        {...register('name')}
                        className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                        placeholder="Enter product name"
                    />
                    {errors.name && (
                        <div className="invalid-feedback">{errors.name.message}</div>
                    )}
                </div>

                {/* Description */}
                <div className="form-group">
                    <label htmlFor="description">Description</label>
                    <textarea
                        id="description"
                        {...register('description')}
                        className={`form-control ${errors.description ? 'is-invalid' : ''}`}
                        placeholder="Enter product description"
                        rows="4"
                    />
                    {errors.description && (
                        <div className="invalid-feedback">{errors.description.message}</div>
                    )}
                </div>

                {/* Quantity */}
                <div className="form-group">
                    <label htmlFor="quantity">Quantity</label>
                    <input
                        type="number"
                        id="quantity"
                        {...register('quantity')}
                        className={`form-control ${errors.quantity ? 'is-invalid' : ''}`}
                        placeholder="Enter quantity"
                        min="0"
                    />
                    {errors.quantity && (
                        <div className="invalid-feedback">{errors.quantity.message}</div>
                    )}
                </div>

                {/* Categories */}
                <div className="form-group">
                    <label htmlFor="category_id">
                        Categories <span className="required">*</span>
                    </label>
                    <Controller
                        name="category_id"
                        control={control}
                        render={({ field }) => (
                            <Select
                                {...field}
                                isMulti
                                options={categoryOptions}
                                className={`react-select-container ${errors.category_id ? 'is-invalid' : ''}`}
                                classNamePrefix="react-select"
                                placeholder="Select categories..."
                                value={categoryOptions.filter(option => 
                                    field.value?.includes(option.value)
                                )}
                                onChange={(selected) => 
                                    field.onChange(selected ? selected.map(s => s.value) : [])
                                }
                            />
                        )}
                    />
                    {errors.category_id && (
                        <div className="invalid-feedback d-block">{errors.category_id.message}</div>
                    )}
                </div>

                {/* Is Active */}
                <div className="form-group">
                    <div className="form-check">
                        <input
                            type="checkbox"
                            id="is_active"
                            {...register('is_active')}
                            className="form-check-input"
                        />
                        <label htmlFor="is_active" className="form-check-label">
                            Active Product
                        </label>
                    </div>
                </div>

                {/* Submit Button */}
                <div className="form-actions">
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <span className="spinner-border spinner-border-sm mr-2"></span>
                                {editProduct ? 'Updating...' : 'Adding...'}
                            </>
                        ) : (
                            editProduct ? 'Update Product' : 'Add Product'
                        )}
                    </button>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => reset()}
                        disabled={isSubmitting}
                    >
                        Reset
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ProductForm;