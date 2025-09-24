/**
 * Simple Sri Lankan Phone Number Validation
 * Focuses on length validation for Sri Lankan phone formats
 */

/**
 * Validate Sri Lankan phone number based on length
 * Sri Lankan phone numbers are typically:
 * - 10 digits (0771234567) - local format with leading 0
 * - 9 digits (771234567) - local format without leading 0  
 * - 12 digits (+94771234567) - international format
 * @param {string} phone - The phone number to validate
 * @returns {object} - { valid: boolean, message: string }
 */
export function validateSriLankanPhoneLength(phone) {
  if (!phone || phone.trim() === '') {
    return { valid: false, message: 'Phone number is required' };
  }
  
  // Remove spaces, dashes, parentheses
  const cleanPhone = phone.replace(/[\s\-()]/g, '');
  
  // Check if contains only numbers, + and allowed characters
  if (!/^[+0-9]+$/.test(cleanPhone)) {
    return { valid: false, message: 'Phone number can only contain numbers and +' };
  }
  
  const length = cleanPhone.length;
  
  // Check for valid Sri Lankan phone number lengths
  if (length === 10 && cleanPhone.startsWith('0')) {
    // Local format with leading 0: 0771234567
    return { valid: true, message: 'Valid phone number' };
  } else if (length === 9 && /^[1-9]/.test(cleanPhone)) {
    // Local format without leading 0: 771234567
    return { valid: true, message: 'Valid phone number' };
  } else if (length === 12 && cleanPhone.startsWith('+94')) {
    // International format: +94771234567
    return { valid: true, message: 'Valid phone number' };
  } else {
    return { 
      valid: false, 
      message: 'Phone number must be 9-12 digits (e.g., 0771234567, 771234567, or +94771234567)' 
    };
  }
}

/**
 * Create Zod validation schema for Sri Lankan phone length validation
 * @param {boolean} required - Whether the field is required
 * @returns {import('zod').ZodSchema}
 */
export function createSriLankanPhoneLengthSchema(required = true) {
  if (required) {
    return (z) => z.string()
      .min(1, 'Phone number is required')
      .refine(
        (phone) => validateSriLankanPhoneLength(phone).valid,
        { message: 'Phone number must be 9-12 digits (e.g., 0771234567, 771234567, or +94771234567)' }
      );
  } else {
    return (z) => z.string()
      .optional()
      .refine(
        (phone) => !phone || phone.trim() === '' || validateSriLankanPhoneLength(phone).valid,
        { message: 'If provided, phone number must be 9-12 digits (e.g., 0771234567, 771234567, or +94771234567)' }
      );
  }
}