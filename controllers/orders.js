const Orders = require("../models/orders");
const OrderDetails = require("../models/orderDetails");
const Product = require("../models/product");
const oldOrders = require("../models/oldOrders");
const Payments = require("../models/payment");

exports.createOrder = async (req, res, next) => {
  const customerId = req.customerId;

  const newOrder = await Orders.createOrder(customerId);

    const currency = newOrder.payment.currency;
  newOrder.label = `${newOrder.id} (${currency})`;

  return res.status(201).json({ message: "New order created (master)", order: newOrder });
};

exports.addProductToCard = async (req, res, next) => {
  const productId = req.params.productId;
  const orderId = req.params.orderId;
  const quantity = "1";

  // const isOrderExist = await Orders.findOrderExist(orderId);

  // if (!isOrderExist) {
  //   return res.status(404).json({ message: "Order can not be found !" });
  // }

  const addedNewProducts = await OrderDetails.addProduct(
    orderId,
    productId,
    quantity
  );

  return res
    .status(201)
    .json({ message: "New product added !", newProducts: addedNewProducts });
};

exports.updateCart = async (req, res, next) => {
  const orderId = req.params.orderId;
  const productId = req.params.productId;
  const quantity = 1;

  const isOrderExist = await Orders.findOrderExist(orderId);

  if (!isOrderExist) {
    return res.status(404).json({ message: "Order does not exist (master)" });
  }

  const product = await Product.getProductDetails(productId);

  const productPrice = product.price;

  const updatedCart = await OrderDetails.updateCart(
    orderId,
    productId,
    quantity,
    productPrice
  );

  return res
    .status(201)
    .json({ message: "Updated Cart !", updatedCart: updatedCart });
};

exports.deleteProductFromCart = async (req, res, next) => {
  const productId = req.params.productId;
  const orderId = req.params.orderId;

  await OrderDetails.deleteProductFromCart(productId);

  const orderDetail = await OrderDetails.findOrderDetails(orderId);

  return res
    .status(200)
    .json({ message: "Successfully Deleted !", order: orderDetail });
};

exports.getOrderDetails = async (req, res, next) => {
  const orderId = req.params.orderId;

  const orderDetails = await OrderDetails.findOrderDetails(orderId);

  return res
    .status(200)
    .json({ message: "Order details fetched !", orderDetails: orderDetails });
};

exports.deleteOrder = async (req, res, next) => {
  const orderId = req.params.orderId;

  await OrderDetails.deleteOrderDetails(orderId);
  const deletedOrder = await Orders.deleteOrder(orderId);

  return res.status(200).json({
    message: "Order successfully deleted !",
    deletedOrder: deletedOrder,
  });
};

exports.getOldorders = async (req, res, next) => {
  const customerId = req.customerId;
  const oldOrder = await oldOrders.findAllOldOrdersByCustomerId(customerId);

  return res
    .status(200)
    .json({ message: "Old Orders fetched !", oldOrders: oldOrder });
};

exports.getOldOrderDetails = async (req, res, next) => {
  const oldOrderId = req.params.oldOrderId;

  const oldOrderDetails = await oldOrders.getOldOrderDetails(oldOrderId);

  return res
    .status(200)
    .json({ message: "Old Order details fetched !", data: oldOrderDetails });
};

exports.confirmOrder = async (req, res, next) => {
  const orderId = req.params.orderId;

  const data = await Orders.confirmOrder(orderId);

  return res.status(200).json({ data: data, message: "Order confirmed !" });
};

exports.createPayment = async (req, res, next) => {
  const orderId = req.params.orderId;
  const customerId = req.customerId;
  const shippingAddress = req.body.shippingAddress;
  const carrierId = req.body.carrierId;

  const payment = await Payments.createPayment(
    orderId,
    customerId,
    shippingAddress,
    carrierId
  );

  return res
    .status(201)
    .json({ message: "Payment created !", payment: payment });
};

exports.getPayments = async (req, res, next) => {
    const customerId = req.customerId;
    console.log(customerId);
    try {
      const payments = await Payments.getPayment(customerId);
  
      const groupedPayments = payments.reduce((acc, payment) => {
        const { order_id } = payment;
        if (!acc[order_id]) {
          acc[order_id] = {
            order_id,
            carrier_id: payment.carrier_id,
            shipping_address: payment.shipping_address,
            items: [],
          };
        }
  
        acc[order_id].items.push({
          product_name: payment.product_name,
          price: payment.price,
          quantity: payment.quantity,
        });
  
        return acc;
      }, {});
  
      const groupedPaymentsArray = Object.values(groupedPayments);
  
      return res
        .status(200)
        .json({ message: "Payments fetched!", payments: groupedPaymentsArray });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "An error occurred!" });
    }
  };
  
