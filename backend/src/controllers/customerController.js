import * as customerService from "../services/customerService.js";

export const register = async (req, res, next) => {
  try {
    const data = await customerService.registerCustomer(req.body);
    res.status(201).json({
      success: true,
      message: "Customer registered successfully",
      data,
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const data = await customerService.loginCustomer(req.body);
    res.status(200).json({
      success: true,
      message: "Login successful",
      data,
    });
  } catch (err) {
    next(err);
  }
};

export const getMyProfile = async (req, res, next) => {
  try {
    const data = await customerService.getCustomerById(req.customer.id);
    res.status(200).json({
      success: true,
      message: "Customer profile retrieved",
      data,
    });
  } catch (err) {
    next(err);
  }
};

export const updateMyProfile = async (req, res, next) => {
  try {
    const { fullName, phone, password } = req.body;
    const data = await customerService.updateCustomer(req.customer.id, {
      fullName,
      phone,
      password,
    });
    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data,
    });
  } catch (err) {
    next(err);
  }
};

export const getAllCustomers = async (req, res, next) => {
  try {
    const { customers, meta } = await customerService.listCustomers(req.query);
    res.status(200).json({
      success: true,
      message: "Customers retrieved successfully",
      data: customers,
      meta,
    });
  } catch (err) {
    next(err);
  }
};

export const getCustomer = async (req, res, next) => {
  try {
    const data = await customerService.getCustomerById(req.params.id);
    res.status(200).json({
      success: true,
      message: "Customer retrieved successfully",
      data,
    });
  } catch (err) {
    next(err);
  }
};

export const updateCustomer = async (req, res, next) => {
  try {
    const data = await customerService.updateCustomer(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: "Customer updated successfully",
      data,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteCustomer = async (req, res, next) => {
  try {
    await customerService.deleteCustomer(req.params.id);
    res.status(200).json({
      success: true,
      message: "Customer deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};