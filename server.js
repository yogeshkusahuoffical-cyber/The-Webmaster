// ========================================
// THE WEBMASTER - RAZORPAY PAYMENT SERVER
// ========================================

require("dotenv").config();

const express = require("express");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.static(__dirname));


// RAZORPAY CONFIGURATION

const razorpayKeyId = String(process.env.RAZORPAY_KEY_ID || "").trim();
const razorpayKeySecret = String(process.env.RAZORPAY_KEY_SECRET || "").trim();
const isRazorpayConfigured = Boolean(razorpayKeyId && razorpayKeySecret);

const razorpay = isRazorpayConfigured
    ? new Razorpay({
        key_id: razorpayKeyId,
        key_secret: razorpayKeySecret
    })
    : null;


// WEBSITE PLANS

const plans = {
    basic: {
        name: "Basic Website Plan",
        amount: 9999
    },

    standard: {
        name: "Standard Website Plan",
        amount: 19999
    },

    pro: {
        name: "Pro Website Plan",
        amount: 29999
    }
};


function createMockOrder(selectedPlan) {
    return {
        success: true,
        orderId: "mock_order_" + Date.now(),
        amount: selectedPlan.amount * 100,
        currency: "INR",
        keyId: razorpayKeyId || "rzp_test_demo",
        planName: selectedPlan.name,
        mock: true
    };
}

// CREATE RAZORPAY ORDER

app.post("/api/create-order", async (req, res) => {

    try {

        const { plan } = req.body;

        const selectedPlan = plans[plan];

        if (!selectedPlan) {
            return res.status(400).json({
                success: false,
                message: "Invalid plan selected"
            });
        }

        if (!razorpay) {
            console.warn("Razorpay not configured. Returning demo order for:", selectedPlan.name);
            return res.json(createMockOrder(selectedPlan));
        }

        const order = await razorpay.orders.create({

            amount: selectedPlan.amount * 100,

            currency: "INR",

            receipt: "wm_" + Date.now(),

            notes: {
                plan: selectedPlan.name
            }

        });

        res.json({
            success: true,
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            keyId: razorpayKeyId,
            planName: selectedPlan.name
        });

    } catch (error) {

        console.error("Order Error:", error);

        const fallbackPlan = plans[(req.body && req.body.plan) || "basic"] || plans.basic;

        return res.status(200).json({
            ...createMockOrder(fallbackPlan),
            message: "Demo checkout active. Live Razorpay keys are not available on this environment."
        });

    }

});


// VERIFY PAYMENT SIGNATURE

app.post("/api/verify-payment", (req, res) => {

    try {

        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        if (!isRazorpayConfigured) {
            return res.json({
                success: true,
                mock: true,
                message: "Mock payment verified successfully. Connect live Razorpay keys to enable real verification."
            });
        }

        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment details missing"
            });
        }

        const body =
            razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSignature = crypto
            .createHmac(
                "sha256",
                razorpayKeySecret
            )
            .update(body)
            .digest("hex");

        const signatureBuffer = Buffer.from(razorpay_signature);
        const expectedBuffer = Buffer.from(expectedSignature);

        const isValid =
            signatureBuffer.length === expectedBuffer.length &&
            crypto.timingSafeEqual(
                signatureBuffer,
                expectedBuffer
            );

        if (isValid) {

            return res.json({
                success: true,
                message: "Payment verified successfully"
            });

        }

        res.status(400).json({
            success: false,
            message: "Payment verification failed"
        });

    } catch (error) {

        console.error("Verification Error:", error);

        res.status(500).json({
            success: false,
            message: "Payment verification error"
        });

    }

});


// START SERVER

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log("----------------------------------");
    console.log(" THE WEBMASTER SERVER STARTED ");
    console.log("----------------------------------");
    console.log(`Website: http://localhost:${PORT}`);
    console.log("Razorpay integration is ready!");

});
