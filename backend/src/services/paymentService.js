const Razorpay = require('razorpay');
// const Stripe = require('stripe'); // Uncomment when stripe is added

class PaymentService {
    constructor() {
        this.providers = {};
        this.initializeProviders();
    }

    initializeProviders() {
        // Initialize Razorpay
        if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
            console.log('Payment Service: Razorpay detected and initialized.');
            this.providers.razorpay = new Razorpay({
                key_id: process.env.RAZORPAY_KEY_ID,
                key_secret: process.env.RAZORPAY_KEY_SECRET,
            });
        }

        // Initialize Stripe (Placeholder for future)
        if (process.env.STRIPE_SECRET_KEY) {
            console.log('Payment Service: Stripe detected and initialized.');
            // this.providers.stripe = Stripe(process.env.STRIPE_SECRET_KEY);
            this.providers.stripe = { name: 'stripe_mock' }; // Mock for now
        }
    }

    getActiveMethods() {
        return {
            razorpay: !!this.providers.razorpay,
            stripe: !!this.providers.stripe,
            // Add others here
        };
    }

    async createOrder(providerName, { amount, currency = 'INR', receipt }) {
        if (!this.providers[providerName]) {
            throw new Error(`Payment provider '${providerName}' is not active or configured.`);
        }

        if (providerName === 'razorpay') {
            const options = {
                amount: Math.round(parseFloat(amount) * 100), // paise
                currency,
                receipt,
            };
            const order = await this.providers.razorpay.orders.create(options);
            return {
                orderId: order.id,
                amount: order.amount,
                currency: order.currency,
                provider: 'razorpay',
                key: process.env.RAZORPAY_KEY_ID
            };
        } else if (providerName === 'stripe') {
            // Placeholder Stripe logic
            throw new Error('Stripe implementation not yet complete');
        }
    }

    verifySignature(providerName, data) {
        if (!this.providers[providerName]) return false;

        const crypto = require('crypto');

        if (providerName === 'razorpay') {
            const { orderId, paymentId, signature } = data;
            const generatedSignature = crypto
                .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
                .update(`${orderId}|${paymentId}`)
                .digest('hex');
            return generatedSignature === signature;
        }

        return false;
    }
}

module.exports = new PaymentService();
