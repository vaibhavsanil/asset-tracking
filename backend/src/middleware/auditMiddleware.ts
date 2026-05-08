import { Response, NextFunction } from 'express';
import { db } from '../utils/db';
import { AuthRequest } from './authMiddleware';

export const auditLog = (entity: string) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    // Only intercept mutations
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      const originalSend = res.send;
      
      // Override res.send to capture the response body/status
      res.send = function (body) {
        res.send = originalSend;
        
        // After sending the response, log the audit asynchronously if it was successful
        if (res.statusCode >= 200 && res.statusCode < 300) {
          const action = req.method;
          let entityId = req.params.id || 'NEW';
          
          try {
            const parsedBody = typeof body === 'string' ? JSON.parse(body) : body;
            if (action === 'POST' && parsedBody && parsedBody.id) {
              entityId = parsedBody.id;
            }
          } catch (e) {
             // Failed to parse response body, ignore
          }

          db.auditLog.create({
            data: {
              action,
              entity,
              entityId,
              userId: req.user?.id || 'SYSTEM',
              newData: req.body, // In a real app, you might want to omit passwords or huge payloads
            }
          }).catch(err => {
            console.error('Audit Log failed:', err);
          });
        }
        return res.send(body);
      };
    }
    next();
  };
};
