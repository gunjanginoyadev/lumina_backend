import { NextFunction, Request, Response } from 'express';
import { ApiResponse } from '../utils/apiResponse';
import { AccessTokenPayload, verifyToken } from '../utils/jwt';

export const authValidator = async (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.split(' ')[1];
    console.log(token);
    if (!token) {
        return ApiResponse.unauthorized(res, 'Unauthorized');
    }

    const decoded: AccessTokenPayload = verifyToken(token);
    if (!decoded) {
        return ApiResponse.unauthorized(res, 'Unauthorized');
    }

    req.id = Number(decoded.id);
    req.email = decoded.email;
    return next();
}