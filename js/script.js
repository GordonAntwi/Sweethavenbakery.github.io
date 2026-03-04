/* ============================================================
   SWEET HAVEN BAKERY - MAIN JAVASCRIPT
   Handles interactions, cart, navigation, and animations
   ============================================================ */

// ==================== GLOBAL VARIABLES ====================
let cart = [];
// Bring in the original product catalog for full shop functionality
const products = {
    pastries: [
        { id: 'p1', name: 'Butter Croissant', price: 4.25, emoji: '🥐' },
        { id: 'p2', name: 'Pain au Chocolat', price: 4.75, emoji: '🥖' },
        { id: 'p3', name: 'Fruit Danish', price: 5.00, emoji: '🧁' },
        { id: 'p4', name: 'Chocolate Éclair', price: 5.50, emoji: '🍩' },
        { id: 'p5', name: 'Almond Croissant', price: 5.25, emoji: '🥨' },
        { id: 'p6', name: 'Cinnamon Roll', price: 4.50, emoji: '🍰' }
    ],
    cakes: [
        { id: 'c1', name: 'Red Velvet Cake', price: 42.00, emoji: '🎂' },
        { id: 'c2', name: 'Chocolate Fudge Cake', price: 45.00, emoji: '🍰' },
        { id: 'c3', name: 'Vanilla Bean Cake', price: 38.00, emoji: '🧁' },
        { id: 'c4', name: 'Carrot Cake', price: 40.00, emoji: '🎂' },
        { id: 'c5', name: 'Lemon Layer Cake', price: 41.00, emoji: '🍋' },
        { id: 'c6', name: 'Hazelnut Praline Cake', price: 44.00, emoji: '🌰' }
    ],
    pies: [
        { id: 'pi1', name: 'Classic Apple Pie', price: 28.00, emoji: '🥧' },
        { id: 'pi2', name: 'Bourbon Pecan Pie', price: 30.00, emoji: '🥧' },
        { id: 'pi3', name: 'Meat Pie', price: 29.00, emoji: '🥧' },
        { id: 'pi4', name: 'Cookies', price: 27.00, emoji: '🍪' },
        { id: 'pi5', name: 'Strawberry Rhubarb Pie', price: 28.00, emoji: '🍓' },
        { id: 'pi6', name: 'Fry Chips', price: 26.00, emoji: '🥧' }
    ],
    drinks: [
        { id: 'd1', name: 'Sobolo', price: 3.50, emoji: '🌸' },
        { id: 'd2', name: 'Zonkomi', price: 5.00, emoji: '☕' },
        { id: 'd3', name: 'Home Made Yoghurt', price: 4.00, emoji: '🥛' },
        { id: 'd4', name: 'Millet Drink', price: 4.75, emoji: '🍶' },
        { id: 'd5', name: 'Tigernut Drink', price: 5.50, emoji: '🥜' },
        { id: 'd6', name: 'Fresh Lemonade', price: 4.25, emoji: '🍋' }
    ]
};

// Payment selection state (from original site)
let selectedPaymentMethod = 'card';
let selectedMomoProvider = 'mtn';
let currentTestimonial = 0;
let autoPlayInterval;

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    setupEventListeners();
    updateCart();
    startAutoPlay();
    setupScrollAnimations();
    setupSmoothScroll();
    hideLoaderOnLoad();
    setupParallax();
}

// ==================== EVENT LISTENERS ====================
function setupEventListeners() {
    // Mobile menu toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu');
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', toggleMenu);
    }

    // Close modal on background click
    window.addEventListener('click', function(event) {
        const modal = document.getElementById('orderModal');
        if (modal && event.target === modal) {
            closeOrderModal();
        }
    });

    // Contact form
    const contactForm = document.querySelector('.contact-form form');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactSubmit);
    }

    // Newsletter form
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', handleNewsletterSubmit);
    }
}

// ==================== NAVIGATION ====================
function toggleMenu() {
    const navLinks = document.getElementById('navLinks');
    if (navLinks) {
        navLinks.classList.toggle('active');
    }
}

function closeMenuOnNavClick() {
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            const navLinks = document.getElementById('navLinks');
            if (navLinks) {
                navLinks.classList.remove('active');
            }
        });
    });
}

