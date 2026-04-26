package com.dms.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when user is not authenticated
 * Returns HTTP 401
 */
public class UnauthorizedException extends DmsException {
    
    public UnauthorizedException(String message) {
        super(message, HttpStatus.UNAUTHORIZED);
    }
    
    public UnauthorizedException(String message, Throwable cause) {
        super(message, HttpStatus.UNAUTHORIZED, cause);
    }
}
