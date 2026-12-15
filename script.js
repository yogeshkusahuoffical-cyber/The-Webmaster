// ==========================================
// THE WEBMASTER - COMPLETE JAVASCRIPT
// WhatsApp + Razorpay Payment + Animations
// ==========================================


// 1. WHATSAPP NUMBER
const whatsappNumber = "919329757422";


// 2. SELECT PLAN
function selectPlan(planName) {
    const planField = document.querySelector("#plan");

    if (planField) {
        planField.value = planName;
    }

    const contactSection = document.querySelector("#contact");

    if (contactSection) {
        contactSection.scrollIntoView({
            behavior: "smooth"
        });
    }
}


// 3. RAZORPAY PAYMENT SYSTEM
async function startPayment(plan) {

    const planButtons = document.querySelectorAll(".price-btn");

    planButtons.forEach(button => {
        button.disabled = true;
        button.style.opacity = "0.6";
        button.style.cursor = "not-allowed";
    });

    try {

        // CREATE ORDER FROM SERVER
        const response = await fetch("/api/create-order", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                plan: plan
            })
        });

        const orderData = await response.json();

        if (!response.ok || !orderData.success) {
            throw new Error(orderData.message || "Order create nahi hua.");
        }

        if (orderData.mock) {
            alert(
                "Demo payment mode is active.\n\n" +
                "Your checkout request was accepted, but live Razorpay keys are not configured in this environment.\n\n" +
                "Connect real Razorpay credentials to enable live payments."
            );
            return;
        }


        // RAZORPAY CHECKOUT OPTIONS
        const options = {

            key: orderData.keyId,

            amount: orderData.amount,

            currency: orderData.currency,

            name: "THE WEBMASTER",

            description: orderData.planName,

            image: "logo.png",

            order_id: orderData.orderId,

            theme: {
                color: "#8b5cf6"
            },

            prefill: {
                contact: "9329757422"
            },

            notes: {
                website: "THE WEBMASTER"
            },


            // PAYMENT SUCCESS HANDLER
            handler: async function (paymentResponse) {

                try {

                    const verifyResponse = await fetch("/api/verify-payment", {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify({
                            razorpay_order_id: paymentResponse.razorpay_order_id,

                            razorpay_payment_id: paymentResponse.razorpay_payment_id,

                            razorpay_signature: paymentResponse.razorpay_signature
                        })
                    });

                    const verifyData = await verifyResponse.json();

                    if (verifyResponse.ok && verifyData.success) {

                        alert(
                            "Payment Successful!\n\n" +
                            "Thank you for choosing THE WEBMASTER.\n" +
                            "Your payment has been verified.\n\n" +
                            "Payment ID: " +
                            paymentResponse.razorpay_payment_id
                        );

                    } else {

                        alert(
                            "Payment received, but verification failed.\n" +
                            "Please contact THE WEBMASTER with your Payment ID:\n" +
                            paymentResponse.razorpay_payment_id
                        );

                    }

                } catch (error) {

                    console.error("Payment Verification Error:", error);

                    alert(
                        "Payment verification could not be completed.\n" +
                        "Please contact THE WEBMASTER with your Payment ID:\n" +
                        paymentResponse.razorpay_payment_id
                    );

                }

            },


            // PAYMENT FAILURE HANDLER
            modal: {
                ondismiss: function () {
                    console.log("Razorpay payment window closed.");
                }
            }

        };


        // OPEN RAZORPAY CHECKOUT
        const razorpayInstance = new Razorpay(options);

        razorpayInstance.on("payment.failed", function (response) {

            console.error("Payment Failed:", response.error);

            alert(
                "Payment Failed!\n\n" +
                (response.error.description || "Please try again.")
            );

        });

        razorpayInstance.open();


    } catch (error) {

        console.error("Payment Error:", error);

        alert(
            "Unable to start payment.\n\n" +
            error.message +
            "\n\nPlease try again."
        );

    } finally {

        planButtons.forEach(button => {
            button.disabled = false;
            button.style.opacity = "1";
            button.style.cursor = "pointer";
        });

    }

}


// 4. CONTACT FORM - WHATSAPP
document.addEventListener("DOMContentLoaded", function () {

    const contactForm = document.querySelector("#contactForm");

    if (contactForm) {

        contactForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const name = document.querySelector("#name")?.value.trim() || "";

            const business = document.querySelector("#business")?.value.trim() || "";

            const plan = document.querySelector("#plan")?.value || "";

            const message = document.querySelector("#message")?.value.trim() || "";


            if (!name || !business || !plan) {

                alert("Please fill all required fields.");

                return;

            }


            const whatsappMessage =
                "Hello THE WEBMASTER!\n\n" +
                "I want to discuss a website project.\n\n" +
                "Name: " + name + "\n" +
                "Business: " + business + "\n" +
                "Selected Plan: " + plan + "\n" +
                "Message: " + message;


            const whatsappURL =
                "https://wa.me/" +
                whatsappNumber +
                "?text=" +
                encodeURIComponent(whatsappMessage);


            window.open(whatsappURL, "_blank");

            contactForm.reset();

        });

    }


    // 5. SMOOTH SCROLL NAVIGATION
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {

        anchor.addEventListener("click", function (event) {

            const targetId = this.getAttribute("href");

            if (!targetId || targetId === "#") {
                return;
            }

            const targetElement = document.querySelector(targetId);

            if (targetElement) {

                event.preventDefault();

                targetElement.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            }

        });

    });


    // 6. SCROLL REVEAL ANIMATION
    const revealElements = document.querySelectorAll(
        ".service-card, .pricing-card, .price-card, .section-heading, .contact-box"
    );


    if ("IntersectionObserver" in window) {

        const revealObserver = new IntersectionObserver(
            function (entries, observer) {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add("active");

                        observer.unobserve(entry.target);

                    }

                });

            },
            {
                threshold: 0.15
            }
        );


        revealElements.forEach(element => {

            element.classList.add("reveal");

            revealObserver.observe(element);

        });

    } else {

        revealElements.forEach(element => {
            element.classList.add("active");
        });

    }


    // 7. AUTOMATIC FOOTER YEAR
    const yearElement = document.querySelector("#year");

    if (yearElement) {

        yearElement.textContent = new Date().getFullYear();

    }


    // 8. CONSOLE MESSAGE
    console.log(
        "%c THE WEBMASTER ",
        "background:#8b5cf6;color:white;font-size:20px;font-weight:bold;padding:10px;"
    );

    console.log("Website JavaScript Loaded Successfully!");

});