// ==================== CART MANAGEMENT ====================

function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    updateCart();
}

function updateQuantity(itemId, newQuantity) {
    const item = cart.find(item => item.id === itemId);
    if (item) {
        item.quantity = Math.max(1, newQuantity);
        updateCart();
    }
}

function updateCart() {
    const cartBadge = document.getElementById('cartBadge');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    if (cartBadge) {
        cartBadge.textContent = totalItems;
        cartBadge.style.display = totalItems > 0 ? 'flex' : 'none';
    }
    
    renderCartItems();
}

function renderCartItems() {
    const cartItemsDiv = document.getElementById('cartItems');
    if (!cartItemsDiv) return;
    
    if (cart.length === 0) {
        cartItemsDiv.innerHTML = `
            <div class="empty-cart">
                <div style="font-size: 3rem; margin-bottom: 1rem;">🛒</div>
                <h3>Your cart is empty</h3>
                <p>Browse our products and add items to your cart!</p>
            </div>
        `;
        return;
    }
    
    let cartHTML = '<div class="cart-summary">';
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    cart.forEach((item, index) => {
        cartHTML += `
            <div class="cart-item" style="display: flex; justify-content: space-between; align-items: center; padding: 1rem 0; border-bottom: 1px solid #eee;">
                <div>
                    <div style="font-weight: bold; font-size: 1.1rem;">${item.name}</div>
                    <div style="color: #666; font-size: 0.9rem;">₵${item.price.toFixed(2)} each</div>
                </div>
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <button onclick="updateQuantity('${item.id}', ${item.quantity - 1})" style="width: 30px; height: 30px; border: none; background: #eee; cursor: pointer; border-radius: 50%;">-</button>
                        <span style="font-weight: bold; min-width: 30px; text-align: center;">${item.quantity}</span>
                        <button onclick="updateQuantity('${item.id}', ${item.quantity + 1})" style="width: 30px; height: 30px; border: none; background: #eee; cursor: pointer; border-radius: 50%;">+</button>
                    </div>
                    <div style="font-weight: bold; min-width: 80px; text-align: right;">₵${(item.price * item.quantity).toFixed(2)}</div>
                    <button onclick="removeFromCart('${item.id}')" style="background: none; border: none; color: #ff4444; cursor: pointer; font-size: 1.5rem; padding: 0;">×</button>
                </div>
            </div>
        `;
    });
    
    cartHTML += `
        <div style="display: flex; justify-content: space-between; font-weight: bold; margin-top: 1rem; padding-top: 1rem; border-top: 2px solid var(--pink);">
            <span>Subtotal:</span>
            <span style="background: linear-gradient(135deg, var(--pink), var(--blue)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">₵${subtotal.toFixed(2)}</span>
        </div>
        <button class="btn" onclick="switchTab('cart'); document.getElementById('checkout-section').style.display='block';" style="width: 100%; margin-top: 1.5rem; padding: 12px; font-size: 1rem;">Proceed to Checkout 🛒</button>
    `;
    cartHTML += '</div>';
    
    cartItemsDiv.innerHTML = cartHTML;
}

// ==================== ORDER MODAL ====================
function openOrderModal(tab = 'pastries') {
    const modal = document.getElementById('orderModal');
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        switchTab(tab);
        renderProducts();
    }
}

