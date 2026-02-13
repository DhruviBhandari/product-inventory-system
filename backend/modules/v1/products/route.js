const express = require('express');
const router = express.Router();
const ProductController = require('./controller');
const validate = require('../../../middleware/validate');
const productValidation = require('../../../validations/productValidation');

router.post(
    '/add-product',
    validate(productValidation.addProduct, 'body'),
    ProductController.addProduct
);

router.get(
    '/products',
    ProductController.getAllProducts
);

router.delete('/products/:id', ProductController.deleteProduct);

router.get('/categories', ProductController.getAllCategories);

module.exports = router;