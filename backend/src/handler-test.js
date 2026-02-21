// Simple test handler to verify CORS and Environment Variables
// By-passes Express/Prisma to isolate infrastructure issues

module.exports.handler = async (event, context) => {
    console.log('=== TEST HANDLER INVOKED ===');

    // Check Environment Variables
    const envOrigin = process.env.CORS_ORIGIN;
    console.log('CORS_ORIGIN Env Var:', envOrigin);

    // List of trusted origins
    const allowedOrigins = envOrigin
        ? envOrigin.split(',')
        : ['https://caavinash.in', 'https://www.caavinash.in', 'http://localhost:5173'];

    // Extract origin from request
    const origin = event.headers?.origin || event.headers?.Origin;
    console.log('Request Origin:', origin);

    // Determine return origin
    const responseOrigin = allowedOrigins.includes(origin) ? origin : allowedOrigins[0];

    // CORS Headers
    const corsHeaders = {
        'Access-Control-Allow-Origin': responseOrigin,
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS, PATCH',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With, Accept, Origin'
    };

    // Handle OPTIONS
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers: corsHeaders,
            body: ''
        };
    }

    // Handle normal request
    return {
        statusCode: 200,
        headers: {
            ...corsHeaders,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            message: 'CORS Test Successful',
            environment: process.env.NODE_ENV,
            receivedOrigin: origin,
            allowedOrigins: allowedOrigins,
            timestamp: new Date().toISOString()
        })
    };
};