function closeOrderModal() {
    const modal = document.getElementById('orderModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// ==================== TESTIMONIALS CAROUSEL ====================
function showTestimonial(index) {
    const testimonials = document.querySelectorAll('.testimonial');
    const dots = document.querySelectorAll('.carousel-dot');
    
    testimonials.forEach(t => t.classList.remove('active'));
    dots.forEach(d => d.classList.remove('active'));
    
    if (testimonials[index]) {
        testimonials[index].classList.add('active');
    }
    if (dots[index]) {
        dots[index].classList.add('active');
    }
    
    currentTestimonial = index;
}

function nextTestimonial() {
    const count = document.querySelectorAll('.testimonial').length;
    const next = (currentTestimonial + 1) % count;
    showTestimonial(next);
    resetAutoPlay();
}

function prevTestimonial() {
    const count = document.querySelectorAll('.testimonial').length;
    const prev = (currentTestimonial - 1 + count) % count;
    showTestimonial(prev);
    resetAutoPlay();
}

function goToTestimonial(index) {
    showTestimonial(index);
    resetAutoPlay();
}

function startAutoPlay() {
    const count = document.querySelectorAll('.testimonial').length;
    if (count <= 1) return;
    
    autoPlayInterval = setInterval(() => {
        nextTestimonial();
    }, 5000);
}

function resetAutoPlay() {
    clearInterval(autoPlayInterval);
    startAutoPlay();
}

// ==================== FORMS ====================
function handleContactSubmit(event) {
    event.preventDefault();
    
    const button = event.target.querySelector('button');
    const originalText = button.textContent;
    
    button.textContent = '✓ Sending...';
    button.style.opacity = '0.7';
    button.style.pointerEvents = 'none';
    
    setTimeout(() => {
        alert('✓ Thank you for your message!\n\nWe will get back to you within 24 hours.');
        event.target.reset();
        button.textContent = originalText;
        button.style.opacity = '1';
        button.style.pointerEvents = 'auto';
    }, 1500);
}

function handleNewsletterSubmit(event) {
    event.preventDefault();
    
    const button = event.target.querySelector('button');
    const originalText = button.textContent;
    
    button.textContent = '✓ Subscribed!';
    
    setTimeout(() => {
        alert('✓ Thank you for subscribing!\n\nCheck your email for exclusive offers.');
        event.target.reset();
        button.textContent = originalText;
    }, 1000);
}

// ==================== NOTIFICATIONS ====================
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 30px;
        background: linear-gradient(135deg, var(--pink), var(--blue));
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.3);
        z-index: 10001;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// ==================== SMOOTH SCROLL ====================
function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
                
                // Close mobile menu
                const navLinks = document.getElementById('navLinks');
                if (navLinks) {
                    navLinks.classList.remove('active');
                }
            }
        });
    });
}

// ==================== PAGE LOADER ====================
function hideLoaderOnLoad() {
    window.addEventListener('load', function() {
        setTimeout(function() {
            const loader = document.getElementById('loader');
            if (loader) {
                loader.classList.add('hidden');
            }
        }, 1000);
    });
}

// ==================== SCROLL ANIMATIONS ====================
function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe animated elements
    document.querySelectorAll('.product-card, .featured-item, .event-card, .delivery-card, .stat-item').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
    
    // Stats animation
    document.querySelectorAll('.stat-number').forEach(stat => {
        observer.observe(stat);
    });
}

// ==================== STATS COUNTER ====================
function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-target')) || 0;
    const duration = 2000;
    const increment = target / (duration / 16);
    let current = 0;
    
    const updateCounter = () => {
        current += increment;
        if (current < target) {
            element.textContent = Math.floor(current).toLocaleString();
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target.toLocaleString();
        }
    };
    
    updateCounter();
}

// Animate stats when they come into view
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
            entry.target.classList.add('counted');
            animateCounter(entry.target);
        }
    });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-number').forEach(stat => {
    statsObserver.observe(stat);
});

// ==================== PARALLAX EFFECT ====================
function setupParallax() {
    window.addEventListener('scroll', function() {
        const parallax = document.querySelector('.parallax-section');
        if (parallax) {
            const scrolled = window.pageYOffset;
            const coords = parallax.offsetTop;
            const height = parallax.offsetHeight;
            
            if (scrolled > coords - window.innerHeight && scrolled < coords + height) {
                const yPos = -(scrolled - coords) * 0.5;
                parallax.style.backgroundPositionY = yPos + 'px';
            }
        }
    });
}

// ==================== HEADER SCROLL EFFECT ====================
function setupHeaderScroll() {
    const header = document.querySelector('header');
    if (!header) return;
    
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 100) {
            header.style.boxShadow = '0 4px 20px rgba(0,0,0,0.2)';
        } else {
            header.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)';
        }
    });
}

setupHeaderScroll();

// ==================== KEYBOARD SHORTCUTS ====================
document.addEventListener('keydown', (event) => {
    // ESC to close modal
    if (event.key === 'Escape') {
        closeOrderModal();
    }
});

