const ProductModel = require('./model');

const ProductController = {
    addProduct: async (req, res) => {
        try {
            const result = await ProductModel.addProduct(req.body);

            if (!result.success) {
                return res.status(400).json(result);
            }

            return res.status(201).json(result);
        } catch (error) {
            console.error('Error in ProductController.addProduct:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    },

    getAllProducts: async (req, res) => {
        try {
            const result = await ProductModel.getAllProducts(req.query);

            if (!result.success) {
                return res.status(400).json(result);
            }

            return res.status(200).json(result);
        } catch (error) {
            console.error('Error in ProductController.getAllProducts:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    },

    deleteProduct: async (req, res) => {
        try {
            const productId = parseInt(req.params.id);

            if (!productId || isNaN(productId)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid product ID'
                });
            }

            const result = await ProductModel.deleteProduct(productId);

            if (!result.success) {
                return res.status(404).json(result);
            }

            return res.status(200).json(result);
        } catch (error) {
            console.error('Error in ProductController.deleteProduct:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    },

    getAllCategories: async (req, res) => {
        try {
            const result = await ProductModel.getAllCategories();

            if (!result.success) {
                return res.status(400).json(result);
            }

            return res.status(200).json(result);
        } catch (error) {
            console.error('Error in ProductController.getAllCategories:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    },
};

module.exports = ProductController;