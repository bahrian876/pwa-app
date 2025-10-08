// app.js
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function() {
    navigator.serviceWorker.register('service-worker.js')
      .then(function(registration) {
        console.log('Service Worker didaftarkan:', registration);

        // Force update jika ada versi baru
        if (registration.waiting) {
          registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        }

        registration.onupdatefound = () => {
          const newSW = registration.installing;
          newSW.onstatechange = () => {
            if (newSW.state === 'installed' && navigator.serviceWorker.controller) {
              window.location.reload();
            }
          };
        };
      })
      .catch(function(error) {
        console.log('Service Worker gagal daftar:', error);
      });
  });
}

// Simpan data tempatan bila offline
window.addEventListener('offline', () => {
  const ref = document.getElementById('ref') ? document.getElementById('ref').value : '';
  localStorage.setItem('offlineData', JSON.stringify({ ref }));
  alert('Data disimpan secara tempatan. Ia akan disinkronkan bila online.');
});

// Sync data bila online
window.addEventListener('online', () => {
  // Logik sync boleh ditambah di sini, contoh:
  const offlineData = localStorage.getItem('offlineData');
  if (offlineData) {
    // TODO: Hantar data ke server jika perlu
    localStorage.removeItem('offlineData');
  }
  location.reload();
});

function showTab(tabIndex) {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  tabButtons.forEach((btn, i) => {
    btn.classList.toggle('active', i === tabIndex);
  });
  tabContents.forEach((content, i) => {
    content.classList.toggle('active', i === tabIndex);
  });
  localStorage.setItem('activeTabIndex', tabIndex); // Simpan tab aktif
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (tabIndex === 2) {
    loadA15Data();
  }
}