// ==================== CONSOLE MESSAGE ====================
console.log('%c🥐 Sweet Haven Bakery', 'font-size: 20px; font-weight: bold; color: #8B4513;');
console.log('%cFreshly baked with love ❤️', 'font-size: 14px; color: #D2691E;');
console.log('%cBuilt with clean, organized code', 'font-size: 12px; color: #666;');

// Render cart on page load
document.addEventListener('DOMContentLoaded', renderCartItems);

// ==================== ORIGINAL CHECKOUT & PAYMENT HELPERS ====================
function selectPaymentMethod(method) {
    selectedPaymentMethod = method;
    document.querySelectorAll('.payment-method').forEach(pm => pm.classList.remove('selected'));
    const el = document.querySelector(`#payment-${method}`);
    if (el && el.parentElement) el.parentElement.classList.add('selected');

    document.querySelectorAll('.credit-card-form').forEach(form => form.classList.remove('active'));

    const formMap = {
        'card': 'card-form',
        'paypal': 'paypal-section',
        'apple': 'apple-section',
        'google': 'google-section',
        'cod': 'cod-section',
        'mtn': 'mtn-section'
    };

    const formId = formMap[method];
    if (formId) document.getElementById(formId)?.classList.add('active');
}

function selectMomoProvider(provider) {
    selectedMomoProvider = provider;
    document.querySelectorAll('.momo-provider').forEach(p => p.classList.remove('selected'));
    const id = provider === 'mtn' ? 'mtn-momo' : provider === 'vodafone' ? 'vodafone-cash' : 'airteltigo';
    const el = document.getElementById(id);
    if (el && el.parentElement) el.parentElement.classList.add('selected');
}

function formatPhoneNumber(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length > 2 && value.length <= 5) {
        value = value.slice(0, 2) + ' ' + value.slice(2);
    } else if (value.length > 5) {
        value = value.slice(0, 2) + ' ' + value.slice(2, 5) + ' ' + value.slice(5, 9);
    }
    input.value = value;
}

function processMobileMoney() {
    const momoPhone = document.getElementById('momo-phone')?.value;
    const momoName = document.getElementById('momo-name')?.value;
    const countryCode = document.getElementById('momo-country-code')?.value || '';

    if (!momoPhone || !momoName) {
        alert('❌ Please fill in all Mobile Money information');
        return;
    }

    const phoneDigits = momoPhone.replace(/\s/g, '');
    if (phoneDigits.length < 9) {
        alert('❌ Please enter a valid phone number');
        return;
    }

    const providerNames = { 'mtn': 'MTN MoMo', 'vodafone': 'Vodafone Cash', 'airteltigo': 'AirtelTigo Money' };
    const providerName = providerNames[selectedMomoProvider];
    const fullPhone = countryCode + ' ' + momoPhone;

    showNotification(`Sending payment request to ${fullPhone}...`);

    setTimeout(() => {
        const promptMessage = `📱 Mobile Money Payment Request\n\n`;
        const total = calculateTotal();
        const confirmation = confirm(`${promptMessage}Provider: ${providerName}\nAmount: GHS ${total.toFixed(2)}\nMerchant: Sweet Haven Bakery\nPhone: ${fullPhone}\n\nA payment prompt has been sent to your phone.\n\nClick OK to simulate successful payment approval.`);
        if (confirmation) {
            showMomoVerification(providerName, fullPhone);
        } else {
            alert('❌ Payment cancelled. Please try again.');
        }
    }, 1500);
}

