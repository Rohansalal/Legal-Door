// Minimal Handler to test infrastructure and CORS
exports.handler = async (event) => {
    console.log('Event received:', JSON.stringify(event));

    // Extract Origin
    const origin = event.headers && (event.headers.origin || event.headers.Origin);

    // CORS Configuration
    const allowedOriginsRaw = process.env.CORS_ORIGIN || '*';
    const allowedOrigins = allowedOriginsRaw.split(',');

    // Determine Response Origin
    const responseOrigin = allowedOrigins.includes(origin) ? origin : allowedOrigins[0];

    const headers = {
        'Access-Control-Allow-Origin': responseOrigin,
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS, PATCH',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With, Accept, Origin'
    };

    // Handle OPTIONS
    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }

    // Handle Normal Request
    return {
        statusCode: 200,
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            message: 'Backend is ALIVE',
            origin: origin,
            allowed: allowedOrigins
        })
    };
};
