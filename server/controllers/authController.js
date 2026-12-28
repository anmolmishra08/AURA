import User from '../models/User.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { generateToken } from '../utils/generateToken.js';

const setAuthCookie = (res, token) => {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, shippingAddress } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return next(new AppError('Email is already registered', 409));
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'customer',
      phone,
      shippingAddress,
    });

    const token = generateToken(user._id, user.role);
    setAuthCookie(res, token);

    return sendSuccess(res, 201, 'Customer registered successfully', {
      user,
      token,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return next(new AppError('Invalid email or password', 401));
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new AppError('Invalid email or password', 401));
    }

    const token = generateToken(user._id, user.role);
    setAuthCookie(res, token);

    const safeUser = user.toJSON();

    return sendSuccess(res, 200, 'Login successful', {
      user: safeUser,
      token,
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'Authenticated user fetched successfully', {
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    });
    return sendSuccess(res, 200, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, email, phone } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return next(new AppError('User not found', 404));

    if (email && email.toLowerCase() !== user.email) {
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        return next(new AppError('Email is already in use', 409));
      }
      user.email = email.toLowerCase();
    }

    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    await user.save();

    return sendSuccess(res, 200, 'Profile updated successfully', { user: user.toJSON() });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!user) return next(new AppError('User not found', 404));

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return next(new AppError('Current password is incorrect', 400));
    }

    user.password = newPassword;
    await user.save();

    return sendSuccess(res, 200, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};

export const addAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return next(new AppError('User not found', 404));

    if (req.body.isDefault) {
      user.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }
    user.addresses.push(req.body);
    await user.save();

    return sendSuccess(res, 201, 'Address added successfully', { addresses: user.addresses });
  } catch (error) {
    next(error);
  }
};

export const updateAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return next(new AppError('User not found', 404));

    const addr = user.addresses.id(req.params.addressId);
    if (!addr) return next(new AppError('Address not found', 404));

    if (req.body.isDefault) {
      user.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }
    Object.assign(addr, req.body);
    await user.save();

    return sendSuccess(res, 200, 'Address updated successfully', { addresses: user.addresses });
  } catch (error) {
    next(error);
  }
};

export const deleteAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return next(new AppError('User not found', 404));

    user.addresses = user.addresses.filter((a) => String(a._id) !== req.params.addressId);
    await user.save();

    return sendSuccess(res, 200, 'Address deleted successfully', { addresses: user.addresses });
  } catch (error) {
    next(error);
  }
};

export const getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'wishlist',
      match: { isActive: true },
    });
    return sendSuccess(res, 200, 'Wishlist fetched successfully', {
      wishlist: user?.wishlist || [],
    });
  } catch (error) {
    next(error);
  }
};

export const addToWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return next(new AppError('User not found', 404));

    const exists = user.wishlist.some((id) => String(id) === req.params.productId);
    if (!exists) {
      user.wishlist.push(req.params.productId);
      await user.save();
    }

    const populated = await User.findById(req.user._id).populate({
      path: 'wishlist',
      match: { isActive: true },
    });
    return sendSuccess(res, 200, 'Added to wishlist', { wishlist: populated.wishlist });
  } catch (error) {
    next(error);
  }
};

export const removeFromWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return next(new AppError('User not found', 404));

    user.wishlist = user.wishlist.filter((id) => String(id) !== req.params.productId);
    await user.save();

    const populated = await User.findById(req.user._id).populate({
      path: 'wishlist',
      match: { isActive: true },
    });
    return sendSuccess(res, 200, 'Removed from wishlist', { wishlist: populated.wishlist });
  } catch (error) {
    next(error);
  }
};