function showMomoVerification(provider, phone) {
    const modal = document.getElementById('orderModal');
    const modalBody = modal.querySelector('.modal-body');
    const originalContent = modalBody.innerHTML;

    modalBody.innerHTML = `
        <div style="text-align: center; padding: 3rem;">
            <div style="font-size: 4rem; margin-bottom: 1rem;">📱</div>
            <h2 style="color: var(--primary); margin-bottom: 1rem;">Enter Your PIN</h2>
            <p style="color: #666; margin-bottom: 2rem;">Please enter your ${provider} PIN to complete the payment</p>
            <div class="verification-code">
                <input type="password" maxlength="1" oninput="moveToNext(this, 0)" id="pin-0">
                <input type="password" maxlength="1" oninput="moveToNext(this, 1)" id="pin-1">
                <input type="password" maxlength="1" oninput="moveToNext(this, 2)" id="pin-2">
                <input type="password" maxlength="1" oninput="moveToNext(this, 3)" id="pin-3">
            </div>
            <p style="color: #999; font-size: 0.9rem; margin-bottom: 2rem;">Payment will be deducted from ${phone}</p>
            <button class="btn" onclick="completeMomoPayment('${provider}', '${phone}')" style="margin: 0;">Confirm Payment</button>
            <br><br>
            <button onclick="location.reload()" style="background: none; border: none; color: #999; cursor: pointer; text-decoration: underline;">Cancel</button>
        </div>
    `;

    setTimeout(() => document.getElementById('pin-0')?.focus(), 100);
}

function moveToNext(input, index) {
    if (input.value.length === 1 && index < 3) {
        document.getElementById(`pin-${index + 1}`)?.focus();
    }
}

function completeMomoPayment(provider, phone) {
    const pin = ['pin-0', 'pin-1', 'pin-2', 'pin-3'].map(id => document.getElementById(id)?.value || '').join('');
    if (pin.length < 4) {
        alert('❌ Please enter your 4-digit PIN');
        return;
    }

    showNotification('Processing payment...');

    setTimeout(() => {
        const total = calculateTotal();
        const orderNumber = 'SW' + Math.floor(Math.random() * 1000000);
        const transactionId = 'MM' + Math.floor(Math.random() * 10000000000);

        alert(`✅ Payment Successful!\n\nOrder Number: #${orderNumber}\nTransaction ID: ${transactionId}\nProvider: ${provider}\nPhone: ${phone}\nAmount: GHS ${total.toFixed(2)}\n\nThank you for your payment!\nYou will receive an SMS confirmation shortly.`);

        cart = [];
        updateCart();
        closeOrderModal();
        setTimeout(() => location.reload(), 500);
    }, 2000);
}

function formatCardNumber(input) {
    let value = input.value.replace(/\s/g, '');
    let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    input.value = formattedValue;
}

function formatExpiry(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length >= 2) value = value.slice(0, 2) + '/' + value.slice(2, 4);
    input.value = value;
}

function updateCardDisplay() {
    const cardNumber = document.getElementById('card-number')?.value || '';
    const cardName = document.getElementById('card-name')?.value || '';
    const cardExpiry = document.getElementById('card-expiry')?.value || '';

    document.getElementById('display-card-number') && (document.getElementById('display-card-number').textContent = cardNumber || '•••• •••• •••• ••••');
    document.getElementById('display-card-name') && (document.getElementById('display-card-name').textContent = cardName.toUpperCase() || 'YOUR NAME');
    document.getElementById('display-card-expiry') && (document.getElementById('display-card-expiry').textContent = cardExpiry || 'MM/YY');
}

function useSavedCard(type, last4) {
    const cardNumber = `•••• •••• •••• ${last4}`;
    document.getElementById('display-card-number') && (document.getElementById('display-card-number').textContent = cardNumber);
    showNotification(`${type.toUpperCase()} ending in ${last4} selected`);
}

function processPayPal() {
    showNotification('Redirecting to PayPal...');
    setTimeout(() => {
        alert("🅿️ PayPal Integration\n\nIn a production environment, you would be redirected to PayPal to complete your payment securely.\n\nFor this demo, we'll proceed with the order.");
        completeOrder('PayPal');
    }, 1500);
}

function processApplePay() {
    showNotification('Processing Apple Pay...');
    setTimeout(() => { alert('🍎 Apple Pay Integration\n\nDemo flow.'); completeOrder('Apple Pay'); }, 1500);
}

function processGooglePay() {
    showNotification('Processing Google Pay...');
    setTimeout(() => { alert('🔷 Google Pay Integration\n\nDemo flow.'); completeOrder('Google Pay'); }, 1500);
}

