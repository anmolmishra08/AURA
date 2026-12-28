import { validationResult } from 'express-validator';
import { AppError } from '../utils/apiResponse.js';

export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const firstError = errors.array()[0]?.msg || 'Validation failed';
    return next(new AppError(firstError, 400));
  }
  next();
};
