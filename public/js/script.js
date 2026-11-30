(function ($) {
  "use strict";

  var initPreloader = function () {
    $(document).ready(function ($) {
      var Body = $("body");
      Body.addClass("preloader-site");
    });
    $(window).load(function () {
      $(".preloader-wrapper").fadeOut();
      $("body").removeClass("preloader-site");
    });
  };

  // init Chocolat light box
  var initChocolat = function () {
    if (typeof Chocolat !== "undefined") {
      Chocolat(document.querySelectorAll(".image-link"), {
        imageSize: "contain",
        loop: true,
      });
    }
  };

  var initSwiper = function () {
    if (typeof Swiper === "undefined") return;

    new Swiper(".main-swiper", {
      speed: 500,
      pagination: {
        el: ".swiper-pagination",
        clickable: true,
      },
    });

    new Swiper(".bestselling-swiper", {
      slidesPerView: 4,
      spaceBetween: 30,
      speed: 500,
      breakpoints: {
        0: { slidesPerView: 1 },
        768: { slidesPerView: 3 },
        991: { slidesPerView: 4 },
      },
    });

    new Swiper(".testimonial-swiper", {
      slidesPerView: 1,
      speed: 500,
      pagination: {
        el: ".swiper-pagination",
        clickable: true,
      },
    });

    new Swiper(".products-carousel", {
      slidesPerView: 4,
      spaceBetween: 30,
      speed: 500,
      breakpoints: {
        0: { slidesPerView: 1 },
        768: { slidesPerView: 3 },
        991: { slidesPerView: 4 },
      },
    });
  };

  var initProductQty = function () {
    $(".product-qty").each(function () {
      var $el_product = $(this);

      $el_product.find(".quantity-right-plus").click(function (e) {
        e.preventDefault();
        var quantity = parseInt($el_product.find("#quantity").val());
        $el_product.find("#quantity").val(quantity + 1);
      });

      $el_product.find(".quantity-left-minus").click(function (e) {
        e.preventDefault();
        var quantity = parseInt($el_product.find("#quantity").val());
        if (quantity > 0) {
          $el_product.find("#quantity").val(quantity - 1);
        }
      });
    });
  };

  var initJarallax = function () {
    if (typeof jarallax !== "undefined") {
      jarallax(document.querySelectorAll(".jarallax"));
      jarallax(document.querySelectorAll(".jarallax-keep-img"), {
        keepImg: true,
      });
    }
  };

  // Configuração do Toastr para feedbacks visuais
  var initFlashAndToastr = function () {
    if (typeof toastr !== "undefined") {
      toastr.options = {
        closeButton: true,
        progressBar: true,
        positionClass: "toast-bottom-right",
        timeOut: "3500",
      };
      if (window.__FLASH_MESSAGE__ && window.__FLASH_MESSAGE__.message) {
        var type = window.__FLASH_MESSAGE__.type || "info";
        if (toastr[type]) {
          toastr[type](window.__FLASH_MESSAGE__.message);
        } else {
          toastr.info(window.__FLASH_MESSAGE__.message);
        }
      }
    }
  };

  $(document).ready(function () {
    initPreloader();
    initSwiper();
    initProductQty();
    initJarallax();
    initChocolat();
    initFlashAndToastr();

    if (typeof Swiper !== "undefined") {
      var thumb_slider = new Swiper(".product-thumbnail-slider", {
        spaceBetween: 8,
        slidesPerView: 3,
        freeMode: true,
        watchSlidesProgress: true,
      });

      new Swiper(".product-large-slider", {
        spaceBetween: 10,
        slidesPerView: 1,
        effect: "fade",
        thumbs: {
          swiper: thumb_slider,
        },
      });
    }

    window.addEventListener("load", function () {
      if ($.fn.isotope) {
        var $container = $(".isotope-container").isotope({
          itemSelector: ".item",
          layoutMode: "masonry",
        });

        $(".entry-container").isotope({
          itemSelector: ".entry-item",
          layoutMode: "masonry",
        });

        $(".filter-button").click(function () {
          $(".filter-button").removeClass("active");
          $(this).addClass("active");
          var filterValue = $(this).attr("data-filter");
          $container.isotope({ filter: filterValue === "*" ? "*" : filterValue });
        });
      }
    });
  });

  // Favoritos (Wishlist) com persistência na sessão via fetch
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".btn-wishlist");
    if (!btn) return;
    e.preventDefault();

    var idJogo = btn.getAttribute("data-id");
    btn.classList.toggle("btn-wishlist-ativo");

    if (idJogo) {
      fetch("/wishlist/toggle", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ idJogo: idJogo }),
      })
        .then(function (r) {
          return r.json();
        })
        .then(function (data) {
          if (typeof toastr !== "undefined") {
            if (data.adicionado) {
              toastr.success("Jogo salvo nos seus Favoritos!");
            } else {
              toastr.info("Jogo removido dos Favoritos.");
            }
          }
        })
        .catch(function () {});
    }
  });
})(jQuery);
