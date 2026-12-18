/* ============================================
   VYSHAKH JEWELLERS - Configuration
   ============================================
   
   SECURITY NOTICE:
   ----------------
   This file contains configuration for external services.
   
   For EmailJS:
   - The PUBLIC KEY is designed to be client-side visible
   - However, it should still be rotated periodically
   - Restrict allowed domains in EmailJS dashboard
   
   KEY ROTATION GUIDE:
   1. Login to EmailJS dashboard (https://dashboard.emailjs.com/)
   2. Go to Account > API Keys
   3. Generate a new public key
   4. Update the publicKey value below
   5. Delete the old key from EmailJS dashboard
   6. Test the contact form to ensure it works
   
   DEPLOYMENT RECOMMENDATIONS:
   - For production, consider using a build tool (Vite, Webpack)
     to inject environment variables at build time
   - Use different keys for development and production
   - Monitor EmailJS usage for suspicious activity
   
   ============================================ */

// ============================================
// EMAILJS CONFIGURATION
// ============================================
// SECURITY: These are EmailJS public credentials
// They are designed to be client-side but should still be protected
// Rotate these keys periodically and restrict domains in EmailJS dashboard

const EMAILJS_CONFIG = {
    // Your EmailJS Public Key - Obtain from EmailJS Dashboard > Account > API Keys
    // SECURITY: Rotate this key periodically (recommended: every 90 days)
    publicKey: 'MgLVJgIk8trKjzdwo',

    // Your EmailJS Service ID - Obtain from EmailJS Dashboard > Email Services
    serviceId: 'service_6rozcs8',

    // Your EmailJS Template ID - Obtain from EmailJS Dashboard > Email Templates
    templateId: 'template_3iby31w'
};

// ============================================
// RATE LIMITING CONFIGURATION
// ============================================
// Adjust these values based on expected legitimate traffic

const RATE_LIMIT_CONFIG = {
    // Maximum form submissions allowed per time window
    maxSubmissions: 3,

    // Time window in minutes
    windowMinutes: 15,

    // Minimum seconds between submissions (anti-bot)
    minIntervalSeconds: 2
};

// ============================================
// VALIDATION CONFIGURATION
// ============================================
// Field length limits - adjust as needed for your use case

const VALIDATION_CONFIG = {
    name: {
        minLength: 2,
        maxLength: 100
    },
    email: {
        minLength: 5,
        maxLength: 254  // RFC 5321 standard
    },
    phone: {
        minLength: 10,
        maxLength: 20
    },
    message: {
        minLength: 10,
        maxLength: 2000
    }
};

// ============================================
// Make configuration available globally
// ============================================
if (typeof window !== 'undefined') {
    window.EMAILJS_CONFIG = EMAILJS_CONFIG;
    window.RATE_LIMIT_CONFIG = RATE_LIMIT_CONFIG;
    window.VALIDATION_CONFIG = VALIDATION_CONFIG;
}
