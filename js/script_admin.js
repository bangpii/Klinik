document.addEventListener("DOMContentLoaded", function () {
  // Load all data when page loads
  loadPatientsData();
  fetchDoctors();
  fetchResepsionis();
  fetchKonsultasi();

  // Modal elements
  const addUserModal = document.getElementById("addUserModal");
  const editUserModal = document.getElementById("editUserModal");
  const addDoctorModal = document.getElementById("addDoctorModal");
  const editDoctorModal = document.getElementById("editDoctorModal");
  const addResepsionisModal = document.getElementById("addResepsionisModal");
  const editResepsionisModal = document.getElementById("editResepsionisModal");
  const addKonsultasiModal = document.getElementById("addKonsultasiModal");
  const editKonsultasiModal = document.getElementById("editKonsultasiModal");

  // Buttons to open modals
  const addUserBtn = document.querySelector(".tambahuser a");
  const addDoctorBtn = document.getElementById("addDoctorBtn");
  const addResepsionisBtn = document.getElementById("addResepsionisBtn");
  const addKonsultasiBtn = document.getElementById("addKonsultasiBtn");
  const closeButtons = document.querySelectorAll(".close");

  // Open modals
  addUserBtn.addEventListener("click", function (e) {
    e.preventDefault();
    addUserModal.style.display = "block";
  });

  addDoctorBtn.addEventListener("click", function (e) {
    e.preventDefault();
    addDoctorModal.style.display = "block";
  });

  addResepsionisBtn.addEventListener("click", function (e) {
    e.preventDefault();
    addResepsionisModal.style.display = "block";
  });

  addKonsultasiBtn.addEventListener("click", function (e) {
    e.preventDefault();
    addKonsultasiModal.style.display = "block";
  });

  // Close modals
  closeButtons.forEach((button) => {
    button.addEventListener("click", function () {
      addUserModal.style.display = "none";
      editUserModal.style.display = "none";
      addDoctorModal.style.display = "none";
      editDoctorModal.style.display = "none";
      addResepsionisModal.style.display = "none";
      editResepsionisModal.style.display = "none";
      addKonsultasiModal.style.display = "none";
      editKonsultasiModal.style.display = "none";
    });
  });

  // Close modals when clicking outside
  window.addEventListener("click", function (e) {
    if (e.target === addUserModal) addUserModal.style.display = "none";
    if (e.target === editUserModal) editUserModal.style.display = "none";
    if (e.target === addDoctorModal) addDoctorModal.style.display = "none";
    if (e.target === editDoctorModal) editDoctorModal.style.display = "none";
    if (e.target === addResepsionisModal)
      addResepsionisModal.style.display = "none";
    if (e.target === editResepsionisModal)
      editResepsionisModal.style.display = "none";
    if (e.target === addKonsultasiModal)
      addKonsultasiModal.style.display = "none";
    if (e.target === editKonsultasiModal)
      editKonsultasiModal.style.display = "none";
  });

  // ================= PATIENT FUNCTIONS =================

  // Handle add patient form submission
  document
    .getElementById("addUserForm")
    .addEventListener("submit", function (e) {
      e.preventDefault();
      const username = document.getElementById("newUsername").value;
      const email = document.getElementById("newEmail").value;
      const password = document.getElementById("newPassword").value;

      fetch("http://localhost:3000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.error) {
            alert("Error: " + data.error);
          } else {
            alert("Pasien berhasil ditambahkan!");
            addUserModal.style.display = "none";
            document.getElementById("addUserForm").reset();
            loadPatientsData();
          }
        })
        .catch((error) => {
          console.error("Error:", error);
          alert("Gagal menambahkan pasien");
        });
    });

  // Handle edit patient form submission
  document
    .getElementById("editUserForm")
    .addEventListener("submit", function (e) {
      e.preventDefault();
      const id = document.getElementById("editId").value;
      const username = document.getElementById("editUsername").value;
      const email = document.getElementById("editEmail").value;
      const password = document.getElementById("editPassword").value;

      fetch(`http://localhost:3000/api/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          email,
          password: password || undefined,
        }),
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.error) {
            alert("Error: " + data.error);
          } else {
            alert("Data pasien berhasil diperbarui!");
            editUserModal.style.display = "none";
            document.getElementById("editUserForm").reset();
            loadPatientsData();
          }
        })
        .catch((error) => {
          console.error("Error:", error);
          alert("Gagal memperbarui data pasien");
        });
    });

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
        <td class="action-buttons">
          <button class="edit-btn" data-id="${patient.id}">Edit</button>
          <button class="delete-btn" data-id="${patient.id}">Hapus</button>
        </td>
      `;

      tableBody.appendChild(row);
    });

    // Add event listeners to patient buttons
    document.querySelectorAll(".edit-btn").forEach((button) => {
      button.addEventListener("click", function () {
        const id = this.getAttribute("data-id");
        editUser(id);
      });
    });

    document.querySelectorAll(".delete-btn").forEach((button) => {
      button.addEventListener("click", function () {
        const id = this.getAttribute("data-id");
        if (confirm("Apakah Anda yakin ingin menghapus pasien ini?")) {
          deleteUser(id);
        }
      });
    });

    feather.replace();
  }

  // Function to edit patient
  function editUser(id) {
    fetch(`http://localhost:3000/api/users/${id}`)
      .then((response) => {
        if (!response.ok)
          throw new Error(`HTTP error! status: ${response.status}`);
        return response.json();
      })
      .then((user) => {
        document.getElementById("editId").value = user.id;
        document.getElementById("editUsername").value = user.username;
        document.getElementById("editEmail").value = user.email;
        document.getElementById("editPassword").value = "";
        editUserModal.style.display = "block";
      })
      .catch((error) => {
        console.error("Edit user error:", error);
        alert("Gagal mengambil data pasien: " + error.message);
      });
  }

  // Function to delete patient
  function deleteUser(id) {
    fetch(`http://localhost:3000/api/users/${id}`, { method: "DELETE" })
      .then((response) => response.json())
      .then((data) => {
        if (data.error) {
          alert("Error: " + data.error);
        } else {
          alert("Pasien berhasil dihapus");
          loadPatientsData();
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        alert("Gagal menghapus pasien");
      });
  }

  // Di dalam DOMContentLoaded, tambahkan fungsi ini setelah loadPatientsData()
  function loadCounts() {
    fetch("http://localhost:3000/api/counts")
      .then((response) => {
        if (!response.ok) throw new Error("Network response was not ok");
        return response.json();
      })
      .then((data) => {
        // Update jumlah pasien
        const pasienCount = document.querySelector(".Jumlah-pasien a");
        pasienCount.innerHTML = `<i data-feather="user"></i>${
          data.pasien || 0
        }`;

        // Update jumlah dokter
        const dokterCount = document.querySelector(".jumlah-dokter a");
        dokterCount.innerHTML = `<i data-feather="user"></i>${
          data.dokter || 0
        }`;

        // Update jumlah konsultasi
        const konsultasiCount = document.querySelector(".jumlah-konsultasi a");
        konsultasiCount.innerHTML = `<i data-feather="user"></i>${
          data.konsultasi || 0
        }`;

        // Refresh feather icons
        feather.replace();
      })
      .catch((error) => {
        console.error("Error loading counts:", error);
      });
  }

  // Panggil fungsi ini saat halaman dimuat
  loadCounts();

  // ================= DOCTOR FUNCTIONS =================

  // Handle add doctor form submission
  document
    .getElementById("addDoctorForm")
    .addEventListener("submit", function (e) {
      e.preventDefault();
      const username = document.getElementById("newDoctorUsername").value;
      const email = document.getElementById("newDoctorEmail").value;
      const password = document.getElementById("newDoctorPassword").value;

      fetch("http://localhost:3000/api/dokter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.error) {
            alert("Error: " + data.error);
          } else {
            alert("Dokter berhasil ditambahkan!");
            addDoctorModal.style.display = "none";
            document.getElementById("addDoctorForm").reset();
            fetchDoctors();
          }
        })
        .catch((error) => {
          console.error("Error:", error);
          alert("Gagal menambahkan dokter");
        });
    });

  // Handle edit doctor form submission
  document
    .getElementById("editDoctorForm")
    .addEventListener("submit", function (e) {
      e.preventDefault();
      const id = document.getElementById("editDoctorId").value;
      const username = document.getElementById("editDoctorUsername").value;
      const email = document.getElementById("editDoctorEmail").value;
      const password = document.getElementById("editDoctorPassword").value;

      fetch(`http://localhost:3000/api/dokter/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          email,
          password: password || undefined,
        }),
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.error) {
            alert("Error: " + data.error);
          } else {
            alert("Data dokter berhasil diperbarui!");
            editDoctorModal.style.display = "none";
            document.getElementById("editDoctorForm").reset();
            fetchDoctors();
          }
        })
        .catch((error) => {
          console.error("Error:", error);
          alert("Gagal memperbarui data dokter");
        });
    });

  // Function to fetch doctors
  function fetchDoctors() {
    fetch("http://localhost:3000/api/dokter")
      .then((response) => {
        if (!response.ok) throw new Error("Network response was not ok");
        return response.json();
      })
      .then((doctors) => {
        displayDoctors(doctors);
      })
      .catch((error) => {
        console.error("Gagal fetch data dokter:", error);
        alert("Gagal memuat data dokter: " + error.message);
      });
  }

  // Function to display doctors in table
  function displayDoctors(doctors) {
    const tableBody = document.getElementById("doctorsTableBody");
    tableBody.innerHTML = "";

    doctors.forEach((doctor) => {
      const row = document.createElement("tr");

      const formattedDate = doctor.createdAt
        ? new Date(doctor.createdAt).toLocaleString("id-ID", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        : "-";

      row.innerHTML = `
        <td>${doctor.username}</td>
        <td>${doctor.email}</td>
        <td>${formattedDate}</td>
        <td class="action-buttons">
          <button class="edit-btn" data-id="${doctor.id}">Edit</button>
          <button class="delete-btn" data-id="${doctor.id}">Hapus</button>
        </td>
      `;

      tableBody.appendChild(row);
    });

    // Add event listeners to doctor buttons
    document
      .querySelectorAll("#doctorsTableBody .edit-btn")
      .forEach((button) => {
        button.addEventListener("click", function () {
          const id = this.getAttribute("data-id");
          editDoctor(id);
        });
      });

    document
      .querySelectorAll("#doctorsTableBody .delete-btn")
      .forEach((button) => {
        button.addEventListener("click", function () {
          const id = this.getAttribute("data-id");
          if (confirm("Apakah Anda yakin ingin menghapus dokter ini?")) {
            deleteDoctor(id);
          }
        });
      });

    feather.replace();
  }

  // Function to edit doctor
  function editDoctor(id) {
    fetch(`http://localhost:3000/api/dokter/${id}`)
      .then((response) => {
        if (!response.ok)
          throw new Error(`HTTP error! status: ${response.status}`);
        return response.json();
      })
      .then((doctor) => {
        document.getElementById("editDoctorId").value = doctor.id;
        document.getElementById("editDoctorUsername").value = doctor.username;
        document.getElementById("editDoctorEmail").value = doctor.email;
        document.getElementById("editDoctorPassword").value = "";
        editDoctorModal.style.display = "block";
      })
      .catch((error) => {
        console.error("Edit doctor error:", error);
        alert("Gagal mengambil data dokter: " + error.message);
      });
  }

  // Function to delete doctor
  function deleteDoctor(id) {
    fetch(`http://localhost:3000/api/dokter/${id}`, { method: "DELETE" })
      .then((response) => response.json())
      .then((data) => {
        if (data.error) {
          alert("Error: " + data.error);
        } else {
          alert("Dokter berhasil dihapus");
          fetchDoctors();
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        alert("Gagal menghapus dokter");
      });
  }

  // ================= RESEPSIONIS FUNCTIONS =================

  // Handle add resepsionis form submission
  document
    .getElementById("addResepsionisForm")
    .addEventListener("submit", function (e) {
      e.preventDefault();
      const username = document.getElementById("newResepsionisUsername").value;
      const email = document.getElementById("newResepsionisEmail").value;
      const password = document.getElementById("newResepsionisPassword").value;

      fetch("http://localhost:3000/api/resepsionis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.error) {
            alert("Error: " + data.error);
          } else {
            alert("Resepsionis berhasil ditambahkan!");
            addResepsionisModal.style.display = "none";
            document.getElementById("addResepsionisForm").reset();
            fetchResepsionis();
          }
        })
        .catch((error) => {
          console.error("Error:", error);
          alert("Gagal menambahkan resepsionis");
        });
    });

  // Handle edit resepsionis form submission
  document
    .getElementById("editResepsionisForm")
    .addEventListener("submit", function (e) {
      e.preventDefault();
      const id = document.getElementById("editResepsionisId").value;
      const username = document.getElementById("editResepsionisUsername").value;
      const email = document.getElementById("editResepsionisEmail").value;
      const password = document.getElementById("editResepsionisPassword").value;

      fetch(`http://localhost:3000/api/resepsionis/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          email,
          password: password || undefined,
        }),
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.error) {
            alert("Error: " + data.error);
          } else {
            alert("Data resepsionis berhasil diperbarui!");
            editResepsionisModal.style.display = "none";
            document.getElementById("editResepsionisForm").reset();
            fetchResepsionis();
          }
        })
        .catch((error) => {
          console.error("Error:", error);
          alert("Gagal memperbarui data resepsionis");
        });
    });

  // Function to fetch receptionists
  function fetchResepsionis() {
    fetch("http://localhost:3000/api/resepsionis")
      .then((response) => {
        if (!response.ok) throw new Error("Network response was not ok");
        return response.json();
      })
      .then((resepsionis) => {
        displayResepsionis(resepsionis);
      })
      .catch((error) => {
        console.error("Gagal fetch data resepsionis:", error);
        alert("Gagal memuat data resepsionis: " + error.message);
      });
  }

  // Function to display receptionists in table
  function displayResepsionis(resepsionis) {
    const tableBody = document.getElementById("resepsinoisTableBody");
    tableBody.innerHTML = "";

    resepsionis.forEach((resepsionisItem) => {
      const row = document.createElement("tr");

      const formattedDate = resepsionisItem.createdAt
        ? new Date(resepsionisItem.createdAt).toLocaleString("id-ID", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        : "-";

      row.innerHTML = `
        <td>${resepsionisItem.username}</td>
        <td>${resepsionisItem.email}</td>
        <td>${formattedDate}</td>
        <td class="action-buttons">
          <button class="edit-btn" data-id="${resepsionisItem.id}">Edit</button>
          <button class="delete-btn" data-id="${resepsionisItem.id}">Hapus</button>
        </td>
      `;

      tableBody.appendChild(row);
    });

    // Add event listeners to receptionist buttons
    document
      .querySelectorAll("#resepsinoisTableBody .edit-btn")
      .forEach((button) => {
        button.addEventListener("click", function () {
          const id = this.getAttribute("data-id");
          editResepsionis(id);
        });
      });

    document
      .querySelectorAll("#resepsinoisTableBody .delete-btn")
      .forEach((button) => {
        button.addEventListener("click", function () {
          const id = this.getAttribute("data-id");
          if (confirm("Apakah Anda yakin ingin menghapus resepsionis ini?")) {
            deleteResepsionis(id);
          }
        });
      });

    feather.replace();
  }

  // Function to edit receptionist
  function editResepsionis(id) {
    fetch(`http://localhost:3000/api/resepsionis/${id}`)
      .then((response) => {
        if (!response.ok)
          throw new Error(`HTTP error! status: ${response.status}`);
        return response.json();
      })
      .then((resepsionis) => {
        document.getElementById("editResepsionisId").value = resepsionis.id;
        document.getElementById("editResepsionisUsername").value =
          resepsionis.username;
        document.getElementById("editResepsionisEmail").value =
          resepsionis.email;
        document.getElementById("editResepsionisPassword").value = "";
        editResepsionisModal.style.display = "block";
      })
      .catch((error) => {
        console.error("Edit resepsionis error:", error);
        alert("Gagal mengambil data resepsionis: " + error.message);
      });
  }

  // Function to delete receptionist
  function deleteResepsionis(id) {
    fetch(`http://localhost:3000/api/resepsionis/${id}`, { method: "DELETE" })
      .then((response) => response.json())
      .then((data) => {
        if (data.error) {
          alert("Error: " + data.error);
        } else {
          alert("Resepsionis berhasil dihapus");
          fetchResepsionis();
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        alert("Gagal menghapus resepsionis");
      });
  }

  // ================= KONSULTASI FUNCTIONS =================

  // Handle add konsultasi form submission
  document
    .getElementById("addKonsultasiForm")
    .addEventListener("submit", function (e) {
      e.preventDefault();
      const pasien_id = document.getElementById("pasien_id").value;
      const nama = document.getElementById("nama_pasien").value;
      const email = document.getElementById("email_pasien").value;
      const telepon = document.getElementById("telepon_pasien").value;
      const tanggal_konsultasi =
        document.getElementById("tanggal_konsultasi").value;
      const keluhan = document.getElementById("keluhan").value;
      const dokter_id = document.getElementById("dokter_id").value;
      const status = document.getElementById("status").value;

      fetch("http://localhost:3000/api/konsultasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pasien_id,
          nama,
          email,
          telepon,
          tanggal_konsultasi,
          keluhan,
          dokter_id,
          status,
        }),
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.error) {
            alert("Error: " + data.error);
          } else {
            alert("Konsultasi berhasil ditambahkan!");
            addKonsultasiModal.style.display = "none";
            document.getElementById("addKonsultasiForm").reset();
            fetchKonsultasi();
          }
        })
        .catch((error) => {
          console.error("Error:", error);
          alert("Gagal menambahkan konsultasi");
        });
    });

  async function editKonsultasi(id) {
    console.log("[DEBUG] Memulai edit konsultasi ID:", id);

    try {
      // Validasi ID
      if (!id || isNaN(id)) {
        throw new Error("ID tidak valid");
      }

      const modal = document.getElementById("editKonsultasiModal");
      const form = modal.querySelector("form");
      modal.style.display = "block";
      form.style.opacity = "0.5";

      // Gunakan endpoint debug yang baru
      const url = `http://localhost:3000/api/konsultasi-debug/${id}?_=${Date.now()}`;
      console.log("Mengakses endpoint:", url);

      const response = await fetch(url);

      // Handle error HTTP
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      console.log("Response dari server:", result);

      // Validasi struktur response
      if (!result.success || !result.data) {
        throw new Error(result.message || "Data tidak valid");
      }

      // Isi form dengan data
      document.getElementById("editKonsultasiId").value = result.data.id || "";
      document.getElementById("editNamaPasien").value = result.data.nama || "";
      document.getElementById("editEmailkonsultasi").value =
        result.data.email || "";
      document.getElementById("editTelepon").value = result.data.telepon || "";
      document.getElementById("editStatus").value =
        result.data.status || "pending";
    } catch (error) {
      console.error("Error detail:", {
        message: error.message,
        stack: error.stack,
      });
      alert(`Gagal memuat data:\n${error.message}\nID: ${id}`);

      // Tutup modal jika error
      const modal = document.getElementById("editKonsultasiModal");
      if (modal) modal.style.display = "none";
    } finally {
      const form = document.querySelector("#editKonsultasiModal form");
      if (form) form.style.opacity = "1";
    }
  }

  // Form handler untuk edit konsultasi - Fixed version
  document
    .getElementById("editKonsultasiForm")
    .addEventListener("submit", function (e) {
      e.preventDefault();

      const id = document.getElementById("editKonsultasiId").value;
      if (!id) {
        alert("ID konsultasi tidak valid!");
        return;
      }

      const formData = {
        nama: document.getElementById("editNamaPasien").value,
        email: document.getElementById("editEmailkonsultasi").value,
        telepon: document.getElementById("editTelepon").value,
        tanggal_konsultasi: document.getElementById("editTanggalKonsultasi")
          .value,
        keluhan: document.getElementById("editKeluhan").value,
        status: document.getElementById("editStatus").value,
      };

      // Validasi
      if (
        !formData.nama ||
        !formData.email ||
        !formData.telepon ||
        !formData.tanggal_konsultasi ||
        !formData.keluhan ||
        !formData.status
      ) {
        alert("Semua field harus diisi!");
        return;
      }

      console.log("Mengupdate konsultasi dengan data:", { id, ...formData }); // Debug log

      fetch(`http://localhost:3000/api/konsultasi/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })
        .then((response) => {
          if (!response.ok) {
            return response.json().then((err) => {
              throw new Error(err.error || "Gagal memperbarui konsultasi");
            });
          }
          return response.json();
        })
        .then((data) => {
          alert(data.message || "Konsultasi berhasil diperbarui");
          document.getElementById("editKonsultasiModal").style.display = "none";
          fetchKonsultasi(); // Refresh data
        })
        .catch((error) => {
          console.error("Error:", error);
          alert("Gagal memperbarui konsultasi: " + error.message);
        });
    });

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

      row.innerHTML = `
      <td>${konsul.nama_pasien || konsul.nama}</td>
      <td>${konsul.email}</td>
      <td>${konsul.telepon}</td>
      <td>${formattedTanggalKonsultasi}</td>
      <td>${konsul.keluhan}</td>
      <td>${konsul.nama_dokter}</td>
      <td>${konsul.status}</td>
      <td>${formattedDate}</td>
      <td class="action-buttons">
        <button class="edit-btn" data-id="${konsul.id}">Edit</button>
        <button class="delete-btn" data-id="${konsul.id}">Hapus</button>
      </td>
    `;

      tableBody.appendChild(row);
    });

    // Add event listeners to edit buttons
    // Event listener for edit buttons
    document
      .querySelectorAll("#konsultasiTableBody .edit-btn")
      .forEach((button) => {
        button.addEventListener("click", function () {
          const id = this.getAttribute("data-id");
          console.log("[DEBUG] Edit button clicked for ID:", id);
          editKonsultasi(id);
        });
      });

    // Add event listeners to delete buttons
    document
      .querySelectorAll("#konsultasiTableBody .delete-btn")
      .forEach((button) => {
        button.addEventListener("click", function () {
          const id = this.getAttribute("data-id");
          if (confirm("Apakah Anda yakin ingin menghapus konsultasi ini?")) {
            deleteKonsultasi(id);
          }
        });
      });

    feather.replace();
  }

  // Function to delete consultation
  function deleteKonsultasi(id) {
    fetch(`http://localhost:3000/api/konsultasi/${id}`, { method: "DELETE" })
      .then((response) => {
        if (!response.ok) {
          return response.json().then((err) => {
            throw err;
          });
        }
        return response.json();
      })
      .then((data) => {
        alert("Konsultasi berhasil dihapus");
        fetchKonsultasi();
      })
      .catch((error) => {
        console.error("Error:", error);
        alert("Gagal menghapus konsultasi: " + (error.error || error.message));
      });
  }

  // ================= SEARCH FUNCTIONALITY =================

  // Patient search
  document.getElementById("searchInput").addEventListener("input", function () {
    const searchTerm = this.value.toLowerCase();
    const rows = document.querySelectorAll("#patientsTableBody tr");

    rows.forEach((row) => {
      const text = row.textContent.toLowerCase();
      row.style.display = text.includes(searchTerm) ? "" : "none";
    });
  });

  // Doctor search
  document
    .getElementById("searchDoctorInput")
    .addEventListener("input", function () {
      const searchTerm = this.value.toLowerCase();
      const rows = document.querySelectorAll("#doctorsTableBody tr");

      rows.forEach((row) => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? "" : "none";
      });
    });

  // Resepsionis search
  document
    .getElementById("searchResepsionisInput")
    .addEventListener("input", function () {
      const searchTerm = this.value.toLowerCase();
      const rows = document.querySelectorAll("#resepsinoisTableBody tr");

      rows.forEach((row) => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? "" : "none";
      });
    });

  // Konsultasi search
  document
    .getElementById("searchKonsultasiInput")
    .addEventListener("input", function () {
      const searchTerm = this.value.toLowerCase();
      const rows = document.querySelectorAll("#konsultasiTableBody tr");

      rows.forEach((row) => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? "" : "none";
      });
    });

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
      document.getElementById(sectionId).style.display = "block";
    });
  });

  // Initialize by showing dashboard
  document.getElementById("dashboard").style.display = "block";

  document
    .querySelector('a[data-section="log-out"]')
    .addEventListener("click", function (e) {
      e.preventDefault();

      if (confirm("Apakah Anda yakin ingin keluar?")) {
        // Tetap simpan data login, langsung redirect saja
        window.location.href = "../index.html";
      }
    });
});

