/* ============================================
   VYSHAKH JEWELLERS - Security Module
   ============================================
   
   This module provides client-side security features following OWASP best practices:
   - Rate limiting to prevent form submission abuse
   - Input validation and sanitization to prevent XSS
   - Schema-based validation for all user inputs
   
   Note: Client-side security is a first line of defense. For complete protection,
   implement server-side validation and rate limiting as well.
   
   ============================================ */

// ============================================
// RATE LIMITING
// ============================================
// OWASP: Implement rate limiting to prevent brute force and DoS attacks
// Using sliding window algorithm with localStorage persistence

const RateLimiter = {
    // Configuration - adjust these values as needed
    config: {
        maxRequests: 3,           // Maximum submissions allowed
        windowMs: 15 * 60 * 1000, // Time window in milliseconds (15 minutes)
        storageKey: 'vj_form_submissions', // localStorage key
        cooldownMessage: 'Too many submissions. Please wait before trying again.'
    },

    /**
     * Get submission timestamps from localStorage
     * @returns {number[]} Array of timestamps
     */
    getSubmissions: function () {
        try {
            const stored = localStorage.getItem(this.config.storageKey);
            return stored ? JSON.parse(stored) : [];
        } catch (e) {
            console.error('RateLimiter: Error reading from localStorage', e);
            return [];
        }
    },

    /**
     * Save submission timestamps to localStorage
     * @param {number[]} submissions - Array of timestamps to save
     */
    saveSubmissions: function (submissions) {
        try {
            localStorage.setItem(this.config.storageKey, JSON.stringify(submissions));
        } catch (e) {
            console.error('RateLimiter: Error writing to localStorage', e);
        }
    },

    /**
     * Check if a new submission is allowed
     * @returns {object} { allowed: boolean, remaining: number, resetTime: number }
     */
    checkLimit: function () {
        const now = Date.now();
        const windowStart = now - this.config.windowMs;

        // Get submissions and filter to only those within the time window
        let submissions = this.getSubmissions();
        submissions = submissions.filter(timestamp => timestamp > windowStart);

        // Save the cleaned up list (removes old entries)
        this.saveSubmissions(submissions);

        const remaining = Math.max(0, this.config.maxRequests - submissions.length);
        const oldestInWindow = submissions.length > 0 ? Math.min(...submissions) : now;
        const resetTime = oldestInWindow + this.config.windowMs;

        return {
            allowed: submissions.length < this.config.maxRequests,
            remaining: remaining,
            resetTime: resetTime,
            waitSeconds: Math.ceil((resetTime - now) / 1000)
        };
    },

    /**
     * Record a new submission
     * @returns {object} Rate limit status after recording
     */
    recordSubmission: function () {
        const submissions = this.getSubmissions();
        submissions.push(Date.now());
        this.saveSubmissions(submissions);
        return this.checkLimit();
    },

    /**
     * Get a user-friendly rate limit message
     * @param {object} status - Rate limit status from checkLimit()
     * @returns {string} User-friendly message
     */
    getMessage: function (status) {
        if (status.allowed) {
            return '';
        }

        const minutes = Math.ceil(status.waitSeconds / 60);
        if (minutes <= 1) {
            return `Too many submissions. Please wait ${status.waitSeconds} seconds before trying again.`;
        }
        return `Too many submissions. Please wait ${minutes} minutes before trying again.`;
    }
};


// ============================================
// INPUT VALIDATION & SANITIZATION
// ============================================
// OWASP: Validate all input - type, length, format, and range

