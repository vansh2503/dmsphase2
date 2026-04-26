package com.dms.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when there's a conflict (e.g., duplicate entry)
 * Returns HTTP 409
 */
public class ConflictException extends DmsException {
    
    public ConflictException(String message) {
        super(message, HttpStatus.CONFLICT);
    }
    
    public ConflictException(String message, Throwable cause) {
        super(message, HttpStatus.CONFLICT, cause);
    }
}