/* ...salin semua isi <script> dari HTML asal di sini... */
    function formatDateToDDMMYYYY(dateString) {
      if (!dateString) return "";
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      const day = date.getDate().toString().padStart(2, "0");
      const month = (date.getMonth() + 1).toString().padStart(2, "0");
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    }
    function parseDDMMYYYYToDateInput(dateString) {
      if (!dateString || !/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) return dateString;
      const [day, month, year] = dateString.split("/");
      return `${year}-${month}-${day}`;
    }
    function capitalizeWords(str) {
      if (!str) return str;
      return str.replace(/\b\w/g, char => char.toUpperCase());
    }
    function toUpperCase(str) {
      if (!str) return str;
      return str.toUpperCase();
    }
    function validateForm(showAlert = true) {
      const dateInput = document.getElementById("date");
      const supervisorInput = document.getElementById("supervisor");
      const header = {
        date: dateInput ? dateInput.value : "",
        supervisor: supervisorInput ? supervisorInput.value : ""
      };
      if (!header.date || !header.supervisor) {
        if (showAlert) {
          alert("Sila isi Tarikh dan Supervisor sebelum mencetak PDF.");
        }
        return false;
      }
      return true;
    }
    function showTab(idx) {
      document.querySelectorAll('.tab-btn').forEach((btn, i) => btn.classList.toggle('active', i === idx));
      document.querySelectorAll('.tab-content').forEach((tab, i) => tab.classList.toggle('active', i === idx));
      window.scrollTo({top: 0, behavior: 'smooth'});
      if (idx === 2) {
        loadA15Data();
      }
    }
    function scrollToTop() {
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
    function scrollToBottom() {
      window.scrollTo({top: document.body.scrollHeight, behavior: 'smooth'});
    }
    let workTabCount = 0;
    let pendingAction = null;
    function addWorkTabFromParent(parentId) {
      pendingAction = { type: 'add', parentId };
      const popupOverlay = document.getElementById("popupOverlay");
      const placementPopup = document.getElementById("placementPopup");
      if (popupOverlay) popupOverlay.style.display = "block";
      if (placementPopup) placementPopup.style.display = "block";
    }
    function selectPlacement(placement) {
      pendingAction.placement = placement;
      const popupOverlay = document.getElementById("popupOverlay");
      const placementPopup = document.getElementById("placementPopup");
      const confirmationPopup = document.getElementById("confirmationPopup");
      const confirmationMessage = document.getElementById("confirmationMessage");
      if (placementPopup) placementPopup.style.display = "none";
      if (confirmationPopup) confirmationPopup.style.display = "block";
      if (confirmationMessage) confirmationMessage.textContent = `Adakah anda pasti ingin menambah tab baru ${placement === 'end' ? 'ke akhir' : 'selepas tab induk'}?`;
    }
    function showSaveConfirmation() {
      pendingAction = { type: 'save' };
      const popupOverlay = document.getElementById("popupOverlay");
      const confirmationPopup = document.getElementById("confirmationPopup");
      const confirmationMessage = document.getElementById("confirmationMessage");
      if (popupOverlay) popupOverlay.style.display = "block";
      if (confirmationPopup) confirmationPopup.style.display = "block";
      if (confirmationMessage) confirmationMessage.textContent = "Adakah anda pasti ingin menyimpan data ini?";
    }
    function confirmAction() {
      if (!pendingAction) return;
      const { type, parentId, placement, idx } = pendingAction;
      if (type === 'save') {
        autosave();
        alert("Data telah disimpan.");
      } else if (type === 'add') {
        const workTabs = document.getElementById("workTabs");
        const parentTab = document.getElementById(parentId);
        if (!workTabs || !parentTab) return;
        const dateInput = document.getElementById("date");
        const day = dateInput && dateInput.value ? new Date(dateInput.value).getDate().toString() : "";
        const nameInput = parentTab.querySelector(".name")?.value || "";
        const tabId = `workTab${workTabCount}`;
        const tabDiv = document.createElement("div");
        tabDiv.className = "work-entry";
        tabDiv.id = tabId;
        tabDiv.innerHTML = `
          <div class="entry-no">No: ${workTabCount + 1}</div>
          <div class="entry-column">
            <label>Day</label><input type="text" class="day" value="${day}" readonly>
            <label>EID - Name</label><input type="text" class="name" value="${capitalizeWords(nameInput)}">
            <label>Type of Work</label><input type="text" class="work" value="${capitalizeWords("")}">
            <label>Hr</label><input type="number" class="hr" step="0.01" value="">
            <label>Phase</label><input type="text" class="phase" value="${toUpperCase("")}">
            <label>Block</label><input type="text" class="block" value="${toUpperCase("")}">
            <label>Petak</label><input type="text" class="petak" value="${toUpperCase("")}">
            <label>QTY</label><input type="number" class="qty" step="0.01" value="">
            <label>UOM</label><input type="text" class="uom" value="${capitalizeWords("")}">
            <label>PRICE</label><input type="number" class="price" step="0.01" value="">
            <label>TOTAL</label><input type="text" class="total" readonly value="">
            <label>Remark</label><textarea class="remark">${""}</textarea>
            <div class="tab-buttons">
              <button class="add-tab-new" onclick="addWorkTabFromParent('${tabId}', true)">Tambah Tab Kerja</button>
              <button class="remove-tab" onclick="removeWorkTab('${tabId}')">Padam</button>
            </div>
          </div>`;
        if (placement === 'afterParent') {
          parentTab.insertAdjacentElement('afterend', tabDiv);
        } else {
          workTabs.appendChild(tabDiv);
        }
        tabDiv.querySelectorAll("input, textarea").forEach(el => {
          let originalValue = el.value;
          if (el.classList.contains("name") || el.classList.contains("work") || el.classList.contains("uom")) {
            el.addEventListener("input", (e) => {
              e.target.value = capitalizeWords(e.target.value);
              originalValue = e.target.value;
              calculateTotals();
              // autosave(); // <-- Buang autosave di sini
            });
            if (el.classList.contains("uom") || el.classList.contains("work") || el.classList.contains("phase") || el.classList.contains("petak")) {
              el.addEventListener("click", () => el.select());
            }
            if (el.classList.contains("name")) {
              el.addEventListener("dblclick", () => el.select());
            }
          } else if (el.classList.contains("phase") || el.classList.contains("petak") || el.classList.contains("block")) {
            el.addEventListener("input", (e) => {
              e.target.value = toUpperCase(e.target.value);
              originalValue = e.target.value;
              calculateTotals();
              // autosave(); // <-- Buang autosave di sini
            });
            el.addEventListener("click", () => el.select());
          } else if (!el.hasAttribute("readonly")) {
            el.addEventListener("input", () => {
              calculateTotals();
              // autosave(); // <-- Buang autosave di sini
            });
          }
          if (el.classList.contains("work") || el.classList.contains("remark")) {
            el.addEventListener("click", (e) => {
              e.preventDefault();
              el.focus();
              originalValue = el.value;
            });
          } else if (el.classList.contains("day") || el.classList.contains("hr") || 
                     el.classList.contains("block") || el.classList.contains("qty") || 
                     el.classList.contains("price") || el.classList.contains("name")) {
            el.addEventListener("click", () => {
              el.select();
              originalValue = el.value;
            });
          }
          if (el.classList.contains("work") || el.classList.contains("remark")) {
            el.addEventListener("keydown", (e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                const entry = el.closest(".work-entry");
                const inputs = Array.from(entry.querySelectorAll("input, textarea"));
                const inputIndex = inputs.indexOf(el);
                if (el.selectionStart === 0 && el.selectionEnd === el.value.length) {
                  el.value = originalValue;
                }
                if (inputIndex < inputs.length - 1) {
                  const nextInput = inputs[inputIndex + 1];
                  nextInput.focus();
                }
              } else if ((e.key === "Delete" || e.key === "Backspace") && el.selectionStart === 0 && el.selectionEnd === el.value.length) {
                e.preventDefault();
                el.value = originalValue;
                el.focus();
              }
            });
            el.addEventListener("beforeinput", (e) => {
              if (el.selectionStart === 0 && el.selectionEnd === el.value.length && (e.inputType === "deleteContentBackward" || e.inputType === "deleteContentForward")) {
                e.preventDefault();
                el.value = originalValue;
              }
            });
            el.addEventListener("input", () => {
              originalValue = el.value;
            });
            el.addEventListener("blur", () => {
              if (!el.value && originalValue) {
                el.value = originalValue;
                // autosave();
              }
            });
          }
        });
        workTabCount++;
        updateNumbers();
        calculateTotals();
        autosave();
        tabDiv.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (type === 'remove') {
        const tab = document.getElementById(parentId);
        if (tab) {
          tab.remove();
          updateNumbers();
          calculateTotals();
          autosave();
        }
      } else if (type === 'removeLast') {
        const workTabs = document.getElementById("workTabs");
        if (workTabs) {
          const lastTab = workTabs.lastElementChild;
          if (lastTab) {
            lastTab.remove();
            workTabCount--;
            updateNumbers();
            calculateTotals();
            autosave();
          }
        }
      } else if (type === 'load') {
        const allData = JSON.parse(localStorage.getItem("borangA2multi") || "[]");
        const data = allData[idx];
        if (data) {
          const refInput = document.getElementById("ref");
          const estateInput = document.getElementById("estate");
          const divisionInput = document.getElementById("division");
          const supervisorInput = document.getElementById("supervisor");
          const monthInput = document.getElementById("month");
          const dateInput = document.getElementById("date");
          if (refInput) refInput.value = data.header.ref || "";
          if (estateInput) estateInput.value = data.header.estate || "";
          if (divisionInput) divisionInput.value = data.header.division || "";
          if (supervisorInput) supervisorInput.value = data.header.supervisor || "";
          if (monthInput) monthInput.value = data.header.month || "";
          if (dateInput) dateInput.value = data.header.date || "";
          const workTabs = document.getElementById("workTabs");
          if (workTabs) {
            workTabs.innerHTML = "";
            workTabCount = 0;
            data.entries.forEach((entry, index) => {
              addWorkTab();
              const currentTab = document.getElementById(`workTab${workTabCount - 1}`);
              if (currentTab) {
                currentTab.querySelector(".name").value = entry.name || "";
                currentTab.querySelector(".work").value = entry.work || "";
                currentTab.querySelector(".hr").value = entry.hr || "";
                currentTab.querySelector(".phase").value = entry.phase || "";
                currentTab.querySelector(".block").value = entry.block || "";
                currentTab.querySelector(".petak").value = entry.petak || "";
                currentTab.querySelector(".qty").value = entry.qty || "";
                currentTab.querySelector(".uom").value = entry.uom || "";
                currentTab.querySelector(".price").value = entry.price || "";
                currentTab.querySelector(".total").value = entry.total || "";
                currentTab.querySelector(".remark").value = entry.remark || "";
              }
            });
            updateNumbers();
            calculateTotals();
          }
        }
      }
      cancelAction();
    }
    function cancelAction() {
      const popupOverlay = document.getElementById("popupOverlay");
      const confirmationPopup = document.getElementById("confirmationPopup");
      const placementPopup = document.getElementById("placementPopup");
      if (popupOverlay) popupOverlay.style.display = "none";
      if (confirmationPopup) confirmationPopup.style.display = "none";
      if (placementPopup) placementPopup.style.display = "none";
      pendingAction = null;
    }
    function addWorkTab() {
      const workTabs = document.getElementById("workTabs");
      if (!workTabs) return;
      const dateInput = document.getElementById("date");
      const day = dateInput && dateInput.value ? new Date(dateInput.value).getDate().toString() : "";
      const tabId = `workTab${workTabCount}`;
      const tabDiv = document.createElement("div");
      tabDiv.className = "work-entry";
      tabDiv.id = tabId;
      tabDiv.innerHTML = `
        <div class="entry-no">No: ${workTabCount + 1}</div>
        <div class="entry-column">
          <label>Day</label><input type="text" class="day" value="${day}" readonly>
          <label>EID - Name</label><input type="text" class="name" value="${capitalizeWords("")}">
          <label>Type of Work</label><input type="text" class="work" value="${capitalizeWords("")}">
          <label>Hr</label><input type="number" class="hr" step="0.01" value="">
          <label>Phase</label><input type="text" class="phase" value="${toUpperCase("")}">
          <label>Block</label><input type="text" class="block" value="${toUpperCase("")}">
          <label>Petak</label><input type="text" class="petak" value="${toUpperCase("")}">
          <label>QTY</label><input type="number" class="qty" step="0.01" value="">
          <label>UOM</label><input type="text" class="uom" value="${capitalizeWords("")}">
          <label>PRICE</label><input type="number" class="price" step="0.01" value="">
          <label>TOTAL</label><input type="text" class="total" readonly value="">
          <label>Remark</label><textarea class="remark">${""}</textarea>
          <div class="tab-buttons">
            <button class="add-tab-new" onclick="addWorkTabFromParent('${tabId}', true)">Tambah Tab Kerja</button>
            <button class="remove-tab" onclick="removeWorkTab('${tabId}')">Padam</button>
          </div>
        </div>`;
      workTabs.appendChild(tabDiv);
      tabDiv.querySelectorAll("input, textarea").forEach(el => {
        let originalValue = el.value;
        if (el.classList.contains("name") || el.classList.contains("work") || el.classList.contains("uom")) {
          el.addEventListener("input", (e) => {
            e.target.value = capitalizeWords(e.target.value);
            originalValue = e.target.value;
            calculateTotals();
            // autosave(); // <-- Buang autosave di sini
          });
          if (el.classList.contains("uom") || el.classList.contains("work") || el.classList.contains("phase") || el.classList.contains("petak")) {
            el.addEventListener("click", () => el.select());
          }
          if (el.classList.contains("name")) {
            el.addEventListener("dblclick", () => el.select());
          }
        } else if (el.classList.contains("phase") || el.classList.contains("petak") || el.classList.contains("block")) {
          el.addEventListener("input", (e) => {
            e.target.value = toUpperCase(e.target.value);
            originalValue = e.target.value;
            calculateTotals();
            // autosave(); // <-- Buang autosave di sini
          });
          el.addEventListener("click", () => el.select());
        } else if (!el.hasAttribute("readonly")) {
          el.addEventListener("input", () => {
            calculateTotals();
            // autosave(); // <-- Buang autosave di sini
          });
        }
        if (el.classList.contains("work") || el.classList.contains("remark")) {
          el.addEventListener("click", (e) => {
            e.preventDefault();
            el.focus();
            originalValue = el.value;
          });
        } else if (el.classList.contains("day") || el.classList.contains("hr") || 
                   el.classList.contains("block") || el.classList.contains("qty") || 
                   el.classList.contains("price") || el.classList.contains("name")) {
          el.addEventListener("click", () => {
            el.select();
            originalValue = el.value;
          });
        }
        if (el.classList.contains("work") || el.classList.contains("remark")) {
          el.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              const entry = el.closest(".work-entry");
              const inputs = Array.from(entry.querySelectorAll("input, textarea"));
              const inputIndex = inputs.indexOf(el);
              if (el.selectionStart === 0 && el.selectionEnd === el.value.length) {
                el.value = originalValue;
              }
              if (inputIndex < inputs.length - 1) {
                const nextInput = inputs[inputIndex + 1];
                nextInput.focus();
              }
            } else if ((e.key === "Delete" || e.key === "Backspace") && el.selectionStart === 0 && el.selectionEnd === el.value.length) {
              e.preventDefault();
              el.value = originalValue;
              el.focus();
            }
          });
          el.addEventListener("beforeinput", (e) => {
            if (el.selectionStart === 0 && el.selectionEnd === el.value.length && (e.inputType === "deleteContentBackward" || e.inputType === "deleteContentForward")) {
              e.preventDefault();
              el.value = originalValue;
            }
          });
          el.addEventListener("input", () => {
            originalValue = el.value;
          });
          el.addEventListener("blur", () => {
            if (!el.value && originalValue) {
              el.value = originalValue;
              // autosave();
            }
          });
        }
      });
      workTabCount++;
      updateNumbers();
      calculateTotals();
      autosave();
      tabDiv.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    function removeWorkTab(tabId) {
      pendingAction = { type: 'remove', parentId: tabId };
      const popupOverlay = document.getElementById("popupOverlay");
      const confirmationPopup = document.getElementById("confirmationPopup");
      const confirmationMessage = document.getElementById("confirmationMessage");
      if (popupOverlay) popupOverlay.style.display = "block";
      if (confirmationPopup) confirmationPopup.style.display = "block";
      if (confirmationMessage) confirmationMessage.textContent = "Adakah anda pasti ingin memadam tab ini?";
    }
    function removeWorkEntry() {
      const workTabs = document.getElementById("workTabs");
      if (!workTabs || !workTabs.lastElementChild) return;
      pendingAction = { type: 'removeLast' };
      const popupOverlay = document.getElementById("popupOverlay");
      const confirmationPopup = document.getElementById("confirmationPopup");
      const confirmationMessage = document.getElementById("confirmationMessage");
      if (popupOverlay) popupOverlay.style.display = "block";
      if (confirmationPopup) confirmationPopup.style.display = "block";
      if (confirmationMessage) confirmationMessage.textContent = "Adakah anda pasti ingin memadam baris terakhir?";
    }
    function updateNumbers() {
      document.querySelectorAll(".work-entry").forEach((entry, i) => {
        const entryNo = entry.querySelector(".entry-no");
        if (entryNo) entryNo.textContent = `No: ${i + 1}`;
      });
    }
    function calculateTotals() {
      document.querySelectorAll(".work-entry").forEach(entry => {
        const qty = parseFloat(entry.querySelector(".qty")?.value || 0) || 0;
        const price = parseFloat(entry.querySelector(".price")?.value || 0) || 0;
        // Bundar ke 2 titik perpuluhan
        const total = Math.round(qty * price * 100) / 100;
        const totalInput = entry.querySelector(".total");
        if (totalInput) totalInput.value = total ? total.toFixed(2) : "";
      });
    }
    function updateAllDays() {
      const dateInput = document.getElementById("date");
      const day = dateInput && dateInput.value ? new Date(dateInput.value).getDate().toString() : "";
      document.querySelectorAll(".work-entry .day").forEach(input => {
        if (input) input.value = day;
      });
      calculateTotals();
      autosave();
    }
    function autosave() {
      if (!validateForm(false)) return;
      const allData = JSON.parse(localStorage.getItem("borangA2multi") || "[]");
      const dateInput = document.getElementById("date");
      const refInput = document.getElementById("ref");
      const estateInput = document.getElementById("estate");
      const divisionInput = document.getElementById("division");
      const supervisorInput = document.getElementById("supervisor");
      const monthInput = document.getElementById("month");
      const header = {
        ref: refInput ? refInput.value : "",
        estate: estateInput ? toUpperCase(estateInput.value) : "",
        division: divisionInput ? divisionInput.value : "",
        supervisor: supervisorInput ? capitalizeWords(supervisorInput.value) : "",
        month: monthInput ? monthInput.value : "",
        date: dateInput ? dateInput.value : ""
      };
      const entries = Array.from(document.querySelectorAll(".work-entry")).map(entry => {
        return {
          day: entry.querySelector(".day")?.value || "",
          name: entry.querySelector(".name")?.value || "",
          work: entry.querySelector(".work")?.value || "",
          hr: entry.querySelector(".hr")?.value || "",
          phase: entry.querySelector(".phase")?.value || "",
          block: entry.querySelector(".block")?.value || "",
          petak: entry.querySelector(".petak")?.value || "",
          qty: entry.querySelector(".qty")?.value || "",
          uom: entry.querySelector(".uom")?.value || "",
          price: entry.querySelector(".price")?.value || "",
          total: entry.querySelector(".total")?.value || "",
          remark: entry.querySelector(".remark")?.value || ""
        };
      });
      let existingIdx = allData.findIndex(item => item.header.date === header.date);
      if (existingIdx >= 0) {
        allData[existingIdx] = { header, entries };
      } else {
        allData.push({ header, entries });
      }
      // Simpan hanya 31 data terbaru (ikut tarikh paling baru)
      allData.sort((a, b) => new Date(b.header.date) - new Date(a.header.date));
      const filteredData = allData.slice(0, 31);
      localStorage.setItem("borangA2multi", JSON.stringify(filteredData));
      refreshDateList();
    }
    function refreshDateList() {
      const allData = JSON.parse(localStorage.getItem("borangA2multi") || "[]");
      const dateSelect = document.getElementById("dateSelect");
      if (dateSelect) {
        dateSelect.innerHTML = "<option value=''>--Pilih Tarikh--</option>";
        allData.forEach((item, index) => {
          const formattedDate = formatDateToDDMMYYYY(item.header.date);
          dateSelect.innerHTML += `<option value="${index}">${formattedDate}</option>`;
        });
      }
    }
    function loadByDate() {
      const dateSelect = document.getElementById("dateSelect");
      if (!dateSelect) {
        console.error("Elemen dateSelect tidak wujud.");
        return;
      }
      const idx = dateSelect.value;
      if (idx === "") {
        clearForm();
        return;
      }
      try {
        const allData = JSON.parse(localStorage.getItem("borangA2multi") || "[]");
        const data = allData[idx];
        if (!data) {
          clearForm();
          return;
        }
        pendingAction = { type: 'load', idx };
        const popupOverlay = document.getElementById("popupOverlay");
        const confirmationPopup = document.getElementById("confirmationPopup");
        const confirmationMessage = document.getElementById("confirmationMessage");
        if (popupOverlay) popupOverlay.style.display = "block";
        if (confirmationPopup) confirmationPopup.style.display = "block";
        if (confirmationMessage) confirmationMessage.textContent = `Adakah anda pasti ingin memuatkan data untuk tarikh ${formatDateToDDMMYYYY(data.header.date)}?`;
      } catch (e) {
        console.error("Ralat semasa mengakses localStorage:", e);
        alert("Gagal memuatkan data. Sila cuba lagi.");
      }
    }
    function clearForm() {
      const inputs = ["ref", "estate", "division", "supervisor", "month", "date"];
      inputs.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = "";
      });
      const workTabs = document.getElementById("workTabs");
      if (workTabs) workTabs.innerHTML = "";
      workTabCount = 0;
      addWorkTab();
      calculateTotals();
      refreshDateList();
    }
    function clearAll() {
      const dateInput = document.getElementById("date");
      const currentDate = dateInput ? dateInput.value : "";
      if (!currentDate) {
        alert("Sila pilih tarikh sebelum memadam data.");
        return;
      }
      if (!confirm(`Adakah anda pasti ingin memadam semua data untuk tarikh ${formatDateToDDMMYYYY(currentDate)}?`)) return;
      const allData = JSON.parse(localStorage.getItem("borangA2multi") || "[]");
      const filteredData = allData.filter(item => item.header.date !== currentDate);
      localStorage.setItem("borangA2multi", JSON.stringify(filteredData));
      const workTabs = document.getElementById("workTabs");
      if (workTabs) workTabs.innerHTML = "";
      const inputs = ["ref", "estate", "division", "supervisor", "month", "date"];
      inputs.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = "";
      });
      workTabCount = 0;
      calculateTotals();
      refreshDateList();
      addWorkTab();
    }
    function transformRefNo(ref) {
      if (!ref || !ref.startsWith("A2-")) return "";
      const match = ref.match(/^A2-(\d{2})(?:\/\d{2})?$/);
      return match ? `A15-${match[1]}` : "";
    }
    function adjustPetakFontSize() {
      document.querySelectorAll('.pdf-section td:nth-child(8)').forEach(cell => {
        const textLength = cell.textContent.length;
        let fontSize;
        if (textLength > 20) {
          fontSize = 6;
        } else if (textLength > 10) {
          fontSize = 7;
        } else if (textLength > 5) {
          fontSize = 8;
        } else {
          fontSize = 9;
        }
        cell.style.fontSize = `${fontSize}pt`;
      });
    }
    function loadPDFTab() {
      if (!validateForm(true)) {
        showTab(0);
        return;
      }
      const h = {
        ref: document.getElementById("ref")?.value || "",
        estate: document.getElementById("estate")?.value || "",
        division: document.getElementById("division")?.value || "",
        supervisor: document.getElementById("supervisor")?.value || "",
        month: document.getElementById("month")?.value || "",
        date: document.getElementById("date")?.value || ""
      };
      const rows = Array.from(document.querySelectorAll(".work-entry")).map(entry => {
        return {
          day: entry.querySelector(".day")?.value || "",
          name: entry.querySelector(".name")?.value || "",
          work: entry.querySelector(".work")?.value || "",
          hr: entry.querySelector(".hr")?.value || "",
          phase: entry.querySelector(".phase")?.value || "",
          block: entry.querySelector(".block")?.value || "",
          petak: entry.querySelector(".petak")?.value || "",
          qty: entry.querySelector(".qty")?.value || "",
          uom: entry.querySelector(".uom")?.value || "",
          price: entry.querySelector(".price")?.value || "",
          total: entry.querySelector(".total")?.value || "",
          remark: entry.querySelector(".remark")?.value || ""
        };
      });
      const pdfContent = document.getElementById("pdfContent");
      if (!pdfContent) return;
      pdfContent.innerHTML = "";
      const refNo = h.ref || "";
      const rowsPerPage = 30;
      const totalRows = rows.length;
      const totalPages = Math.ceil(totalRows / rowsPerPage);
      const createHeaderContent = (totalLabel) => `
        <div style="display: flex; justify-content: center; align-items: center; position: relative; width: 824px;">
          <h2 style="margin:0; font-size:1.2rem; font-weight:bold; flex:1; text-align:center;">
            MASIH JAYA GROUP (ESTATE : <span class="pdf_estate">${h.estate || ""}</span>)
          </h2>
          <span id="pdf_date">Borang A2 (29/01/24)</span>
        </div>
        <div class="workdone-row">
          <h3>WORKDONE (THIN)</h3>
          <div><strong>Ref No:</strong> <span class="pdf_ref">${refNo}</span></div>
        </div>
        <div class="info-section">
          <div><strong>Division:</strong> <span class="pdf_division">${h.division || ""}</span></div>
          <div><strong>Supervisor:</strong> <span class="pdf_supervisor">${h.supervisor || ""}</span></div>
          <div><strong>Bulan/Tahun:</strong> <span class="pdf_month">${
            h.month && h.month.match(/^\d{4}-\d{2}$/)
              ? (() => {
                  const bulanArr = ["Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai", "Ogos", "September", "Oktober", "November", "Disember"];
                  const [tahun, bulan] = h.month.split("-");
                  return bulanArr[parseInt(bulan, 10) - 1] + " " + tahun;
                })()
              : h.month || ""
          }</span></div>
        </div>
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Day</th>
              <th>EID - Name</th>
              <th>Type of Work</th>
              <th>Hr</th>
              <th>Phase</th>
              <th>Block</th>
              <th>Petak</th>
              <th>QTY</th>
              <th>UOM</th>
              <th>PRICE</th>
              <th>TOTAL</th>
              <th>REMARK</th>
            </tr>
          </thead>
          <tbody></tbody>
          <tfoot>
            <tr class="totals-row">
              <td colspan="4">${totalLabel}</td>
              <td class="pdf_hrTotal">0</td>
              <td colspan="5"></td>
              <td></td>
              <td class="pdf_rmTotal">0.00</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      `;
      let totalHr = 0, totalRM = 0;
      for (let page = 0; page < totalPages; page++) {
        const isLastPage = page === totalPages - 1;
        const totalLabel = isLastPage ? "Grand Total" : "Total";
        const section = document.createElement("div");
        section.className = "pdf-section";
        section.id = `pdfSection${page}`;
        section.innerHTML = createHeaderContent(totalLabel);
        pdfContent.appendChild(section);
        const tbody = section.querySelector("tbody");
        const startRow = page * rowsPerPage;
        const endRow = Math.min((page + 1) * rowsPerPage, totalRows);
        let pageHrTotal = 0, pageRmTotal = 0;
        for (let i = startRow; i < endRow; i++) {
          const row = rows[i];
          const tr = document.createElement("tr");
          // Jika Eid-name tiada data, day dikosongkan
          const showDay = row.name && row.name.trim() !== "" ? row.day || "" : "";
          tr.innerHTML = `
            <td>${i + 1}</td>
            <td>${showDay}</td>
            <td>${row.name || ""}</td>
            <td>${row.work || ""}</td>
            <td>${row.hr || ""}</td>
            <td>${row.phase || ""}</td>
            <td>${row.block || ""}</td>
            <td>${row.petak || ""}</td>
            <td>${row.qty || ""}</td>
            <td>${row.uom || ""}</td>
            <td>${row.price || ""}</td>
            <td>${row.total || ""}</td>
            <td>${row.remark || ""}</td>
          `;
          tbody.appendChild(tr);
          pageHrTotal += parseFloat(row.hr || 0);
          pageRmTotal += parseFloat(row.total || 0);
        }
        for (let i = endRow - startRow; i < rowsPerPage; i++) {
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td>${startRow + i + 1}</td>
            <td></td><td></td><td></td><td></td>
            <td></td><td></td><td></td><td></td>
            <td></td><td></td><td></td><td></td>
          `;
          tbody.appendChild(tr);
        }
        totalHr += pageHrTotal;
        totalRM += pageRmTotal;
        const hrTotalElement = section.querySelector(".pdf_hrTotal");
        const rmTotalElement = section.querySelector(".pdf_rmTotal");
        if (hrTotalElement) hrTotalElement.textContent = totalHr.toFixed(2);
        if (rmTotalElement) rmTotalElement.textContent = totalRM.toFixed(2);
        const signature = document.createElement("div");
        signature.className = "signature";
        signature.innerHTML = `
          <div class="signature-box prepared">
            <strong>Prepared By</strong><br><br>____________________<br><em>Name & Date</em>
          </div>
          <div class="signature-box checked">
            <strong>Checked By</strong><br><br>____________________<br><em>Name & Date</em>
          </div>
          <div class="signature-box approved">
            <strong>Approved By</strong><br><br>____________________<br><em>Name & Date</em>
          </div>
        `;
        section.appendChild(signature);
      }
      adjustPetakFontSize();
    }
    function generatePDF() {
      if (!validateForm(true)) return;
      window.scrollTo(0, 0);
      const pdfContent = document.getElementById("pdfContent");
      const supervisor = document.querySelector(".pdf_supervisor")?.textContent.trim().replace(/\s+/g, "_") || "Supervisor";
      const monthYear = document.querySelector(".pdf_month")?.textContent || "0000-00";
      const date = document.getElementById("date")?.value ? formatDateToDDMMYYYY(document.getElementById("date").value).replace(/\//g, "-") : "00-00-0000";
      const filename = `A2-${supervisor}-${date}.pdf`;
      const opt = {
        margin: [10, 15, 10, 10],
        filename: filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { 
          scale: 2,
          useCORS: true,
          windowWidth: 500,
          windowHeight: 2200
        },
        jsPDF: { 
          unit: 'px', 
          format: 'a4',
          orientation: 'portrait',
          putOnlyUsedFonts: true
        },
        pagebreak: { mode: ['css', 'legacy'], before: '.pdf-section:not(:first-child)' }
      };
      html2pdf().set(opt).from(pdfContent).toPdf().get('pdf').then(function(pdf) {
        let numPages = pdf.getNumberOfPages();
        for (let i = numPages; i >= 1; i--) {
          if (i % 2 === 0) {
            pdf.deletePage(i);
          }
        }
        pdf.save(filename);
      });
    }
    function generateA15PDF() {
      const element = document.getElementById('pageContentA15');
      const monthInput = document.getElementById("a15_month");
      const monthYear = monthInput ? monthInput.value.replace(/-/g, "_") : "0000_00";
      const supervisor = document.getElementById("a15_supervisor")?.textContent.trim().replace(/\s+/g, "_") || "Supervisor";
      const filename = `A15_${supervisor}_${monthYear}.pdf`;
      const opt = {
        margin: 0,
        filename: filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      html2pdf().set(opt).from(element).toPdf().get('pdf').then(function(pdf) {
        let numPages = pdf.getNumberOfPages();
        for (let i = numPages; i >= 1; i--) {
          if (i % 2 === 0) {
            pdf.deletePage(i);
          }
        }
        pdf.save(filename);
      });
    }
    function loadA15Data() {
      const monthInput = document.getElementById("a15_month");
      const selectedMonth = monthInput ? monthInput.value : "";
      if (!selectedMonth) return;
      const [year, month] = selectedMonth.split("-");
      const daysInMonth = new Date(year, month, 0).getDate();
      const allData = JSON.parse(localStorage.getItem("borangA2multi") || "[]");
      let filteredData = allData.filter(item => item.header.month === selectedMonth);
      filteredData.sort((a, b) => new Date(a.header.date) - new Date(b.header.date));
      const dailySummaries = {};
      let lastData = null;
      filteredData.forEach(item => {
        const date = item.header.date;
        const day = new Date(date).getDate();
        const hrTotal = item.entries.reduce((sum, entry) => sum + (parseFloat(entry.hr) || 0), 0).toFixed(2);
        const rmTotal = item.entries.reduce((sum, entry) => sum + (parseFloat(entry.total) || 0), 0).toFixed(2);
        dailySummaries[day] = {
          ref: item.header.ref,
          hrToday: hrTotal,
          rmToday: rmTotal
        };
        lastData = item;
      });
      const maxDay = filteredData.length > 0 ? Math.max(...filteredData.map(item => new Date(item.header.date).getDate())) : daysInMonth;
      document.getElementById("a15_estate").textContent = lastData ? lastData.header.estate : "_______________________";
      document.getElementById("a15_ref").textContent = lastData ? transformRefNo(lastData.header.ref) : "_______________________";
      document.getElementById("a15_supervisor").textContent = lastData ? lastData.header.supervisor : "_______________________";
      const tbody = document.getElementById("a15TableBody");
      tbody.innerHTML = "";
      let cumulativeHr = 0, cumulativeRm = 0;
      for (let day = 1; day <= maxDay; day++) {
        const summary = dailySummaries[day] || { ref: "", hrToday: "0.00", rmToday: "0.00" };
        cumulativeHr += parseFloat(summary.hrToday);
        cumulativeRm += parseFloat(summary.rmToday);
        const formattedDate = formatDateToDDMMYYYY(`${year}-${month}-${day.toString().padStart(2, '0')}`);
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${formattedDate}</td>
          <td>${summary.ref || ""}</td>
          <td>${summary.hrToday}</td>
          <td>${cumulativeHr.toFixed(2)}</td>
          <td>${summary.rmToday}</td>
          <td>${cumulativeRm.toFixed(2)}</td>
          <td></td>
          <td></td>
        `;
        tbody.appendChild(tr);
      }
      for (let day = maxDay + 1; day <= daysInMonth; day++) {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
        `;
        tbody.appendChild(tr);
      }
    }
    function addEmptyTabIfNeeded() {
      const workTabs = document.getElementById("workTabs");
      if (!workTabs) return;
      const lastTab = workTabs.lastElementChild;
      if (!lastTab) {
        addWorkTab();
        return;
      }
      // Semak jika semua input utama pada tab terakhir kosong
      const name = lastTab.querySelector(".name")?.value.trim();
      const work = lastTab.querySelector(".work")?.value.trim();
      const hr = lastTab.querySelector(".hr")?.value.trim();
      const qty = lastTab.querySelector(".qty")?.value.trim();
      const price = lastTab.querySelector(".price")?.value.trim();
      if (!name && !work && !hr && !qty && !price) {
        // Sudah ada tab kosong terakhir, tidak perlu tambah
        return;
      }
      addWorkTab();
    }
    window.addEventListener("DOMContentLoaded", () => {
      const data = localStorage.getItem("borangA2multi");
      if (data) {
        const jsonData = JSON.parse(data);
        if (jsonData.length > 0) {
          const lastData = jsonData[jsonData.length - 1];
          if (lastData.header) {
            const refInput = document.getElementById("ref");
            const estateInput = document.getElementById("estate");
            const divisionInput = document.getElementById("division");
            const supervisorInput = document.getElementById("supervisor");
            const monthInput = document.getElementById("month");
            const dateInput = document.getElementById("date");
            if (refInput) refInput.value = lastData.header.ref || "";
            if (estateInput) estateInput.value = lastData.header.estate || "";
            if (divisionInput) divisionInput.value = lastData.header.division || "";
            if (supervisorInput) supervisorInput.value = lastData.header.supervisor || "";
            if (monthInput) monthInput.value = lastData.header.month || "";
            if (dateInput) dateInput.value = lastData.header.date || "";
            const workTabs = document.getElementById("workTabs");
            if (workTabs) {
              workTabs.innerHTML = "";
              workTabCount = 0;
              (lastData.entries || []).forEach(entry => {
                addWorkTab();
                const currentTab = document.getElementById(`workTab${workTabCount - 1}`);
                if (currentTab) {
                  const fields = {
                    ".name": entry.name,
                    ".work": entry.work,
                    ".hr": entry.hr,
                    ".phase": entry.phase,
                    ".block": entry.block,
                    ".petak": entry.petak,
                    ".qty": entry.qty,
                    ".uom": entry.uom,
                    ".price": entry.price,
                    ".total": entry.total,
                    ".remark": entry.remark
                  };
                  Object.entries(fields).forEach(([selector, value]) => {
                    const element = currentTab.querySelector(selector);
                    if (element) element.value = value || "";
                  });
                }
              });
              updateNumbers();
              calculateTotals();
            }
          }
        } else {
          addWorkTab();
        }
      } else {
        addWorkTab();
      }
      refreshDateList();
      const formInputs = document.querySelectorAll('#tab1 input:not([readonly]), #tab1 textarea');
      formInputs.forEach(input => {
        input.addEventListener("input", () => {
          if (input.id === "estate") {
            input.value = toUpperCase(input.value);
          } else if (input.id === "supervisor") {
            input.value = capitalizeWords(input.value);
          } else if (input.id === "ref") {
            input.value = input.value.toUpperCase();
          }
          calculateTotals();
          // autosave(); // <-- Buang autosave di sini
        });
      });
      const dateInput = document.getElementById("date");
      const monthInput = document.getElementById("month");
      if (dateInput && monthInput) {
        dateInput.addEventListener("change", () => {
          if (dateInput.value) {
            // Ambil bulan dan tahun dari tarikh
            const d = new Date(dateInput.value);
            const year = d.getFullYear();
            const month = (d.getMonth() + 1).toString().padStart(2, "0");
            monthInput.value = `${year}-${month}`;
          }
        });
      }
      const undoDateBtn = document.getElementById("undoDateBtn");
      let previousDateValue = "";

      if (dateInput) {
        previousDateValue = dateInput.value;
        dateInput.addEventListener("focus", () => {
          previousDateValue = dateInput.value;
        });
        dateInput.addEventListener("change", () => {
          if (dateInput.value !== previousDateValue) {
            undoDateBtn.style.display = "inline-block";
          } else {
            undoDateBtn.style.display = "none";
          }
          const selectedDate = dateInput.value;
          const allData = JSON.parse(localStorage.getItem("borangA2multi") || "[]");
          const exists = allData.some(item => item.header.date === selectedDate);
          if (exists) {
            pendingAction = null;
            const popupOverlay = document.getElementById("popupOverlay");
            const confirmationPopup = document.getElementById("confirmationPopup");
            const confirmationMessage = document.getElementById("confirmationMessage");
            if (popupOverlay) popupOverlay.style.display = "block";
            if (confirmationPopup) confirmationPopup.style.display = "block";
            if (confirmationMessage) confirmationMessage.textContent = `Anda yakin untuk mengubah tarikh ini ${formatDateToDDMMYYYY(selectedDate)}?`;
            // Override confirmAction untuk tarikh
            const originalConfirmAction = window.confirmAction;
            window.confirmAction = function() {
              if (popupOverlay) popupOverlay.style.display = "none";
              if (confirmationPopup) confirmationPopup.style.display = "none";
              updateAllDays();
              autosave();
              window.confirmAction = originalConfirmAction;
            };
            // Jika Tidak, tutup popup dan reset tarikh
            const originalCancelAction = window.cancelAction;
            window.cancelAction = function() {
              if (dateInput) dateInput.value = "";
              if (popupOverlay) popupOverlay.style.display = "none";
              if (confirmationPopup) confirmationPopup.style.display = "none";
              window.cancelAction = originalCancelAction;
            };
          } else {
            updateAllDays();
            autosave();
          }
        });
      }

      if (undoDateBtn) {
        undoDateBtn.addEventListener("click", () => {
          if (dateInput) {
            dateInput.value = previousDateValue;
            updateAllDays();
            autosave();
            undoDateBtn.style.display = "none";
          }
        });
      }

      const monthInputA2 = document.getElementById("month");
      if (monthInputA2) {
        monthInputA2.addEventListener("change", () => {
          autosave();
        });
      }
      const btnDownloadA15 = document.getElementById("btnDownloadA15");
      if (btnDownloadA15) {
        btnDownloadA15.addEventListener("click", generateA15PDF);
      }
    });

window.addEventListener('load', () => {
  // Pulihkan tab aktif dari localStorage
  const lastActiveTab = localStorage.getItem('activeTabIndex');
  if (lastActiveTab !== null) {
    showTab(parseInt(lastActiveTab, 10));
  } else {
    showTab(0); // Default ke tab pertama jika tiada data
  }
});