function completeOrder(paymentMethod) {
    const total = calculateTotal();
    const orderNumber = 'SW' + Math.floor(Math.random() * 1000000);
        alert(`✅ Payment Successful!\n\nOrder #${orderNumber}\nPayment Method: ${paymentMethod}\nTotal Paid: ₵${total.toFixed(2)}\n\nThank you for your order!`);
    cart = [];
    updateCart();
    closeOrderModal();
}

function calculateTotal() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliverySelect = document.querySelector('select[required]');
    const deliveryMethod = deliverySelect?.value || 'pickup';
    const deliveryFee = deliveryMethod === 'shipping' ? 15 : deliveryMethod === 'delivery' ? 10 : 0;
    const tax = subtotal * 0.08;
    return subtotal + deliveryFee + tax;
}

function updateOrderSummary() {
    const summaryDiv = document.getElementById('order-summary-items') || document.getElementById('order-summary');
    if (!summaryDiv) return;

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = 10;
    const tax = subtotal * 0.08;
    const total = subtotal + deliveryFee + tax;

    summaryDiv.innerHTML = `
        <div class="summary-row"><span>Subtotal</span><span>₵${subtotal.toFixed(2)}</span></div>
        <div class="summary-row"><span>Delivery Fee</span><span>₵${deliveryFee.toFixed(2)}</span></div>
        <div class="summary-row"><span>Tax (8%)</span><span>₵${tax.toFixed(2)}</span></div>
        <div class="summary-row total"><span>Total</span><span class="amount">₵${total.toFixed(2)}</span></div>
    `;
}

// Universal addToCart: supports (productName, price) or (category, productId)
function addToCartUniversal(a, b) {
    // (name, price)
    if (typeof b === 'number') {
        const productName = a;
        const price = b;
        const existingItem = cart.find(item => item.name === productName && typeof item.id === 'number');
        if (existingItem) existingItem.quantity++;
        else cart.push({ id: Date.now(), name: productName, price: price, quantity: 1 });
        updateCart();
        showNotification(`✓ ${productName} added to cart!`);
        return;
    }

    // (category, productId)
    const category = a;
    const productId = b;
    const product = products[category]?.find(p => p.id === productId);
    if (!product) return;
    const existing = cart.find(item => item.id === productId);
    if (existing) existing.quantity++;
    else cart.push({ ...product, quantity: 1 });
    updateCart();
    showNotification(`${product.emoji} ${product.name} added to cart!`);
}

// Keep legacy simple addToCart name for pages that expect (name, price)
const addToCart = addToCartUniversal;

function renderProducts() {
    Object.keys(products).forEach(category => {
        const grid = document.getElementById(`${category}-grid`);
        if (!grid) return;
        grid.innerHTML = products[category].map(product => `
            <div class="order-item" onclick="addToCart('${category}','${product.id}')">
                <div style="font-size: 3rem; text-align: center; margin-bottom: 1rem;">${product.emoji}</div>
                <div class="order-item-name">${product.name}</div>
                <div style="text-align: center; margin-top: 1rem;">
                    <button class="btn" style="padding: 8px 20px; font-size: 0.9rem; margin: 0;" onclick="event.stopPropagation(); addToCart('${category}','${product.id}')">Add to Cart</button>
                </div>
            </div>
        `).join('');
    });
}

function switchTab(tabName) {
    // Update tab button styles
    document.querySelectorAll('.order-tab').forEach(btn => {
        btn.style.borderBottom = 'none';
        btn.style.color = '#999';
    });
    const activeBtn = document.querySelector(`[data-tab="${tabName}"]`);
    if (activeBtn) {
        activeBtn.style.borderBottom = '3px solid var(--pink)';
        activeBtn.style.color = 'var(--primary)';
    }

    // Update tab content visibility
    document.querySelectorAll('.tab-content').forEach(content => content.style.display = 'none');
    const activeTab = document.getElementById(`${tabName}-tab`);
    if (activeTab) activeTab.style.display = 'block';
    
    // Update summary and show checkout if cart tab is opened
    if (tabName === 'cart') {
        updateOrderSummary();
        const checkoutSection = document.getElementById('checkout-section');
        if (checkoutSection && cart.length > 0) {
            checkoutSection.style.display = 'block';
        }
    }
}

