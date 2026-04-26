package com.dms.util;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Random;

/**
 * Utility class for generating unique codes
 */
public class CodeGenerator {
    
    private static final Random random = new Random();
    
    /**
     * Generate dealer code: DLR-YYYY-XXXX
     * Example: DLR-2026-0001
     */
    public static String generateDealerCode() {
        String year = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy"));
        int randomNum = random.nextInt(10000);
        return String.format("DLR-%s-%04d", year, randomNum);
    }
    
    /**
     * Generate dealer code with sequence number: DLR-YYYY-XXXX
     * Example: DLR-2026-0001
     */
    public static String generateDealerCodeWithSequence(int sequence) {
        String year = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy"));
        return String.format("DLR-%s-%04d", year, sequence);
    }
    
    /**
     * Generate employee code: EMP + timestamp + random
     * Example: EMP20260327001
     */
    public static String generateEmployeeCode() {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        int randomNum = random.nextInt(1000);
        return String.format("EMP%s%03d", timestamp, randomNum);
    }
    
    /**
     * Generate customer code: CUST + timestamp + random
     * Example: CUST20260327001
     */
    public static String generateCustomerCode() {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        int randomNum = random.nextInt(1000);
        return String.format("CUST%s%03d", timestamp, randomNum);
    }
    
    /**
     * Generate booking number: BKG + timestamp + random
     * Example: BKG20260327001
     */
    public static String generateBookingNumber() {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        int randomNum = random.nextInt(1000);
        return String.format("BKG%s%03d", timestamp, randomNum);
    }
}
