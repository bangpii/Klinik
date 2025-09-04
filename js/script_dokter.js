document.addEventListener("DOMContentLoaded", function () {
  fetchKonsultasi();
  loadPatientsData();
  loadRekamMedis();
  loadCounts();

  // Modal elements
  const addRekamMedisModal = document.getElementById("addRekamMedisModal");
  const editRekamMedisModal = document.getElementById("editRekamMedisModal");
  const closeButtons = document.querySelectorAll(".close");

  // Buttons to open modals
  const addRekamMedisBtn = document.querySelector(".tambahuser a");

  // Open add rekam medis modal
  if (addRekamMedisBtn) {
    addRekamMedisBtn.addEventListener("click", function (e) {
      e.preventDefault();
      addRekamMedisModal.style.display = "block";
    });
  }

  // Close modals
  closeButtons.forEach((button) => {
    button.addEventListener("click", function () {
      addRekamMedisModal.style.display = "none";
      editRekamMedisModal.style.display = "none";
    });
  });

  // Close modals when clicking outside
  window.addEventListener("click", function (e) {
    if (e.target === addRekamMedisModal)
      addRekamMedisModal.style.display = "none";
    if (e.target === editRekamMedisModal)
      editRekamMedisModal.style.display = "none";
  });

  // ================= PATIENT FUNCTIONS =================

  // Function to load patient data
  function loadPatientsData() {
    fetch("http://localhost:3000/api/users")
      .then((response) => {
        if (!response.ok) throw new Error("Network response was not ok");
        return response.json();
      })
      .then((data) => {
        const patients = data.users || data;
        displayPatients(patients);
      })
      .catch((error) => {
        console.error("Error fetching patient data:", error);
        alert("Gagal memuat data pasien: " + error.message);
      });
  }

  // Function to display patients in table
  function displayPatients(patients) {
    const tableBody = document.getElementById("patientsTableBody");
    if (!tableBody) return;

    tableBody.innerHTML = "";

    patients.forEach((patient) => {
      const row = document.createElement("tr");

      const formattedDate = patient.createdAt
        ? new Date(patient.createdAt).toLocaleString("id-ID", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        : "-";

      row.innerHTML = `
          <td>${patient.username}</td>
          <td>${patient.email}</td>
          <td>${formattedDate}</td>
        `;

      tableBody.appendChild(row);
    });

    feather.replace();
  }

  // ================= KONSULTASI FUNCTIONS =================

  // Function to fetch consultations
  function fetchKonsultasi() {
    fetch("http://localhost:3000/api/konsultasi")
      .then((response) => {
        if (!response.ok) throw new Error("Network response was not ok");
        return response.json();
      })
      .then((konsultasi) => {
        displayKonsultasi(konsultasi);
      })
      .catch((error) => {
        console.error("Gagal fetch data konsultasi:", error);
        alert("Gagal memuat data konsultasi: " + error.message);
      });
  }

  // Function to display consultations in table
  function displayKonsultasi(konsultasi) {
    const tableBody = document.getElementById("konsultasiTableBody");
    if (!tableBody) return;

    tableBody.innerHTML = "";

    konsultasi.forEach((konsul) => {
      const row = document.createElement("tr");

      const formattedDate = konsul.createdAt
        ? new Date(konsul.createdAt).toLocaleString("id-ID", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        : "-";

      const formattedTanggalKonsultasi = konsul.tanggal_konsultasi
        ? new Date(konsul.tanggal_konsultasi).toLocaleString("id-ID", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "-";

      // Pastikan nama dokter sesuai dengan ID
      let namaDokter = "Dokter tidak diketahui";
      if (konsul.dokter_id && konsul.nama_dokter) {
        namaDokter = konsul.nama_dokter;
      } else if (konsul.dokter_id) {
        // Fallback jika nama dokter tidak ada
        namaDokter = `Dokter ID ${konsul.dokter_id}`;
      }

      row.innerHTML = `
          <td>${konsul.nama_pasien || konsul.nama || "-"}</td>
          <td>${konsul.email || "-"}</td>
          <td>${konsul.telepon || "-"}</td>
          <td>${formattedTanggalKonsultasi}</td>
          <td>${konsul.keluhan || "-"}</td>
          <td>${konsul.dokter_id || "-"} - ${namaDokter}</td>
        `;

      tableBody.appendChild(row);
    });

    feather.replace();
  }

  // ================= REKAM MEDIS FUNCTIONS =================

  // Function to load medical records
  function loadRekamMedis() {
    fetch("http://localhost:3000/api/rekammedis")
      .then((response) => {
        if (!response.ok) throw new Error("Network response was not ok");
        return response.json();
      })
      .then((data) => {
        displayRekamMedis(data);
      })
      .catch((error) => {
        console.error("Error fetching medical records:", error);
        alert("Gagal memuat rekam medis: " + error.message);
      });
  }

  // Function to display medical records in table
  function displayRekamMedis(records) {
    const tableBody = document.getElementById("rekamMedisTableBody");
    if (!tableBody) return;

    tableBody.innerHTML = "";

    if (!records || records.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="9" class="text-center">Tidak ada data rekam medis</td>
        </tr>
      `;
      return;
    }

    records.forEach((record) => {
      const row = document.createElement("tr");

      const formattedDate = record.createdAt
        ? new Date(record.createdAt).toLocaleString("id-ID", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "-";

      const formattedBiaya = record.biaya
        ? new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
          }).format(record.biaya)
        : "-";

      row.innerHTML = `
        <td>${record.nama_pasien || "-"}</td>
        <td>${record.nama_dokter || "-"}</td>
        <td>${record.diagnosa || "-"}</td>
        <td>${record.tindakan || "-"}</td>
        <td>${record.resep_obat || "-"}</td>
        <td>${formattedBiaya}</td>
        <td class="status-${record.status_pembayaran.toLowerCase()}">
          ${record.status_pembayaran || "-"}
        </td>
        <td>${formattedDate}</td>
        <td class="action-buttons">
          <button class="edit-btn edit-rekammedis-btn" data-id="${record.id}">
            <i data-feather="edit-2"></i> Edit
          </button>
          <button class="delete-btn" data-id="${record.id}">
            <i data-feather="trash-2"></i> Hapus
          </button>
        </td>
      `;

      tableBody.appendChild(row);
    });

    // Add event listeners to edit buttons
    document.querySelectorAll(".edit-rekammedis-btn").forEach((button) => {
      button.addEventListener("click", function () {
        const id = this.getAttribute("data-id");
        editRekamMedis(id);
      });
    });

    // Add event listeners to delete buttons
    document.querySelectorAll(".delete-btn").forEach((button) => {
      button.addEventListener("click", function () {
        const id = this.getAttribute("data-id");
        if (confirm("Apakah Anda yakin ingin menghapus rekam medis ini?")) {
          deleteRekamMedis(id);
        }
      });
    });

    feather.replace();
  }

  // Function to edit medical record
  function editRekamMedis(id) {
    fetch(`http://localhost:3000/api/rekammedis/${id}`)
      .then((response) => {
        if (!response.ok) throw new Error("Network response was not ok");
        return response.json();
      })
      .then((record) => {
        // Fill the edit form
        document.getElementById("editRekamMedisId").value = record.id;
        document.getElementById("editDiagnosa").value = record.diagnosa || "";
        document.getElementById("editTindakan").value = record.tindakan || "";
        document.getElementById("editResepObat").value =
          record.resep_obat || "";
        document.getElementById("editBiaya").value = record.biaya || "";
        document.getElementById("editStatusPembayaran").value =
          record.status_pembayaran || "belum lunas";
        document.getElementById("editCatatan").value = record.catatan || "";

        // Show the modal
        editRekamMedisModal.style.display = "block";
      })
      .catch((error) => {
        console.error("Error fetching medical record:", error);
        alert("Gagal memuat data rekam medis: " + error.message);
      });
  }

  // Function to delete medical record
  function deleteRekamMedis(id) {
    fetch(`http://localhost:3000/api/rekammedis/${id}`, {
      method: "DELETE",
    })
      .then((response) => {
        if (!response.ok) throw new Error("Network response was not ok");
        return response.json();
      })
      .then((data) => {
        alert("Rekam medis berhasil dihapus");
        loadRekamMedis();
      })
      .catch((error) => {
        console.error("Error deleting medical record:", error);
        alert("Gagal menghapus rekam medis: " + error.message);
      });
  }

  // Handle add rekam medis form submission
  document
    .getElementById("addRekamMedisForm")
    .addEventListener("submit", function (e) {
      e.preventDefault();

      const pasien_id = document.getElementById("addPasienId").value;
      const dokter_id = document.getElementById("addDokterId").value;
      const konsultasi_id = document.getElementById("addKonsultasiId").value;
      const diagnosa = document.getElementById("addDiagnosa").value;
      const tindakan = document.getElementById("addTindakan").value;
      const resep_obat = document.getElementById("addResepObat").value;
      const biaya = document.getElementById("addBiaya").value;
      const status_pembayaran = document.getElementById(
        "addStatusPembayaran"
      ).value;
      const catatan = document.getElementById("addCatatan").value;

      // Validate required fields
      if (!pasien_id || !dokter_id || !diagnosa || !tindakan || !biaya) {
        alert("Pasien, dokter, diagnosa, tindakan, dan biaya harus diisi!");
        return;
      }

      fetch("http://localhost:3000/api/rekammedis", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          pasien_id,
          dokter_id,
          konsultasi_id: konsultasi_id || null,
          diagnosa,
          tindakan,
          resep_obat,
          biaya,
          status_pembayaran: status_pembayaran || "belum lunas",
          catatan,
        }),
      })
        .then((response) => {
          if (!response.ok) throw new Error("Network response was not ok");
          return response.json();
        })
        .then((data) => {
          alert("Rekam medis berhasil ditambahkan");
          addRekamMedisModal.style.display = "none";
          document.getElementById("addRekamMedisForm").reset();
          loadRekamMedis();
        })
        .catch((error) => {
          console.error("Error adding medical record:", error);
          alert("Gagal menambahkan rekam medis: " + error.message);
        });
    });

  // Handle edit rekam medis form submission
  document
    .getElementById("editRekamMedisForm")
    .addEventListener("submit", function (e) {
      e.preventDefault();

      const id = document.getElementById("editRekamMedisId").value;
      const diagnosa = document.getElementById("editDiagnosa").value;
      const tindakan = document.getElementById("editTindakan").value;
      const resep_obat = document.getElementById("editResepObat").value;
      const biaya = document.getElementById("editBiaya").value;
      const status_pembayaran = document.getElementById(
        "editStatusPembayaran"
      ).value;
      const catatan = document.getElementById("editCatatan").value;

      // Validate required fields
      if (!diagnosa || !tindakan || !biaya) {
        alert("Diagnosa, tindakan, dan biaya harus diisi!");
        return;
      }

      fetch(`http://localhost:3000/api/rekammedis/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          diagnosa,
          tindakan,
          resep_obat,
          biaya,
          status_pembayaran: status_pembayaran || "belum lunas",
          catatan,
        }),
      })
        .then((response) => {
          if (!response.ok) throw new Error("Network response was not ok");
          return response.json();
        })
        .then((data) => {
          alert("Rekam medis berhasil diperbarui");
          editRekamMedisModal.style.display = "none";
          loadRekamMedis();
        })
        .catch((error) => {
          console.error("Error updating medical record:", error);
          alert("Gagal memperbarui rekam medis: " + error.message);
        });
    });

  // Function to load counts for dashboard
  function loadCounts() {
    fetch("http://localhost:3000/api/counts")
      .then((response) => {
        if (!response.ok) throw new Error("Network response was not ok");
        return response.json();
      })
      .then((data) => {
        // Update jumlah pasien
        const pasienCount = document.querySelector(".Jumlah-pasien a");
        if (pasienCount) {
          pasienCount.innerHTML = `<i data-feather="user"></i>${
            data.pasien || 0
          }`;
        }

        // Update jumlah dokter
        const dokterCount = document.querySelector(".jumlah-dokter a");
        if (dokterCount) {
          dokterCount.innerHTML = `<i data-feather="user"></i>${
            data.dokter || 0
          }`;
        }

        // Update jumlah konsultasi
        const konsultasiCount = document.querySelector(".jumlah-konsultasi a");
        if (konsultasiCount) {
          konsultasiCount.innerHTML = `<i data-feather="user"></i>${
            data.konsultasi || 0
          }`;
        }

        // Refresh feather icons
        feather.replace();
      })
      .catch((error) => {
        console.error("Error loading counts:", error);
      });
  }

  // ================= SEARCH FUNCTIONALITY =================
  // Konsultasi search
  const searchKonsultasiInput = document.getElementById(
    "searchKonsultasiInput"
  );
  if (searchKonsultasiInput) {
    searchKonsultasiInput.addEventListener("input", function () {
      const searchTerm = this.value.toLowerCase();
      const rows = document.querySelectorAll("#konsultasiTableBody tr");

      rows.forEach((row) => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? "" : "none";
      });
    });
  }

  // Rekam medis search
  const searchRekamMedisInput = document.getElementById(
    "searchRekamMedisInput"
  );
  if (searchRekamMedisInput) {
    searchRekamMedisInput.addEventListener("input", function () {
      const searchTerm = this.value.toLowerCase();
      const rows = document.querySelectorAll("#rekamMedisTableBody tr");

      rows.forEach((row) => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? "" : "none";
      });
    });
  }

  // ================= NAVIGATION =================

  // Sidebar navigation
  document.querySelectorAll(".navbar-kebawah a").forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      const sectionId = this.getAttribute("data-section");

      // Hide all sections
      document.querySelectorAll("section").forEach((section) => {
        section.style.display = "none";
      });

      // Show selected section
      const selectedSection = document.getElementById(sectionId);
      if (selectedSection) {
        selectedSection.style.display = "block";
      }
    });
  });

  // Initialize by showing dashboard
  const dashboardSection = document.getElementById("dashboard");
  if (dashboardSection) {
    dashboardSection.style.display = "block";
  }

  // Logout functionality
  const logoutLink = document.querySelector('a[data-section="log-out"]');
  if (logoutLink) {
    logoutLink.addEventListener("click", function (e) {
      e.preventDefault();

      if (confirm("Apakah Anda yakin ingin keluar?")) {
        window.location.href = "../index.html";
      }
    });
  }

  // Typewriter effect for dashboard
  const typewriterEl = document.getElementById("typewriter");
  if (typewriterEl) {
    const txt = "Datang Dokter!";
    const speed = 100;
    let i = 0;
    let isDeleting = false;

    function typeEffect() {
      if (!isDeleting && i <= txt.length) {
        typewriterEl.textContent = txt.substring(0, i++);
      } else if (isDeleting && i >= 0) {
        typewriterEl.textContent = txt.substring(0, i--);
      }

      if (i > txt.length) {
        isDeleting = true;
        setTimeout(typeEffect, 1000);
      } else if (i < 0) {
        isDeleting = false;
        setTimeout(typeEffect, 1000);
      } else {
        setTimeout(typeEffect, speed);
      }
    }

    typeEffect();
  }
});
