const STORAGE_KEY = "food_delivery_prediction_history";
let editIndex = null;

function getHistory() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function saveHistory(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function showPage(pageId, btn) {
  document.querySelectorAll(".page").forEach(page => page.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(button => button.classList.remove("active"));
  document.getElementById(pageId).classList.add("active");
  if (btn) btn.classList.add("active");

  if (pageId === "history") {
    renderHistory();
  }
}

function predictDelivery() {
  const customerId = document.getElementById("customerId").value.trim();
  const city = document.getElementById("city").value;
  const restaurant = document.getElementById("restaurant").value;
  const category = document.getElementById("category").value;
  const paymentMethod = document.getElementById("paymentMethod").value;
  const rating = parseFloat(document.getElementById("rating").value);
  const age = parseFloat(document.getElementById("age").value);
  const amount = parseFloat(document.getElementById("amount").value);
  const distance = parseFloat(document.getElementById("distance").value);
  const prep = parseFloat(document.getElementById("prep").value);
  const driver = parseFloat(document.getElementById("driver").value);
  const peak = document.getElementById("peak").value;

  if (!customerId) {
    alert("Please enter a Customer ID.");
    return;
  }

  const score =
    distance * 0.22 +
    prep * 0.08 -
    driver * 0.25 +
    (peak === "Yes" ? 1.4 : 0) +
    (rating < 3.5 ? 0.4 : -0.1);

  const prediction = score > 4.2 ? "Delayed" : "On-Time";
  const risk = score > 5 ? "High" : score > 3.8 ? "Medium" : "Low";
  const date = new Date().toLocaleString();

  const record = {
    date,
    customerId,
    city,
    restaurant,
    category,
    paymentMethod,
    rating,
    age,
    amount,
    distance,
    prep,
    driver,
    peak,
    prediction,
    risk
  };

  const history = getHistory();

  if (editIndex !== null) {
    history[editIndex] = record;
    editIndex = null;
    document.getElementById("predictBtn").textContent = "Generate Prediction";
  } else {
    history.unshift(record);
  }

  saveHistory(history);

  const resultBox = document.getElementById("resultBox");
  resultBox.style.display = "block";
  resultBox.innerHTML = `
    <h2 style="margin-bottom:12px;color:#67e8f9;">Prediction Result</h2>
    <p style="margin-bottom:8px;"><strong>Customer ID:</strong> ${customerId}</p>
    <p style="margin-bottom:8px;"><strong>City:</strong> ${city}</p>
    <p style="margin-bottom:8px;"><strong>Restaurant:</strong> ${restaurant}</p>
    <p style="margin-bottom:8px;"><strong>Category:</strong> ${category}</p>
    <p style="margin-bottom:8px;"><strong>Payment Method:</strong> ${paymentMethod}</p>
    <p style="margin-bottom:8px;"><strong>Predicted Status:</strong> <span class="status ${prediction === "Delayed" ? "delayed" : "on-time"}">${prediction}</span></p>
    <p><strong>Risk Level:</strong> ${risk}</p>
  `;

  renderHistory();
}

function renderHistory() {
  const history = getHistory();
  const table = document.getElementById("historyTable");
  const historyCount = document.getElementById("historyCount");
  const delayedCount = document.getElementById("delayedCount");
  const ontimeCount = document.getElementById("ontimeCount");
  const searchInput = document.getElementById("searchInput");
  const filterStatus = document.getElementById("filterStatus");

  if (historyCount) historyCount.textContent = history.length;
  if (delayedCount) delayedCount.textContent = history.filter(x => x.prediction === "Delayed").length;
  if (ontimeCount) ontimeCount.textContent = history.filter(x => x.prediction === "On-Time").length;
  if (!table) return;

  let filteredHistory = [...history];

  const searchValue = searchInput ? searchInput.value.toLowerCase().trim() : "";
  const filterValue = filterStatus ? filterStatus.value : "All";

  if (searchValue) {
    filteredHistory = filteredHistory.filter(item =>
      item.customerId.toLowerCase().includes(searchValue) ||
      item.city.toLowerCase().includes(searchValue) ||
      item.restaurant.toLowerCase().includes(searchValue)
    );
  }

  if (filterValue !== "All") {
    filteredHistory = filteredHistory.filter(item => item.prediction === filterValue);
  }

  if (filteredHistory.length === 0) {
    table.innerHTML = '<tr><td colspan="7" class="empty-cell">No matching records found.</td></tr>';
    return;
  }

  table.innerHTML = filteredHistory.map(item => {
    const originalIndex = history.findIndex(h =>
      h.date === item.date &&
      h.customerId === item.customerId &&
      h.restaurant === item.restaurant
    );

    return `
      <tr>
        <td>${item.date}</td>
        <td>${item.customerId}</td>
        <td>${item.city}</td>
        <td>${item.restaurant}</td>
        <td><span class="status ${item.prediction === "Delayed" ? "delayed" : "on-time"}">${item.prediction}</span></td>
        <td>${item.risk}</td>
        <td>
          <div class="action-buttons">
            <button class="action-btn edit-btn" onclick="editRecord(${originalIndex})">Edit</button>
            <button class="action-btn delete-btn" onclick="deleteRecord(${originalIndex})">Delete</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function editRecord(index) {
  const history = getHistory();
  const record = history[index];
  if (!record) return;

  document.getElementById("customerId").value = record.customerId;
  document.getElementById("city").value = record.city;
  document.getElementById("restaurant").value = record.restaurant;
  document.getElementById("category").value = record.category;
  document.getElementById("paymentMethod").value = record.paymentMethod;
  document.getElementById("rating").value = record.rating;
  document.getElementById("age").value = record.age;
  document.getElementById("amount").value = record.amount;
  document.getElementById("distance").value = record.distance;
  document.getElementById("prep").value = record.prep;
  document.getElementById("driver").value = record.driver;
  document.getElementById("peak").value = record.peak;

  editIndex = index;
  document.getElementById("predictBtn").textContent = "Update Prediction";

  document.querySelectorAll(".page").forEach(page => page.classList.remove("active"));
  document.getElementById("predict").classList.add("active");

  document.querySelectorAll(".nav-btn").forEach(button => button.classList.remove("active"));
  document.querySelectorAll(".nav-btn")[1].classList.add("active");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteRecord(index) {
  const history = getHistory();
  if (!history[index]) return;

  const confirmDelete = confirm("Are you sure you want to delete this record?");
  if (!confirmDelete) return;

  history.splice(index, 1);
  saveHistory(history);
  renderHistory();
}

function resetDatabase() {
  const confirmed = confirm("This will remove all saved prediction records. Continue?");
  if (!confirmed) return;

  localStorage.removeItem(STORAGE_KEY);
  renderHistory();

  const resultBox = document.getElementById("resultBox");
  if (resultBox) {
    resultBox.style.display = "none";
    resultBox.innerHTML = "";
  }

  editIndex = null;
  const predictBtn = document.getElementById("predictBtn");
  if (predictBtn) predictBtn.textContent = "Generate Prediction";

  alert("Local database reset successfully.");
}

document.addEventListener("DOMContentLoaded", renderHistory);