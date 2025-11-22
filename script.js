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
      // Show loading skeleton
      const loadingSkeleton = container.querySelector(".subscriptions-loading, .card-subscriptions-loading");
      if (loadingSkeleton) {
        loadingSkeleton.style.display = "block";
      }
      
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
              productId: defaultOption.id || defaultOption.productId || planId,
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
            // Hide loading skeletons
            const loadingSkeleton = container.querySelector(".subscriptions-loading, .card-subscriptions-loading");
            if (loadingSkeleton) {
              loadingSkeleton.style.display = "none";
            }
            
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
          // Hide loading skeletons
          const loadingSkeleton = container.querySelector(".subscriptions-loading, .card-subscriptions-loading");
          if (loadingSkeleton) {
            loadingSkeleton.style.display = "none";
          }
          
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
    
    // Hide loading skeleton
    const loadingSkeleton = container.querySelector(".subscriptions-loading");
    if (loadingSkeleton) {
      loadingSkeleton.style.display = "none";
    }
    
    // Remove existing subscription options (but keep loading skeleton)
    const existingOptions = container.querySelectorAll(".subscription-option");
    existingOptions.forEach(option => option.remove());
    
    data.forEach((subscription, index) => {
      const planId = getPlanIdFromTitle(subscription.title);
      const productId = subscription.id || subscription.productId || planId;
      console.log(`محصول ${index + 1}: ${subscription.title} => planId: ${planId}, productId: ${productId}`);
      // استفاده از duration از API اگر موجود باشد، وگرنه از تابع getMonthsForPlan
      const months = subscription.duration || subscription.months || getMonthsForPlan(planId);
      const monthlyPrice = Math.round(
        (subscription.discountPrice || subscription.price) / months
      );
      const discountPercent = extractDiscountPercent(subscription.discountValue);
  
      const subscriptionHTML = `
              <div class="subscription-option ${
                index === 1 ? "selected" : ""
              }" data-plan="${planId}" data-product-id="${
        subscription.id || subscription.productId || planId
      }" data-price="${
        subscription.discountPrice || subscription.price
      }" data-monthly="${monthlyPrice}">
                  <div class="option-content">
                                            ${
                            discountPercent > 0
                              ? `
                              <div class="discount-badge">
                                  <p>تخفیف</p>
                                  <p class="percent">${discountPercent.toLocaleString(
                                "fa-IR"
                              )}%</p>
                              </div>
                          `
                              : ""
                          }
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
    
    // Hide loading skeleton
    const loadingSkeleton = container.querySelector(".card-subscriptions-loading");
    if (loadingSkeleton) {
      loadingSkeleton.style.display = "none";
    }
    
    // Keep title and loading skeleton, remove only subscription options
    const title = container.querySelector(".section-title");
    const existingOptions = container.querySelectorAll(".card-subscription-option");
    existingOptions.forEach(option => option.remove());
    const existingHrs = container.querySelectorAll("hr");
    existingHrs.forEach(hr => hr.remove());
    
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
          productId: this.dataset.productId,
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
            productId: option.dataset.productId,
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
    
    // Validate mobile number
    if (!mobileNumber || mobileNumber.length < 10) {
      showNotification("لطفا شماره موبایل معتبر وارد کنید", "error");
      document.getElementById("mobileNumber").classList.add("error");
      return;
    }
    
    // Show loading state
    paymentBtn.classList.add("loading");
    paymentBtn.disabled = true;
    const originalBtnText = paymentBtn.innerHTML;
    paymentBtn.innerHTML = '<span class="spinner"></span> در حال پردازش...';
    
    // Prepare payment data
    const paymentData = {
      mobile: mobileNumber,
      productId: selectedSubscription.productId || selectedSubscription.plan,
    };
    
    console.log("ارسال درخواست پرداخت:", paymentData);
    
    // Send request to API
    fetch("https://app.storyyar.com/api/v1/transaction/get/url", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(paymentData),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        console.log("پاسخ API:", data);
        
        // Check if URL exists in response
        let paymentUrl = null;
        if (data && data.url) {
          paymentUrl = data.url;
        } else if (data && data.data && data.data.url) {
          paymentUrl = data.data.url;
        }
        
        if (paymentUrl) {
          // Show loading overlay
          const loadingOverlay = document.getElementById("loadingOverlay");
          if (loadingOverlay) {
            loadingOverlay.style.display = "flex";
          }
          
          // Redirect after a short delay to show loading screen
          setTimeout(() => {
            window.location.href = paymentUrl;
          }, 1000);
        } else {
          throw new Error("URL پرداخت در پاسخ یافت نشد");
        }
      })
      .catch((error) => {
        console.error("خطا در پردازش پرداخت:", error);
        showNotification("خطا در ارتباط با درگاه پرداخت. لطفا دوباره تلاش کنید.", "error");
        
        // Hide loading overlay if visible
        const loadingOverlay = document.getElementById("loadingOverlay");
        if (loadingOverlay) {
          loadingOverlay.style.display = "none";
        }
        
        // Reset button state
        paymentBtn.classList.remove("loading");
        paymentBtn.disabled = false;
        paymentBtn.innerHTML = originalBtnText;
      });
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
  