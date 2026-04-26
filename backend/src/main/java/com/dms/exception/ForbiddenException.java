package com.dms.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when user doesn't have permission
 * Returns HTTP 403
 */
public class ForbiddenException extends DmsException {
    
    public ForbiddenException(String message) {
        super(message, HttpStatus.FORBIDDEN);
    }
    
    public ForbiddenException(String message, Throwable cause) {
        super(message, HttpStatus.FORBIDDEN, cause);
    }
}
