document.addEventListener("DOMContentLoaded", function () {
  // ==============================================
  // SLIDER FUNCTIONALITY
  // ==============================================
  const thumbnails = document.querySelectorAll(".thumbnail .item");
  const sliderItems = document.querySelectorAll(".slider .list .item");
  const nextBtn = document.getElementById("next");
  const prevBtn = document.getElementById("prev");
  let currentIndex = 0;

  // Initialize slider
  function initSlider() {
    sliderItems.forEach((item, index) => {
      item.style.display = index === 0 ? "flex" : "none";
    });

    if (thumbnails.length > 0) {
      thumbnails[thumbnails.length - 1].classList.add("active");
    }

    thumbnails.forEach((thumb) => {
      thumb.addEventListener("click", handleThumbnailClick);
    });
  }

  // Show specific slide
  function showSlide(index) {
    sliderItems.forEach((item) => {
      item.style.display = "none";
      item.style.opacity = "0";
    });

    sliderItems[index].style.display = "flex";
    setTimeout(() => {
      sliderItems[index].style.opacity = "1";
    }, 10);

    currentIndex = index;
    updateThumbnailActive();
  }

  // Update active thumbnail
  function updateThumbnailActive() {
    thumbnails.forEach((thumb, index) => {
      const thumbIndex = thumbnails.length - 1 - index;
      if (thumbIndex === currentIndex) {
        thumb.classList.add("active");
      } else {
        thumb.classList.remove("active");
      }
    });
  }

  // Navigation functions
  function showNextItem() {
    const newIndex = (currentIndex + 1) % sliderItems.length;
    showSlide(newIndex);
  }

  function showPrevItem() {
    const newIndex =
      (currentIndex - 1 + sliderItems.length) % sliderItems.length;
    showSlide(newIndex);
  }

  // Thumbnail click handler
  function handleThumbnailClick() {
    const targetId = this.getAttribute("data-target");
    const targetIndex = Array.from(sliderItems).findIndex(
      (item) => item.id === targetId
    );

    if (targetIndex !== -1) {
      showSlide(targetIndex);
    }
  }

  // ==============================================
  // MODAL FUNCTIONALITY
  // ==============================================
  const modal = document.getElementById("consultationModal");
  const consultButtons = document.querySelectorAll(".consult-btn");
  const closeModalButtons = document.querySelectorAll(".close-modal");
  const forms = document.querySelectorAll(".modal-content form");

  // Handle body overflow when modal is open
  function setBodyOverflow(hidden) {
    if (hidden) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    }
  }

  // Toggle modal visibility
  function toggleModal(show, targetId = null) {
    if (show) {
      document.querySelectorAll(".modal-content").forEach((content) => {
        content.style.display = "none";
      });

      if (targetId) {
        const targetModal = document.querySelector(
          `.modal-content#${targetId}`
        );
        if (targetModal) {
          targetModal.style.display = "block";

          const doctorName = document.querySelector(
            `.item#${targetId} .name`
          )?.textContent;
          const doctorNameElement = targetModal.querySelector(".doctor-name");
          if (doctorNameElement) {
            doctorNameElement.textContent = `Konsultasi dengan ${doctorName}`;
          }
        }
      }

      modal.classList.add("show");
      modal.style.display = "flex";
      setBodyOverflow(true);
    } else {
      modal.classList.remove("show");
      modal.style.display = "none";
      setBodyOverflow(false);
    }
  }

  // Function to render consultation history
  function renderRiwayatKonsultasi(data) {
    const container = document.getElementById("riwayat-container");
    if (!container) {
      console.error("Container riwayat konsultasi tidak ditemukan");
      return;
    }

    container.innerHTML =
      data && data.length > 0
        ? data
            .map(
              (konsultasi) => `
          <div class="konsultasi-item">
            <h4>Konsultasi #${konsultasi.id}</h4>
            <p>Dokter: ${konsultasi.nama_dokter || "Tidak diketahui"}</p>
            <p>Tanggal: ${new Date(
              konsultasi.tanggal_konsultasi
            ).toLocaleDateString("id-ID")}</p>
            <p>Keluhan: ${konsultasi.keluhan}</p>
            <p>Status: <span class="status-${konsultasi.status.toLowerCase()}">${
                konsultasi.status || "Menunggu"
              }</span></p>
          </div>
        `
            )
            .join("")
        : "<p>Belum ada riwayat konsultasi</p>";
  }

  // Handle form submission - Improved version
  async function handleFormSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const modalContent = form.closest(".modal-content");

    try {
      // Validate doctor selection
      const dokterId = modalContent.id;
      if (!dokterId || !dokterId.startsWith("dokter-")) {
        throw new Error("Invalid doctor selection");
      }

      // Extract doctor ID from modal ID (format: "dokter-1")
      const extractedDokterId = dokterId.split("-")[1];
      if (!extractedDokterId || isNaN(extractedDokterId)) {
        throw new Error("Invalid doctor ID format");
      }

      // Get current user
      const currentUser = JSON.parse(localStorage.getItem("currentUser"));
      if (!currentUser?.id) {
        alert("Anda harus login terlebih dahulu");
        window.location.href = "../index.html";
        return;
      }

      // Form validation
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      // Date validation
      const today = new Date().toISOString().split("T")[0];
      const selectedDate = form.consultationDate.value;
      if (selectedDate < today) {
        throw new Error("Tanggal konsultasi tidak boleh sebelum hari ini");
      }

      // Prepare form data
      const formData = {
        pasien_id: currentUser.id,
        nama: form.patientName.value.trim(),
        email: form.patientEmail.value.trim(),
        telepon: form.patientPhone.value.trim(),
        tanggal_konsultasi: selectedDate,
        keluhan: form.symptoms.value.trim(),
        dokter_id: extractedDokterId, // Menggunakan ID dokter yang sudah divalidasi
      };

      // Debug: Tampilkan data yang akan dikirim beserta informasi dokter
      console.log("Data yang akan dikirim:", {
        ...formData,
        dokter_id: extractedDokterId,
        dokter_name:
          document.querySelector(`.item#${dokterId} .name`)?.textContent ||
          "Nama dokter tidak ditemukan",
        detail_dokter: `Konsultasi dengan dokter ID ${extractedDokterId} (${
          document.querySelector(`.item#${dokterId} .name`)?.textContent ||
          "Nama tidak tersedia"
        })`,
      });

      // Debug tambahan untuk memeriksa elemen dokter
      const dokterElement = document.querySelector(`.item#${dokterId}`);
      if (!dokterElement) {
        console.error(
          `Elemen dokter dengan ID ${dokterId} tidak ditemukan di DOM`
        );
      } else {
        console.log("Informasi dokter yang dipilih:", {
          id: dokterId,
          nama: dokterElement.querySelector(".name")?.textContent,
          spesialisasi: dokterElement.querySelector(".specialty")?.textContent,
        });
      }

      // UI feedback
      const submitBtn = form.querySelector(".submit-btn");
      submitBtn.disabled = true;
      submitBtn.textContent = "Mengirim...";

      // API call
      const response = await fetch("http://localhost:3000/api/konsultasi", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Gagal mengirim konsultasi");
      }

      const result = await response.json();
      console.log("Response dari server:", result);

      // Success handling
      alert("Permintaan konsultasi berhasil dikirim!");
      toggleModal(false);
      form.reset();

      // Update consultation history
      await updateRiwayatKonsultasi(currentUser.id);
    } catch (error) {
      console.error("Error:", error);
      alert(`Error: ${error.message}`);
    } finally {
      const submitBtn = form.querySelector(".submit-btn");
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Kirim Permintaan";
      }
    }
  }

  // Improved consultation history function
  async function updateRiwayatKonsultasi(pasienId) {
    const container = document.getElementById("riwayat-container");
    if (!container) return;

    try {
      // Show loading state
      container.innerHTML = '<p class="loading-message">Memuat riwayat...</p>';

      // Try primary endpoint first
      const response = await fetch(
        `http://localhost:3000/api/konsultasi/pasien/${pasienId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      if (!data || data.length === 0) {
        container.innerHTML =
          '<p class="empty-message">Belum ada riwayat konsultasi</p>';
        return;
      }

      // Render consultation history
      renderRiwayatKonsultasi(data);
    } catch (error) {
      console.error("Gagal mengambil riwayat:", error);
      container.innerHTML = `
      <p class="error-message">
        Gagal memuat riwayat konsultasi. 
        Silakan coba lagi nanti atau hubungi admin.
      </p>
    `;
    }
  }

  // Helper function to render consultation history
  function renderRiwayatKonsultasi(data) {
    const container = document.getElementById("riwayat-container");
    if (!container) return;

    container.innerHTML = data
      .map(
        (konsultasi) => `
    <div class="konsultasi-item">
      <h4>Konsultasi #${konsultasi.id}</h4>
      <p><strong>Dokter:</strong> ${
        konsultasi.nama_dokter || "Tidak diketahui"
      }</p>
      <p><strong>Tanggal:</strong> ${new Date(
        konsultasi.tanggal_konsultasi
      ).toLocaleDateString("id-ID")}</p>
      <p><strong>Keluhan:</strong> ${konsultasi.keluhan}</p>
      <p><strong>Status:</strong> <span class="status-${konsultasi.status.toLowerCase()}">
        ${konsultasi.status || "Menunggu"}
      </span></p>
      ${
        konsultasi.catatan_dokter
          ? `<p><strong>Catatan Dokter:</strong> ${konsultasi.catatan_dokter}</p>`
          : ""
      }
    </div>
  `
      )
      .join("");
  }
  // ==============================================
  // EVENT LISTENERS
  // ==============================================
  consultButtons.forEach((button) => {
    button.addEventListener("click", function (e) {
      e.preventDefault();
      const targetId = this.getAttribute("data-target");
      if (targetId) {
        toggleModal(true, targetId);
      } else {
        console.error("Tombol konsultasi tidak memiliki data-target");
      }
    });
  });

  closeModalButtons.forEach((button) => {
    button.addEventListener("click", () => toggleModal(false));
  });

  window.addEventListener("click", function (e) {
    if (e.target === modal) {
      toggleModal(false);
    }
  });

  forms.forEach((form) => {
    form.addEventListener("submit", handleFormSubmit);
  });

  if (nextBtn) nextBtn.addEventListener("click", showNextItem);
  if (prevBtn) prevBtn.addEventListener("click", showPrevItem);

  // ==============================================
  // INITIALIZATION
  // ==============================================
  const currentUser = localStorage.getItem("currentUser");
  if (!currentUser) {
    window.location.href = "../index.html";
  } else {
    try {
      const userData = JSON.parse(currentUser);
      console.log("User logged in:", userData.username);

      // Load consultation history
      updateRiwayatKonsultasi(userData.id);

      // Initialize slider
      initSlider();

      // Feather Icons
      if (typeof feather !== "undefined") {
        feather.replace();
      }
    } catch (e) {
      console.error("Error parsing user data:", e);
      window.location.href = "../index.html";
    }
  }
});
