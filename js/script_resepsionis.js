document.addEventListener("DOMContentLoaded", function () {
  // Load all data when page loads
  loadPatientsData();
  loadRekamMedis();
  loadCounts();
  loadJadwalDokter();
  fetchKonsultasi();

  // Modal elements
  const addUserModal = document.getElementById("addUserModal");
  const editUserModal = document.getElementById("editUserModal");
  const addRekamMedisModal = document.getElementById("addRekamMedisModal");
  const editRekamMedisModal = document.getElementById("editRekamMedisModal");
  const editJadwalModal = document.getElementById("editJadwalModal");
  const addKonsultasiModal = document.getElementById("addKonsultasiModal");
  const editKonsultasiModal = document.getElementById("editKonsultasiModal");

  // Buttons to open modals
  const addUserBtn = document.querySelector(".tambahuser a");
  const addRekamMedisBtn = document.querySelector(".tambahuser a");
  const addKonsultasiBtn = document.getElementById("addKonsultasiBtn");
  const closeButtons = document.querySelectorAll(".close");

  // Open modals
  addUserBtn.addEventListener("click", function (e) {
    e.preventDefault();
    addUserModal.style.display = "block";
  });

  // Open add user modal
  if (addRekamMedisBtn) {
    addRekamMedisBtn.addEventListener("click", function (e) {
      e.preventDefault();
      addRekamMedisModal.style.display = "block";
    });
  }

  // Open add konsultasi
  addKonsultasiBtn.addEventListener("click", function (e) {
    e.preventDefault();
    addKonsultasiModal.style.display = "block";
  });

  // Close modals
  closeButtons.forEach((button) => {
    button.addEventListener("click", function () {
      addUserModal.style.display = "none";
      editUserModal.style.display = "none";
      addRekamMedisModal.style.display = "none";
      editRekamMedisModal.style.display = "none";
      editJadwalModal.style.display = "none";
      addKonsultasiModal.style.display = "none";
      editKonsultasiModal.style.display = "none";
    });
  });

  // Close modals when clicking outside
  window.addEventListener("click", function (e) {
    if (e.target === addUserModal) addUserModal.style.display = "none";
    if (e.target === editUserModal) editUserModal.style.display = "none";
    if (e.target === addRekamMedisModal)
      addRekamMedisModal.style.display = "none";
    if (e.target === editRekamMedisModal)
      editRekamMedisModal.style.display = "none";
    if (e.target === editJadwalModal) editJadwalModal.style.display = "none";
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

  // ================= JADWAL DOKTER FUNCTIONS =================

  // Fungsi untuk memuat data jadwal dokter
  function loadJadwalDokter() {
    fetch("http://localhost:3000/api/jadwal-dokter")
      .then((response) => {
        if (!response.ok) throw new Error("Gagal mengambil data jadwal dokter");
        return response.json();
      })
      .then((data) => {
        displayJadwalDokter(data);
      })
      .catch((error) => {
        console.error("Error:", error);
        alert("Gagal memuat data jadwal dokter: " + error.message);
      });
  }

  // Fungsi untuk menampilkan data jadwal dokter di tabel
  function displayJadwalDokter(jadwalList) {
    const tableBody = document.getElementById("jadwalTableBody");
    tableBody.innerHTML = "";

    if (!jadwalList || jadwalList.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="7" class="text-center">Tidak ada data jadwal dokter</td></tr>`;
      return;
    }

    jadwalList.forEach((jadwal) => {
      const row = document.createElement("tr");

      row.innerHTML = `
          <td>${jadwal.nama_dokter || "-"}</td>
          <td>${formatTanggal(jadwal.tanggal)}</td>
          <td>${jadwal.jam_mulai || "-"}</td>
          <td>${jadwal.jam_selesai || "-"}</td>
          <td>${jadwal.kuota || 0}</td>
          <td>${jadwal.tersedia || 0}</td>
          <td class="action-buttons">
            <button class="edit-btn edit-jadwal-btn" data-id="${jadwal.id}">
              <i data-feather="edit-2"></i> Edit
            </button>
          </td>
        `;

      tableBody.appendChild(row);
    });

    // Tambahkan event listener untuk tombol edit jadwal
    document.querySelectorAll(".edit-jadwal-btn").forEach((button) => {
      button.addEventListener("click", function () {
        const id = this.getAttribute("data-id");
        editJadwal(id);
      });
    });

    feather.replace();
  }

  // Fungsi untuk mengedit jadwal dokter
  function editJadwal(id) {
    fetch(`http://localhost:3000/api/jadwal-dokter/${id}`)
      .then((response) => {
        if (!response.ok) throw new Error("Gagal mengambil data jadwal");
        return response.json();
      })
      .then((jadwal) => {
        // Isi form edit dengan data yang ada
        document.getElementById("editJadwalId").value = jadwal.id;
        document.getElementById("editNamaDokter").value =
          jadwal.nama_dokter || "-";
        document.getElementById("editTanggal").value =
          jadwal.tanggal.split("T")[0];
        document.getElementById("editJamMulai").value = jadwal.jam_mulai;
        document.getElementById("editJamSelesai").value = jadwal.jam_selesai;
        document.getElementById("editKuota").value = jadwal.kuota;
        document.getElementById("editTersedia").value = jadwal.tersedia;

        // Tampilkan modal edit jadwal dan pastikan modal lain tertutup
        editJadwalModal.style.display = "block";
        editUserModal.style.display = "none";
        addUserModal.style.display = "none";
      })
      .catch((error) => {
        console.error("Error:", error);
        alert("Gagal memuat data jadwal: " + error.message);
      });
  }

  // Handle form edit jadwal dokter
  document
    .getElementById("editJadwalForm")
    .addEventListener("submit", function (e) {
      e.preventDefault();

      const id = document.getElementById("editJadwalId").value;
      const tanggal = document.getElementById("editTanggal").value;
      const jam_mulai = document.getElementById("editJamMulai").value;
      const jam_selesai = document.getElementById("editJamSelesai").value;
      const kuota = document.getElementById("editKuota").value;
      const tersedia = document.getElementById("editTersedia").value;

      // Validasi input
      if (!tanggal || !jam_mulai || !jam_selesai || !kuota || !tersedia) {
        alert("Semua field harus diisi!");
        return;
      }

      const data = {
        tanggal,
        jam_mulai,
        jam_selesai,
        kuota,
        tersedia,
      };

      fetch(`http://localhost:3000/api/jadwal-dokter/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })
        .then((response) => {
          if (!response.ok) {
            return response.json().then((err) => {
              throw err;
            });
          }
          return response.json();
        })
        .then((data) => {
          alert("Jadwal dokter berhasil diperbarui!");
          editJadwalModal.style.display = "none";
          loadJadwalDokter();
        })
        .catch((error) => {
          console.error("Error:", error);
          alert("Gagal memperbarui jadwal: " + (error.error || error.message));
        });
    });

  // ================= UTILITY FUNCTIONS =================

  // Fungsi untuk memformat tanggal
  function formatTanggal(dateString) {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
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

  // Function to edit consultation
  async function editKonsultasi(id) {
    try {
      const response = await fetch(
        `http://localhost:3000/api/konsultasi/${id}`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const konsultasi = await response.json();

      // Fill the edit form
      document.getElementById("editKonsultasiId").value = konsultasi.id;
      document.getElementById("editNamaPasien").value =
        konsultasi.nama || konsultasi.nama_pasien || "";
      document.getElementById("editEmailkonsultasi").value =
        konsultasi.email || "";
      document.getElementById("editTelepon").value = konsultasi.telepon || "";
      document.getElementById("editTanggalKonsultasi").value =
        konsultasi.tanggal_konsultasi
          ? new Date(konsultasi.tanggal_konsultasi).toISOString().slice(0, 16)
          : "";
      document.getElementById("editKeluhan").value = konsultasi.keluhan || "";
      document.getElementById("editStatus").value =
        konsultasi.status || "pending";

      // Show the modal
      editKonsultasiModal.style.display = "block";
      editUserModal.style.display = "none";
      editJadwalModal.style.display = "none";
      addKonsultasiModal.style.display = "none";
    } catch (error) {
      console.error("Error fetching consultation data:", error);
      alert("Gagal memuat data konsultasi: " + error.message);
    }
  }

  // Handle edit konsultasi form submission
  document
    .getElementById("editKonsultasiForm")
    .addEventListener("submit", function (e) {
      e.preventDefault();

      const id = document.getElementById("editKonsultasiId").value;
      const nama = document.getElementById("editNamaPasien").value;
      const email = document.getElementById("editEmailkonsultasi").value;
      const telepon = document.getElementById("editTelepon").value;
      const tanggal_konsultasi = document.getElementById(
        "editTanggalKonsultasi"
      ).value;
      const keluhan = document.getElementById("editKeluhan").value;
      const status = document.getElementById("editStatus").value;

      // Validation
      if (
        !nama ||
        !email ||
        !telepon ||
        !tanggal_konsultasi ||
        !keluhan ||
        !status
      ) {
        alert("Semua field harus diisi!");
        return;
      }

      fetch(`http://localhost:3000/api/konsultasi/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nama,
          email,
          telepon,
          tanggal_konsultasi,
          keluhan,
          status,
        }),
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
          alert("Konsultasi berhasil diperbarui!");
          editKonsultasiModal.style.display = "none";
          fetchKonsultasi();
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
          <td class="status-${konsul.status.toLowerCase()}">${
        konsul.status || "-"
      }</td>
          <td>${formattedDate}</td>
          <td class="action-buttons">
            <button class="edit-btn edit-konsultasi-btn" data-id="${konsul.id}">
              <i data-feather="edit-2"></i> Edit
            </button>
            <button class="delete-btn" data-id="${konsul.id}">
              <i data-feather="trash-2"></i> Hapus
            </button>
          </td>
        `;

      tableBody.appendChild(row);
    });

    // Add event listeners to edit buttons
    document.querySelectorAll(".edit-konsultasi-btn").forEach((button) => {
      button.addEventListener("click", function () {
        const id = this.getAttribute("data-id");
        editKonsultasi(id);
      });
    });

    // Add event listeners to delete buttons
    document.querySelectorAll(".delete-btn").forEach((button) => {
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
            throw new Error(err.error || "Gagal menghapus konsultasi");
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
        alert("Gagal menghapus konsultasi: " + error.message);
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

  // Jadwal dokter search
  document
    .getElementById("searchJadwalInput")
    .addEventListener("input", function () {
      const searchTerm = this.value.toLowerCase();
      const rows = document.querySelectorAll("#jadwalTableBody tr");

      rows.forEach((row) => {
        const rowText = row.textContent.toLowerCase();
        row.style.display = rowText.includes(searchTerm) ? "" : "none";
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