const InputValidator = {
    // Validation schema - define rules for each field
    // OWASP: Use an "allow list" approach for validation
    schema: {
        name: {
            required: true,
            type: 'string',
            minLength: 2,
            maxLength: 100,
            // Only allow letters, spaces, hyphens, apostrophes (common name characters)
            pattern: /^[\p{L}\s\-'.]+$/u,
            patternMessage: 'Name can only contain letters, spaces, hyphens, and apostrophes'
        },
        email: {
            required: true,
            type: 'string',
            minLength: 5,
            maxLength: 254, // RFC 5321 limit
            // OWASP recommended email pattern (simplified but effective)
            pattern: /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/,
            patternMessage: 'Please enter a valid email address'
        },
        phone: {
            required: true,
            type: 'string',
            minLength: 10,
            maxLength: 20,
            // Allow digits, spaces, hyphens, plus, parentheses (international formats)
            pattern: /^[\d\s\-+()]{10,20}$/,
            patternMessage: 'Please enter a valid phone number (10-20 digits)'
        },
        subject: {
            required: false,
            type: 'string',
            minLength: 0,
            maxLength: 100,
            // Allow only predefined values (whitelist approach)
            allowedValues: ['', 'inquiry', 'products', 'repair', 'custom', 'appointment', 'other']
        },
        message: {
            required: true,
            type: 'string',
            minLength: 10,
            maxLength: 2000,
            // No pattern restriction but will be sanitized for XSS
            pattern: null,
            patternMessage: null
        }
    },

    // List of allowed field names - reject any unexpected fields
    // OWASP: Reject unexpected input fields
    allowedFields: ['name', 'email', 'phone', 'subject', 'message'],

    /**
     * Sanitize input to prevent XSS attacks
     * OWASP: Output encode all user data
     * @param {string} input - Raw user input
     * @returns {string} Sanitized input
     */
    sanitize: function (input) {
        if (typeof input !== 'string') {
            return '';
        }

        // HTML entity encoding for XSS prevention
        const escapeMap = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#x27;',
            '/': '&#x2F;',
            '`': '&#x60;',
            '=': '&#x3D;'
        };

        return input
            .replace(/[&<>"'`=/]/g, char => escapeMap[char])
            .trim();
    },

    /**
     * Validate a single field against its schema
     * @param {string} fieldName - Name of the field
     * @param {*} value - Value to validate
     * @returns {object} { valid: boolean, error: string|null, sanitizedValue: string }
     */
    validateField: function (fieldName, value) {
        const rules = this.schema[fieldName];

        if (!rules) {
            return {
                valid: false,
                error: `Unknown field: ${fieldName}`,
                sanitizedValue: null
            };
        }

        // Type check
        if (rules.type === 'string' && typeof value !== 'string') {
            value = String(value || '');
        }

        // Trim whitespace
        value = value.trim();

        // Required check
        if (rules.required && !value) {
            const displayName = fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
            return {
                valid: false,
                error: `${displayName} is required`,
                sanitizedValue: null
            };
        }

        // If not required and empty, that's valid
        if (!rules.required && !value) {
            return {
                valid: true,
                error: null,
                sanitizedValue: ''
            };
        }

        // Length checks
        if (value.length < rules.minLength) {
            const displayName = fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
            return {
                valid: false,
                error: `${displayName} must be at least ${rules.minLength} characters`,
                sanitizedValue: null
            };
        }

        if (value.length > rules.maxLength) {
            const displayName = fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
            return {
                valid: false,
                error: `${displayName} must be no more than ${rules.maxLength} characters`,
                sanitizedValue: null
            };
        }

        // Allowed values check (whitelist)
        if (rules.allowedValues && !rules.allowedValues.includes(value)) {
            const displayName = fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
            return {
                valid: false,
                error: `${displayName} contains an invalid value`,
                sanitizedValue: null
            };
        }

        // Pattern check
        if (rules.pattern && !rules.pattern.test(value)) {
            return {
                valid: false,
                error: rules.patternMessage || `${fieldName} format is invalid`,
                sanitizedValue: null
            };
        }

        // Sanitize and return
        return {
            valid: true,
            error: null,
            sanitizedValue: this.sanitize(value)
        };
    },

    /**
     * Validate form data - checks all fields and rejects unexpected ones
     * OWASP: Validate all inputs and reject unexpected fields
     * @param {object} formData - Object containing form field values
     * @returns {object} { valid: boolean, errors: string[], sanitizedData: object }
     */
    validateForm: function (formData) {
        const errors = [];
        const sanitizedData = {};

        // Check for unexpected fields
        const receivedFields = Object.keys(formData);
        const unexpectedFields = receivedFields.filter(f => !this.allowedFields.includes(f));

        if (unexpectedFields.length > 0) {
            // OWASP: Log unexpected input for security monitoring
            console.warn('Security: Unexpected form fields detected:', unexpectedFields);
            errors.push('Form contains unexpected fields');
        }

        // Validate each expected field
        for (const fieldName of this.allowedFields) {
            const value = formData[fieldName] || '';
            const result = this.validateField(fieldName, value);

            if (!result.valid) {
                errors.push(result.error);
            } else {
                sanitizedData[fieldName] = result.sanitizedValue;
            }
        }

        return {
            valid: errors.length === 0,
            errors: errors,
            sanitizedData: sanitizedData
        };
    }
};


// ============================================
// SECURITY UTILITIES
// ============================================

const SecurityUtils = {
    /**
     * Generate a simple fingerprint for additional rate limiting
     * This is used alongside localStorage for better protection
     * Note: This is NOT meant to identify users, just to add another layer
     */
    getSimpleFingerprint: function () {
        const components = [
            navigator.userAgent,
            navigator.language,
            screen.width + 'x' + screen.height,
            new Date().getTimezoneOffset()
        ];

        // Simple hash function
        let hash = 0;
        const str = components.join('|');
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return Math.abs(hash).toString(36);
    },

    /**
     * Check if the form is being submitted too quickly (anti-automation)
     * OWASP: Implement protection against automated attacks
     */
    lastSubmitTime: 0,
    minSubmitInterval: 2000, // Minimum 2 seconds between submissions

    checkSubmitTiming: function () {
        const now = Date.now();
        const timeSinceLastSubmit = now - this.lastSubmitTime;

        if (this.lastSubmitTime > 0 && timeSinceLastSubmit < this.minSubmitInterval) {
            return {
                allowed: false,
                message: 'Please wait a moment before submitting again.'
            };
        }

        this.lastSubmitTime = now;
        return { allowed: true, message: '' };
    }
};


// ============================================
// MAIN SECURITY API
// ============================================
// Single entry point for security checks

const FormSecurity = {
    /**
     * Perform all security checks before form submission
     * @param {object} formData - Form data object
     * @returns {object} { allowed: boolean, errors: string[], sanitizedData: object }
     */
    validateAndCheck: function (formData) {
        const result = {
            allowed: true,
            errors: [],
            sanitizedData: null
        };

        // 1. Check submit timing (anti-automation)
        const timingCheck = SecurityUtils.checkSubmitTiming();
        if (!timingCheck.allowed) {
            result.allowed = false;
            result.errors.push(timingCheck.message);
            return result;
        }

        // 2. Check rate limit
        const rateLimitStatus = RateLimiter.checkLimit();
        if (!rateLimitStatus.allowed) {
            result.allowed = false;
            result.errors.push(RateLimiter.getMessage(rateLimitStatus));
            return result;
        }

        // 3. Validate and sanitize input
        const validationResult = InputValidator.validateForm(formData);
        if (!validationResult.valid) {
            result.allowed = false;
            result.errors = validationResult.errors;
            return result;
        }

        // All checks passed
        result.allowed = true;
        result.sanitizedData = validationResult.sanitizedData;
        return result;
    },

    /**
     * Record a successful submission (for rate limiting)
     */
    recordSubmission: function () {
        return RateLimiter.recordSubmission();
    },

    /**
     * Get current rate limit status
     */
    getRateLimitStatus: function () {
        return RateLimiter.checkLimit();
    }
};


// Export for use in main.js
if (typeof window !== 'undefined') {
    window.FormSecurity = FormSecurity;
    window.InputValidator = InputValidator;
    window.RateLimiter = RateLimiter;
}
