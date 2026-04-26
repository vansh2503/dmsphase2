package com.dms.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when request data is invalid
 * Returns HTTP 400
 */
public class BadRequestException extends DmsException {
    
    public BadRequestException(String message) {
        super(message, HttpStatus.BAD_REQUEST);
    }
    
    public BadRequestException(String message, Throwable cause) {
        super(message, HttpStatus.BAD_REQUEST, cause);
    }
}
