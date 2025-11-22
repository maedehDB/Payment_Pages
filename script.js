// Store selected subscription data
let selectedSubscription = {
    plan: "6months",
    price: 399000,
    monthly: 66500,
    name: "اشتراک ۶ ماهه",
    paymentUrl: "https://app.storyyar.com/api/v1/pay/landing",
  };
  
  // Function to show main section
  function showMainSection() {
    document.getElementById("main-section").style.display = "block";
    document.getElementById("payment-section").style.display = "none";
    document.getElementById("card-to-card-section").style.display = "none";
    fetchSubscriptionData(); // Reload subscriptions for main section
  }
  
  // Function to show payment section
  function showPaymentSection() {
    document.getElementById("main-section").style.display = "none";
    document.getElementById("payment-section").style.display = "block";
    document.getElementById("card-to-card-section").style.display = "none";
    updatePaymentPage();
    setTimeout(() => {
      const mobileInput = document.getElementById("mobileNumber");
      if (mobileInput) mobileInput.focus();
    }, 100);
  }
  
  // Function to show card-to-card section
  function showCardToCardSection() {
    document.getElementById("main-section").style.display = "none";
    document.getElementById("payment-section").style.display = "none";
    document.getElementById("card-to-card-section").style.display = "block";
    fetchSubscriptionData(); // Reload subscriptions for card-to-card section
  }
  
  // Function to fetch subscription data from API
  function fetchSubscriptionData() {
    console.log("در حال دریافت داده‌های اشتراک...");
  
    const containers = [
      document.querySelector(".subscription-options"),
      document.querySelector(".subscriptions-section"),
    ].filter((container) => container); // Only include existing containers
  
    containers.forEach((container) => {
      const priceElements = container.querySelectorAll(
        ".discounted-price, .option-price"
      );
      priceElements.forEach((el) => (el.textContent = "در حال بارگذاری..."));
    });
  
    fetch("https://app.storyyar.com/api/v1/products/iran")
      .then((response) => {
        if (!response.ok)
          throw new Error(`HTTP error! status: ${response.status}`);
        return response.json();
      })
      .then((data) => {
        console.log("داده API:", data);
        if (data && data.data && Array.isArray(data.data)) {
          containers.forEach((container) => {
            if (container.classList.contains("subscription-options")) {
              populateMainSubscriptionOptions(data.data, container);
            } else if (container.classList.contains("subscriptions-section")) {
              populateCardToCardSubscriptionOptions(data.data, container);
            }
          });
          console.log("داده‌های اشتراک با موفقیت بارگذاری شدند");
          // Set default selected subscription
          const defaultOption =
            data.data.find((sub) => sub.title.includes("6 ماهه")) ||
            data.data[1] ||
            data.data[0];
          if (defaultOption) {
            const planId = getPlanIdFromTitle(defaultOption.title);
            selectedSubscription = {
              plan: planId,
              price: defaultOption.discountPrice || defaultOption.price,
              monthly: Math.round(
                (defaultOption.discountPrice || defaultOption.price) /
                  getMonthsForPlan(planId)
              ),
              name: defaultOption.title,
              paymentUrl: defaultOption.paymentUrl,
            };
          }
        } else {
          console.error("ساختار داده نامعتبر است:", data);
          containers.forEach((container) => {
            container
              .querySelectorAll(".discounted-price, .option-price")
              .forEach((el) => {
                if (el.textContent === "در حال بارگذاری...")
                  el.textContent = "خطا در بارگذاری";
              });
          });
        }
      })
      .catch((error) => {
        console.error("خطا در دریافت داده‌ها:", error);
        containers.forEach((container) => {
          container
            .querySelectorAll(".discounted-price, .option-price")
            .forEach((el) => {
              if (el.textContent === "در حال بارگذاری...")
                el.textContent = "خطا در بارگذاری";
            });
        });
      });
  }
  
  // Function to populate subscription options for main section
  function populateMainSubscriptionOptions(data, container) {
    if (!Array.isArray(data)) {
      console.error("داده API آرایه نیست:", data);
      return;
    }
    console.log(`در حال نمایش ${data.length} محصول در بخش اصلی`);
    container.innerHTML = "";
    data.forEach((subscription, index) => {
      const planId = getPlanIdFromTitle(subscription.title);
      console.log(`محصول ${index + 1}: ${subscription.title} => planId: ${planId}`);
      // استفاده از duration از API اگر موجود باشد، وگرنه از تابع getMonthsForPlan
      const months = subscription.duration || subscription.months || getMonthsForPlan(planId);
      const monthlyPrice = Math.round(
        (subscription.discountPrice || subscription.price) / months
      );
      const discountPercent = extractDiscountPercent(subscription.discountValue);
  
      const subscriptionHTML = `
              <div class="subscription-option ${
                index === 1 ? "selected" : ""
              }" data-plan="${planId}" data-price="${
        subscription.discountPrice || subscription.price
      }" data-monthly="${monthlyPrice}">
                  <div class="option-content">
                      <div class="subscription-title-Box">
                          <div class="radio-button">
                              <input type="radio" name="subscription" id="${planId}" value="${planId}" ${
        index === 1 ? "checked" : ""
      }>
                              <label for="${planId}"></label>
                          </div>
                          <div class="option-info">
                              <h3>اشتراک ${subscription.title}</h3>
                              <p class="monthly-price">${monthlyPrice.toLocaleString(
                                "fa-IR"
                              )} تومان ماهانه</p>
                          </div>
                      </div>
                      <div class="price-section">
                          ${
                            discountPercent > 0
                              ? `
                              <div class="discount-badge">
                                  <p class="percent">${discountPercent}%</p>
                                  <p>OFF</p>
                              </div>
                          `
                              : ""
                          }
                          <div class="price-info">
                              <span class="discounted-price">${(
                                subscription.discountPrice || subscription.price
                              ).toLocaleString("fa-IR")} تومان</span>
                              ${
                                subscription.discountPrice
                                  ? `<span class="original-price">${subscription.price.toLocaleString(
                                      "fa-IR"
                                    )} هزار تومان</span>`
                                  : ""
                              }
                          </div>
                      </div>
                  </div>
              </div>
          `;
      container.innerHTML += subscriptionHTML;
    });
    initializeMainEventListeners();
  }
  
  // Function to populate subscription options for card-to-card section
  function populateCardToCardSubscriptionOptions(data, container) {
    if (!Array.isArray(data)) {
      console.error("داده API آرایه نیست:", data);
      return;
    }
    console.log(`در حال نمایش ${data.length} محصول در بخش کارت به کارت`);
    const title = container.querySelector(".section-title");
    container.innerHTML = "";
    if (title) container.appendChild(title);
    data.forEach((subscription, index) => {
      const planId = getPlanIdFromTitle(subscription.title);
      // استفاده از duration از API اگر موجود باشد، وگرنه از تابع getMonthsForPlan
      const months = subscription.duration || subscription.months || getMonthsForPlan(planId);
      const monthlyPrice = Math.round(
        (subscription.discountPrice || subscription.price) / months
      );
      // استفاده از فیلد popular از API اگر موجود باشد، وگرنه چک کردن عنوان
      const isPopular = subscription.popular || subscription.isPopular || subscription.title.includes("6 ماهه");
  
      const subscriptionHTML = `
              <div class="card-subscription-option ${
                isPopular ? "popular" : ""
              }" data-plan="${planId}">
                  <div class="option-details">
                      ${
                        isPopular
                          ? `
                          <div class="option-details-container">
                              <div class="option-details-content">
                                  <h3>اشتراک ${subscription.title}</h3>
                                  <p class="monthly-price">${monthlyPrice.toLocaleString(
                                    "fa-IR"
                                  )} تومان ماهانه</p>
                              </div>
                              <span class="popular-badge">پر طرفدار</span>
                          </div>
                      `
                          : `
                          <h3>اشتراک ${subscription.title}</h3>
                          <p class="monthly-price">${monthlyPrice.toLocaleString(
                            "fa-IR"
                          )} تومان ماهانه</p>
                      `
                      }
                  </div>
                  <div class="option-price">${(
                    subscription.discountPrice || subscription.price
                  ).toLocaleString("fa-IR")} تومان</div>
              </div>
              ${index < data.length - 1 ? "<hr/>" : ""}
          `;
      container.innerHTML += subscriptionHTML;
    });
    initializeCardToCardEventListeners();
  }
  
  // Function to get plan ID from title
  function getPlanIdFromTitle(title) {
    if (title.includes("12 ماهه") || title.includes("یکساله") || title.includes("سالانه")) return "1year";
    if (title.includes("6 ماهه") || title.includes("شش ماهه")) return "6months";
    if (title.includes("1 ماهه") || title.includes("یک ماهه") || title.includes("ماهانه")) return "1month";
    // اگر هیچ الگویی تطابق نداشت، یک ID پیش‌فرض بر اساس عنوان تولید کن
    return title.replace(/\s+/g, '-').toLowerCase();
  }
  
  // Function to extract discount percentage
  function extractDiscountPercent(discountValue) {
    if (!discountValue) return 0;
    const match = discountValue.match(/%(\d+)/);
    return match ? parseInt(match[1]) : 0;
  }
  
  // Function to get number of months for each plan
  function getMonthsForPlan(planId) {
    switch (planId) {
      case "1year":
        return 12;
      case "6months":
        return 6;
      case "1month":
        return 1;
      default:
        // برای planId های دیگر، سعی کن از عنوان استنباط کنی یا 1 برگردان
        return 1;
    }
  }
  
  // Function to initialize event listeners for main section
  function initializeMainEventListeners() {
    const subscriptionOptions = document.querySelectorAll(
      ".subscription-options .subscription-option"
    );
    subscriptionOptions.forEach((option) => {
      option.addEventListener("click", function () {
        subscriptionOptions.forEach((opt) => opt.classList.remove("selected"));
        this.classList.add("selected");
        selectedSubscription = {
          plan: this.dataset.plan,
          price: parseInt(this.dataset.price),
          monthly: parseInt(this.dataset.monthly),
          name: this.querySelector("h3").textContent,
        };
        const radio = this.querySelector('input[type="radio"]');
        radio.checked = true;
      });
    });
    const radioButtons = document.querySelectorAll(
      '.subscription-options input[type="radio"]'
    );
    radioButtons.forEach((radio) => {
      radio.addEventListener("change", function () {
        const option = this.closest(".subscription-option");
        if (option) {
          subscriptionOptions.forEach((opt) => opt.classList.remove("selected"));
          option.classList.add("selected");
          selectedSubscription = {
            plan: option.dataset.plan,
            price: parseInt(option.dataset.price),
            monthly: parseInt(option.dataset.monthly),
            name: option.querySelector("h3").textContent,
          };
        }
      });
    });
  }
  
  // Function to initialize event listeners for card-to-card section
  function initializeCardToCardEventListeners() {
    const subscriptionOptions = document.querySelectorAll(
      ".subscriptions-section .card-subscription-option"
    );
    subscriptionOptions.forEach((option) => {
      option.addEventListener("click", function () {
        subscriptionOptions.forEach((opt) => opt.classList.remove("selected"));
        this.classList.add("selected");
      });
    });
  }
  
  // Update payment page with selected subscription data
  function updatePaymentPage() {
    const packageDetails = document.getElementById("packageDetails");
    const paymentAmount = document.getElementById("paymentAmount");
    if (packageDetails) {
      packageDetails.textContent = `${
        selectedSubscription.name
      } - ${selectedSubscription.price.toLocaleString()} تومان`;
    }
    if (paymentAmount) {
      paymentAmount.textContent = selectedSubscription.price.toLocaleString();
    }
  }
  
  // Validate mobile number
  function validateMobileNumber(input) {
    let value = input.value.replace(/\D/g, "");
    if (value.length > 11) value = value.slice(0, 11);
    if (value.length > 0) {
      // if (value.startsWith('0')) value = value.slice(1);
      if (value.startsWith("98")) value = value.slice(2);
      if (value.startsWith("+98")) value = value.slice(3);
    }
    input.value = value;
    if (value.length === 10) {
      input.classList.remove("error");
      input.classList.add("success");
    } else if (value.length > 0) {
      input.classList.remove("success");
      input.classList.add("error");
    } else {
      input.classList.remove("error", "success");
    }
  }
  
  // Process payment
  function processPayment() {
    const mobileNumber = document.getElementById("mobileNumber").value;
    const paymentBtn = document.getElementById("paymentBtn");
    if (!mobileNumber || mobileNumber.length < 10) {
      showNotification("لطفا شماره موبایل معتبر وارد کنید", "error");
      document.getElementById("mobileNumber").classList.add("error");
      return;
    }
    paymentBtn.classList.add("loading");
    paymentBtn.disabled = true;
    setTimeout(() => {
      paymentBtn.classList.remove("loading");
      paymentBtn.disabled = false;
      console.log(
        selectedSubscription.paymentUrl,
        "selectedSubscription.paymentUrl"
      );
  
      // Prepare payment data
      const paymentData = {
        mobile: mobileNumber,
        plan: selectedSubscription.plan,
        price: selectedSubscription.price,
      };
  
      console.log("Processing payment:", {
        subscription: selectedSubscription,
        mobileNumber,
      });
  
      // Create payment URL with parameters
      const paymentUrl = selectedSubscription.paymentUrl;
      const urlParams = new URLSearchParams(paymentData);
      const fullPaymentUrl = `${paymentUrl}?${urlParams.toString()}`;
  
      // Redirect to payment gateway in the same window
      window.location.href = fullPaymentUrl;
    }, 2000);
  }
  
  // Copy card number
  function copyCardNumber() {
    const cardNumber = "6219861909701442";
    const englishCardNumber = cardNumber
      .replace(/۶/g, "6")
      .replace(/۲/g, "2")
      .replace(/۱/g, "1")
      .replace(/۹/g, "9")
      .replace(/۸/g, "8")
      .replace(/۷/g, "7")
      .replace(/۰/g, "0");
    navigator.clipboard
      .writeText(englishCardNumber)
      .then(() => {
        const copyBtn = document.querySelector(".copy-btn");
        copyBtn.classList.add("copy-success");
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = '<span class="copy-icon">✓</span>کپی شد!';
        setTimeout(() => {
          copyBtn.classList.remove("copy-success");
          copyBtn.innerHTML = originalText;
        }, 2000);
        showNotification("شماره کارت کپی شد!", "success");
      })
      .catch((err) => {
        console.error("Failed to copy: ", err);
        showNotification("خطا در کپی کردن شماره کارت", "error");
      });
  }
  
  // Contact support
  function contactSupport() {
    const supportUrl = "https://t.me/Storyyarsupport";
    window.open(supportUrl, "_blank");
  }
  
  // Show notification
  function showNotification(message, type = "info") {
    const existingNotification = document.querySelector(".notification");
    if (existingNotification) existingNotification.remove();
    const notification = document.createElement("div");
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          background: ${
            type === "success"
              ? "#4CAF50"
              : type === "error"
              ? "#f44336"
              : "#2196F3"
          };
          color: white;
          padding: 15px 20px;
          border-radius: 10px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
          z-index: 1000;
          font-size: 14px;
          font-weight: bold;
          animation: slideIn 0.3s ease;
      `;
    const style = document.createElement("style");
    style.textContent = `
          @keyframes slideIn {
              from { transform: translateX(100%); opacity: 0; }
              to { transform: translateX(0); opacity: 1; }
          }
          @keyframes slideOut {
              from { transform: translateX(0); opacity: 1; }
              to { transform: translateX(100%); opacity: 0; }
          }
      `;
    document.head.appendChild(style);
    document.body.appendChild(notification);
    setTimeout(() => {
      notification.style.animation = "slideOut 0.3s ease";
      setTimeout(() => {
        if (notification.parentNode) notification.remove();
      }, 300);
    }, 3000);
  }
  
  // Initialize page
  document.addEventListener("DOMContentLoaded", () => {
    showMainSection();
    const mobileInput = document.getElementById("mobileNumber");
    if (mobileInput) {
      mobileInput.addEventListener("input", function () {
        validateMobileNumber(this);
      });
      mobileInput.addEventListener("keypress", function (e) {
        if (e.key === "Enter") processPayment();
      });
    }
    const instagramBtn = document.querySelector(".support-btn.instagram");
    if (instagramBtn) {
      instagramBtn.addEventListener("click", () => {
        window.open("https://www.instagram.com/storyyar.app", "_blank");
      });
    }
    const telegramBtn = document.querySelector(
      ".support-btn.telegram",
      ".btn.btn-secondary"
    );
    if (telegramBtn) {
      telegramBtn.addEventListener("click", () => {
        window.open("https://t.me/Storyyarsupport", "_blank");
      });
    }
    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        processPayment();
      }
      if (e.key === "Escape") showMainSection();
    });
  });
  