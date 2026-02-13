const pool = require("../../../config/db")

const ProductModel = {
    getAllCategories: async () => {
        try {
            const result = await pool.query(
                `SELECT * FROM categories 
                 WHERE is_deleted = false AND is_active = true
                 ORDER BY name`
            );

            return {
                success: true,
                data: result.rows
            };
        } catch (error) {
            console.error('Error in getAllCategories:', error);
            return {
                success: false,
                message: 'Failed to fetch categories',
                error: error
            };
        }
    },

    categoryExists: async (category_id) => {
        try {
            const ids = Array.isArray(category_id) ? category_id : [category_id];

            const result = await pool.query(
                'SELECT id FROM categories WHERE id = ANY($1) AND is_deleted = false AND is_active = true',
                [ids]
            );

            return result.rows.length === ids.length;
        } catch (error) {
            console.error('Error in categoryExists:', error);
            return false;
        }
    },

    /**
     * Check if a product with the given name already exists
     * @param {string} name - Product name to check
     * @returns {Promise<boolean>} True if product exists, false otherwise
     */
    productNameExists: async (name) => {
        try {
            const result = await pool.query(
                `SELECT id FROM products 
                 WHERE LOWER(TRIM(name)) = LOWER(TRIM($1)) 
                 AND is_deleted = false`,
                [name]
            );

            return result.rows.length > 0;
        } catch (error) {
            console.error('Error in productNameExists:', error);
            return false;
        }
    },

    addProduct: async (request) => {
        try {
            const productObj = {
                name: request.name,
                description: request.description,
                quantity: request.quantity,
                category_id: request.category_id,
                is_active: request.is_active
            }

            // Validate product name
            if (!productObj.name || !productObj.name.trim()) {
                return {
                    success: false,
                    message: 'Product name is required'
                };
            }

            // Check for duplicate product name
            const nameExists = await ProductModel.productNameExists(productObj.name);
            if (nameExists) {
                return {
                    success: false,
                    message: 'A product with this name already exists'
                };
            }

            // Validate categories if provided
            if (productObj.category_id && productObj.category_id.length > 0) {
                const categoryExists = await ProductModel.categoryExists(productObj.category_id);
                if (!categoryExists) {
                    return {
                        success: false,
                        message: 'One or more category IDs are invalid or inactive.'
                    };
                }
            }

            const result = await pool.query(
                `INSERT INTO products (name, description, quantity, category_id, is_active) 
                 VALUES ($1, $2, $3, $4, $5) 
                 RETURNING *`,
                [
                    productObj.name.trim(),
                    productObj.description?.trim() || null,
                    productObj.quantity || 0,
                    productObj.category_id || null,
                    productObj.is_active !== undefined ? productObj.is_active : true
                ]
            );

            return {
                success: true,
                message: 'Product added successfully',
                data: result.rows[0]
            };

        } catch (error) {
            console.error('Error in addProduct:', error);
            return {
                success: false,
                message: error.message || 'Failed to add product',
                error: error
            };
        }
    },

    getAllProducts: async (request = {}) => {
        try {
            const page = parseInt(request.page) || 1;
            const limit = parseInt(request.limit) || 10;
            const searchTerm = request.searchTerm || request.search || '';

            const offset = (page - 1) * limit;

            let whereClause = 'WHERE p.is_deleted = false';
            const queryParams = [];
            let paramCount = 1;

            if (searchTerm && searchTerm.trim() !== '') {
                whereClause += ` AND p.name ILIKE $${paramCount}`;
                queryParams.push(`%${searchTerm.trim()}%`);
                paramCount++;
            }

            queryParams.push(limit, offset);

            const countQuery = `
                SELECT COUNT(*) as total
                FROM products p
                ${whereClause}
            `;

            const countResult = await pool.query(
                countQuery,
                queryParams.slice(0, -2)
            );

            const totalCount = parseInt(countResult.rows[0].total);
            const totalPages = Math.ceil(totalCount / limit);

            const dataQuery = `
                SELECT 
                    p.*,
                    ARRAY_AGG(c.name) FILTER (WHERE c.id IS NOT NULL) as category_names,
                    p.category_id as category_ids
                FROM products p 
                LEFT JOIN categories c ON c.id = ANY(p.category_id)
                ${whereClause}
                GROUP BY p.id
                ORDER BY p.created_at DESC
                LIMIT $${paramCount} OFFSET $${paramCount + 1}
            `;

            const result = await pool.query(dataQuery, queryParams);

            return {
                success: true,
                data: result.rows,
                pagination: {
                    currentPage: page,
                    totalPages: totalPages,
                    totalItems: totalCount,
                    itemsPerPage: limit,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1
                }
            };
        } catch (error) {
            console.error('Error in getAllProducts:', error);
            return {
                success: false,
                message: 'Failed to fetch products',
                error: error
            };
        }
    },

    deleteProduct: async (productId) => {
        try {
            const checkResult = await pool.query(
                'SELECT id, name FROM products WHERE id = $1 AND is_deleted = false',
                [productId]
            );

            if (checkResult.rows.length === 0) {
                return {
                    success: false,
                    message: 'Product not found or already deleted'
                };
            }

            const result = await pool.query(
                `UPDATE products 
                 SET is_deleted = true, updated_at = CURRENT_TIMESTAMP
                 WHERE id = $1 
                 RETURNING id, name`,
                [productId]
            );

            return {
                success: true,
                message: 'Product deleted successfully',
                data: result.rows[0]
            };
        } catch (error) {
            console.error('Error in deleteProduct:', error);
            return {
                success: false,
                message: 'Failed to delete product',
                error: error
            };
        }
    },
    
}

module.exports = ProductModel;