package com.dms.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

/**
 * Base exception class for DMS application
 * All custom exceptions should extend this class
 */
@Getter
public class DmsException extends RuntimeException {
    
    private final HttpStatus status;
    private final String message;
    
    public DmsException(String message) {
        super(message);
        this.message = message;
        this.status = HttpStatus.INTERNAL_SERVER_ERROR;
    }
    
    public DmsException(String message, HttpStatus status) {
        super(message);
        this.message = message;
        this.status = status;
    }
    
    public DmsException(String message, Throwable cause) {
        super(message, cause);
        this.message = message;
        this.status = HttpStatus.INTERNAL_SERVER_ERROR;
    }
    
    public DmsException(String message, HttpStatus status, Throwable cause) {
        super(message, cause);
        this.message = message;
        this.status = status;
    }
}
