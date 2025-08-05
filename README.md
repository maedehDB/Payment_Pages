# Story Font Pro - Payment Landing Page

A modern, responsive payment landing page for Story Font Pro subscription service with Persian/Farsi language support.

## Features

- **Modern Design**: Clean, gradient-based design with pink/magenta color scheme
- **Responsive Layout**: Works perfectly on desktop, tablet, and mobile devices
- **Persian Language Support**: Full RTL (Right-to-Left) support for Persian text
- **Interactive Elements**: Hover effects, animations, and smooth transitions
- **Subscription Options**: Multiple subscription plans with pricing
- **Card-to-Card Payment**: Dedicated page for card-to-card payment method
- **Copy Functionality**: One-click card number copying with Persian to English conversion
- **Support Integration**: Direct links to Instagram and Telegram support

## Pages

### Main Page (`index.html`)
- Subscription plan selection
- Pricing display with discounts
- Continue to payment option
- Card-to-card payment link

### Payment Page (`payment.html`)
- Mobile number input for payment
- VPN warning message
- Payment processing with loading animation
- Support contact option
- Back navigation to subscription selection

### Card-to-Card Payment Page (`card-to-card.html`)
- Dedicated card-to-card payment interface
- Card number display with copy functionality
- Subscription options overview
- Support contact buttons (Instagram & Telegram)

## Files Structure

```
payment/
├── index.html              # Main subscription selection page
├── payment.html            # Payment processing page
├── card-to-card.html       # Card-to-card payment page
├── styles.css              # Main page styles
├── payment-styles.css      # Payment page styles
├── card-to-card-styles.css # Card-to-card page styles
├── script.js               # Main page JavaScript
├── payment-script.js       # Payment page JavaScript
├── card-to-card-script.js  # Card-to-card page JavaScript
└── README.md              # This file
```

## Features

### Payment Processing
- Click "ادامه خرید" (Continue Purchase) in the main page
- Navigate to dedicated payment page with mobile input
- Enter mobile number and process payment
- Loading animation and success notifications
- Back navigation to subscription selection

### Card-to-Card Payment
- Click on "کارت به کارت" (Card-to-Card) in the main page
- Navigate to dedicated card-to-card payment page
- Copy card number with Persian to English conversion
- Contact support via Instagram or Telegram

### Interactive Elements
- Hover effects on buttons and subscription options
- Smooth animations and transitions
- Copy functionality with success notifications
- Responsive design for all screen sizes

## Customization

### Support Links
Update the support links in `card-to-card-script.js`:
```javascript
const instagramUrl = 'https://instagram.com/your_support_account';
const telegramUrl = 'https://t.me/your_support_bot';
```

### Card Number
Update the card number in `card-to-card.html` and `card-to-card-script.js`:
```html
<div class="card-number">۶۲۱۹ - ۸۶۷۰ - ۱۰۰۱ - ۶۶۸۷</div>
```

### Subscription Prices
Update prices in both HTML files to match your actual pricing.

## Browser Support
- Chrome (recommended)
- Firefox
- Safari
- Edge

## Usage
1. Open `index.html` in a web browser
2. Select a subscription plan
3. Click "ادامه خرید" (Continue Purchase) or "کارت به کارت" (Card-to-Card)
4. Follow the payment instructions

## License
This project is for internal use only. 