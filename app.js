/**
 * ============================================================================
 * PARKSMART PRO - SMART PARKING SLOT MANAGEMENT SYSTEM
 * Vanilla JavaScript (ES6+) Implementation
 * Clean, modular, and beginner-friendly structure with detailed comments.
 * ============================================================================
 */

// ----------------------------------------------------------------------------
// 1. CONFIGURATION & DEFAULT DATA
// ----------------------------------------------------------------------------

// Storage Keys for LocalStorage
const SLOTS_STORAGE_KEY = 'parksmart_slots_data_v1';
const REVENUE_STORAGE_KEY = 'parksmart_total_revenue_v1';

// Hourly Rates Configuration by Vehicle Type ($ / hour)
const VEHICLE_RATES = {
  Car: 5.00,
  SUV: 7.00,
  Bike: 2.50,
  EV: 6.00
};

// Initial Seed Data for Parking Slots (12 Slots across 3 Zones)
const INITIAL_SLOTS_DATA = [
  // Zone A - Standard Cars & SUVs
  {
    id: 'A-101',
    zone: 'A',
    typeCompatibility: ['Car', 'SUV'],
    isEV: false,
    status: 'occupied',
    vehicleNumber: 'KA-01-AB-1234',
    vehicleType: 'Car',
    driverName: 'Alex Morgan',
    entryTime: new Date(Date.now() - 1000 * 60 * 145).toISOString() // 2 hrs 25 mins ago
  },
  {
    id: 'A-102',
    zone: 'A',
    typeCompatibility: ['Car', 'SUV'],
    isEV: false,
    status: 'available',
    vehicleNumber: null,
    vehicleType: null,
    driverName: null,
    entryTime: null
  },
  {
    id: 'A-103',
    zone: 'A',
    typeCompatibility: ['Car', 'SUV'],
    isEV: false,
    status: 'occupied',
    vehicleNumber: 'MH-12-PQ-5678',
    vehicleType: 'SUV',
    driverName: 'Sarah Jenkins',
    entryTime: new Date(Date.now() - 1000 * 60 * 45).toISOString() // 45 mins ago
  },
  {
    id: 'A-104',
    zone: 'A',
    typeCompatibility: ['Car', 'SUV'],
    isEV: false,
    status: 'available',
    vehicleNumber: null,
    vehicleType: null,
    driverName: null,
    entryTime: null
  },
  {
    id: 'A-105',
    zone: 'A',
    typeCompatibility: ['Car', 'SUV'],
    isEV: false,
    status: 'available',
    vehicleNumber: null,
    vehicleType: null,
    driverName: null,
    entryTime: null
  },

  // Zone B - Motorcycles & Two-Wheelers
  {
    id: 'B-201',
    zone: 'B',
    typeCompatibility: ['Bike'],
    isEV: false,
    status: 'occupied',
    vehicleNumber: 'DL-04-XY-9012',
    vehicleType: 'Bike',
    driverName: 'Robert Bruce',
    entryTime: new Date(Date.now() - 1000 * 60 * 210).toISOString() // 3 hrs 30 mins ago
  },
  {
    id: 'B-202',
    zone: 'B',
    typeCompatibility: ['Bike'],
    isEV: false,
    status: 'available',
    vehicleNumber: null,
    vehicleType: null,
    driverName: null,
    entryTime: null
  },
  {
    id: 'B-203',
    zone: 'B',
    typeCompatibility: ['Bike'],
    isEV: false,
    status: 'available',
    vehicleNumber: null,
    vehicleType: null,
    driverName: null,
    entryTime: null
  },
  {
    id: 'B-204',
    zone: 'B',
    typeCompatibility: ['Bike'],
    isEV: false,
    status: 'available',
    vehicleNumber: null,
    vehicleType: null,
    driverName: null,
    entryTime: null
  },

  // Zone C - Electric Vehicles (EV Charging Slots)
  {
    id: 'C-301',
    zone: 'C',
    typeCompatibility: ['EV', 'Car'],
    isEV: true,
    status: 'occupied',
    vehicleNumber: 'EV-88-TESLA',
    vehicleType: 'EV',
    driverName: 'Elena Rostova',
    entryTime: new Date(Date.now() - 1000 * 60 * 80).toISOString() // 1 hr 20 mins ago
  },
  {
    id: 'C-302',
    zone: 'C',
    typeCompatibility: ['EV', 'Car'],
    isEV: true,
    status: 'available',
    vehicleNumber: null,
    vehicleType: null,
    driverName: null,
    entryTime: null
  },
  {
    id: 'C-303',
    zone: 'C',
    typeCompatibility: ['EV', 'Car'],
    isEV: true,
    status: 'available',
    vehicleNumber: null,
    vehicleType: null,
    driverName: null,
    entryTime: null
  }
];

// ----------------------------------------------------------------------------
// 2. STATE MANAGEMENT & STORAGE HELPERS
// ----------------------------------------------------------------------------

let slots = [];
let totalRevenue = 0;

// Filter state
let currentStatusFilter = 'all';
let currentZoneFilter = 'all';
let currentSearchQuery = '';

// Active modal selection
let activeCheckoutSlot = null;

/**
 * Load system state from localStorage or initialize with seed data
 */
function loadStateFromStorage() {
  const savedSlots = localStorage.getItem(SLOTS_STORAGE_KEY);
  const savedRevenue = localStorage.getItem(REVENUE_STORAGE_KEY);

  if (savedSlots) {
    try {
      slots = JSON.parse(savedSlots);
    } catch (e) {
      console.error('Failed to parse saved slots data, loading defaults.', e);
      slots = JSON.parse(JSON.stringify(INITIAL_SLOTS_DATA));
    }
  } else {
    slots = JSON.parse(JSON.stringify(INITIAL_SLOTS_DATA));
  }

  totalRevenue = savedRevenue ? parseFloat(savedRevenue) || 0 : 42.50; // Initial seed revenue
}

/**
 * Save current slots array to localStorage
 */
function saveSlotsToStorage() {
  localStorage.setItem(SLOTS_STORAGE_KEY, JSON.stringify(slots));
}

/**
 * Save updated total revenue to localStorage
 */
function saveRevenueToStorage() {
  localStorage.setItem(REVENUE_STORAGE_KEY, totalRevenue.toFixed(2));
}

// ----------------------------------------------------------------------------
// 3. DOM ELEMENT REFERENCES
// ----------------------------------------------------------------------------
const elements = {
  // Stats Counters
  totalSlotsCount: document.getElementById('totalSlotsCount'),
  availableSlotsCount: document.getElementById('availableSlotsCount'),
  occupiedSlotsCount: document.getElementById('occupiedSlotsCount'),
  occupancyRate: document.getElementById('occupancyRate'),
  occupancyProgressBar: document.getElementById('occupancyProgressBar'),
  totalRevenue: document.getElementById('totalRevenue'),

  // Header & Controls
  liveClock: document.getElementById('liveClock'),
  resetBtn: document.getElementById('resetBtn'),
  
  // Filter Tabs & Search
  filterBtns: document.querySelectorAll('.filter-btn'),
  countAll: document.getElementById('countAll'),
  countAvailable: document.getElementById('countAvailable'),
  countOccupied: document.getElementById('countOccupied'),
  zoneFilter: document.getElementById('zoneFilter'),
  searchInput: document.getElementById('searchInput'),

  // Slots Container
  slotsContainer: document.getElementById('slotsContainer'),
  emptyState: document.getElementById('emptyState'),

  // Vehicle Entry Form
  entryForm: document.getElementById('vehicleEntryForm'),
  vehicleNumberInput: document.getElementById('vehicleNumber'),
  vehicleTypeSelect: document.getElementById('vehicleType'),
  driverNameInput: document.getElementById('driverName'),
  assignedSlotSelect: document.getElementById('assignedSlot'),
  vehicleNumberError: document.getElementById('vehicleNumberError'),
  assignedSlotError: document.getElementById('assignedSlotError'),

  // Exit Modal Dialog
  exitModal: document.getElementById('exitModal'),
  closeExitModalBtn: document.getElementById('closeExitModalBtn'),
  cancelExitBtn: document.getElementById('cancelExitBtn'),
  confirmExitBtn: document.getElementById('confirmExitBtn'),
  modalSlotNumber: document.getElementById('modalSlotNumber'),
  modalVehicleNumber: document.getElementById('modalVehicleNumber'),
  modalVehicleType: document.getElementById('modalVehicleType'),
  modalDriverName: document.getElementById('modalDriverName'),
  modalEntryTime: document.getElementById('modalEntryTime'),
  modalDuration: document.getElementById('modalDuration'),
  modalHourlyRate: document.getElementById('modalHourlyRate'),
  modalTotalFee: document.getElementById('modalTotalFee'),

  // Digital Receipt Modal
  receiptModal: document.getElementById('receiptModal'),
  closeReceiptModalBtn: document.getElementById('closeReceiptModalBtn'),
  doneReceiptBtn: document.getElementById('doneReceiptBtn'),
  printReceiptBtn: document.getElementById('printReceiptBtn'),
  receiptTimestamp: document.getElementById('receiptTimestamp'),
  rcptSlot: document.getElementById('rcptSlot'),
  rcptVehicle: document.getElementById('rcptVehicle'),
  rcptType: document.getElementById('rcptType'),
  rcptDuration: document.getElementById('rcptDuration'),
  rcptAmount: document.getElementById('rcptAmount'),

  // Toast Container
  toastContainer: document.getElementById('toastContainer')
};

// ----------------------------------------------------------------------------
// 4. CORE RENDER FUNCTIONS
// ----------------------------------------------------------------------------

/**
 * Main render function - updates dashboard statistics and slot cards list
 */
function renderApp() {
  renderDashboard();
  renderSlots();
  populateAvailableSlotsDropdown();
}

/**
 * Calculates and updates all top summary cards in the dashboard
 */
function renderDashboard() {
  const total = slots.length;
  const occupied = slots.filter(s => s.status === 'occupied').length;
  const available = total - occupied;
  const ratePercentage = total > 0 ? Math.round((occupied / total) * 100) : 0;

  // Update text values
  elements.totalSlotsCount.textContent = total;
  elements.availableSlotsCount.textContent = available;
  elements.occupiedSlotsCount.textContent = occupied;
  elements.occupancyRate.textContent = `${ratePercentage}%`;
  elements.totalRevenue.textContent = `$${totalRevenue.toFixed(2)}`;

  // Update Progress Bar
  elements.occupancyProgressBar.style.width = `${ratePercentage}%`;

  // Update filter badge counters
  elements.countAll.textContent = total;
  elements.countAvailable.textContent = available;
  elements.countOccupied.textContent = occupied;
}

/**
 * Renders individual parking slot cards based on active filter criteria
 */
function renderSlots() {
  // Filter slots array based on status, zone, and search query
  const filteredSlots = slots.filter(slot => {
    // 1. Status Filter
    if (currentStatusFilter === 'available' && slot.status !== 'available') return false;
    if (currentStatusFilter === 'occupied' && slot.status !== 'occupied') return false;

    // 2. Zone Filter
    if (currentZoneFilter !== 'all' && slot.zone !== currentZoneFilter) return false;

    // 3. Search Query (Matches Slot ID or Vehicle Plate)
    if (currentSearchQuery.trim() !== '') {
      const q = currentSearchQuery.toLowerCase();
      const matchSlotId = slot.id.toLowerCase().includes(q);
      const matchVehicle = slot.vehicleNumber ? slot.vehicleNumber.toLowerCase().includes(q) : false;
      const matchDriver = slot.driverName ? slot.driverName.toLowerCase().includes(q) : false;
      if (!matchSlotId && !matchVehicle && !matchDriver) return false;
    }

    return true;
  });

  // Clear existing cards
  elements.slotsContainer.innerHTML = '';

  // Show Empty State if no slots match filters
  if (filteredSlots.length === 0) {
    elements.emptyState.classList.remove('hidden');
    return;
  } else {
    elements.emptyState.classList.add('hidden');
  }

  // Create HTML cards for filtered slots
  filteredSlots.forEach(slot => {
    const cardEl = createSlotCardElement(slot);
    elements.slotsContainer.appendChild(cardEl);
  });
}

/**
 * Creates DOM Element for an individual parking slot card
 * @param {Object} slot 
 * @returns HTMLElement
 */
function createSlotCardElement(slot) {
  const card = document.createElement('div');
  card.className = `slot-card ${slot.status}`;
  card.setAttribute('data-slot-id', slot.id);

  // Status text & icon
  const isOccupied = slot.status === 'occupied';
  const statusBadge = isOccupied 
    ? `<span class="status-badge occupied"><i class="fa-solid fa-car-side"></i> Occupied</span>`
    : `<span class="status-badge available"><i class="fa-solid fa-circle-check"></i> Available</span>`;

  // EV Tag
  const evTag = slot.isEV ? `<span class="ev-chip"><i class="fa-solid fa-bolt"></i> EV Charger</span>` : '';

  // Duration computation if occupied
  let durationText = '';
  let formatEntryTime = '';
  if (isOccupied && slot.entryTime) {
    const duration = calculateDuration(slot.entryTime);
    durationText = `${duration.hours}h ${duration.minutes}m`;
    formatEntryTime = new Date(slot.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  // Card Body HTML depending on Occupied vs Available
  let cardBodyHTML = '';
  if (isOccupied) {
    cardBodyHTML = `
      <div class="occupied-vehicle-info">
        <div class="plate-container">
          <span class="vehicle-plate-badge">${escapeHTML(slot.vehicleNumber)}</span>
          <span class="vehicle-type-tag"><i class="fa-solid fa-car"></i> ${escapeHTML(slot.vehicleType)}</span>
        </div>
        <div class="vehicle-meta-row">
          <span>Driver: <strong>${escapeHTML(slot.driverName || 'Guest')}</strong></span>
          <span>Entry: <strong>${formatEntryTime}</strong></span>
        </div>
        <div class="vehicle-meta-row">
          <span>Parked Time: <strong class="highlight-blue">${durationText}</strong></span>
          <span>Rate: <strong>$${VEHICLE_RATES[slot.vehicleType] || 5.00}/hr</strong></span>
        </div>
      </div>
    `;
  } else {
    cardBodyHTML = `
      <div class="empty-slot-visual">
        <i class="fa-solid fa-square-parking"></i>
        <span>Ready for Parking</span>
      </div>
    `;
  }

  // Card Footer Action Button
  let cardFooterHTML = '';
  if (isOccupied) {
    cardFooterHTML = `
      <button class="btn-checkout-quick" onclick="openExitModal('${slot.id}')">
        <i class="fa-solid fa-right-from-bracket"></i> Checkout & Release
      </button>
    `;
  } else {
    cardFooterHTML = `
      <button class="btn-park-quick" onclick="quickSelectSlotForEntry('${slot.id}')">
        <i class="fa-solid fa-car"></i> Park Vehicle Here
      </button>
    `;
  }

  card.innerHTML = `
    <div class="slot-card-header">
      <div class="slot-number-title">
        <h3 class="slot-number">${slot.id}</h3>
        ${evTag}
      </div>
      ${statusBadge}
    </div>
    <div class="slot-card-body">
      ${cardBodyHTML}
    </div>
    <div class="slot-card-footer">
      ${cardFooterHTML}
    </div>
  `;

  return card;
}

/**
 * Populates available slots inside the Vehicle Entry Form dropdown select box
 */
function populateAvailableSlotsDropdown() {
  const selectEl = elements.assignedSlotSelect;
  selectEl.innerHTML = '';

  const selectedVehicleType = elements.vehicleTypeSelect.value;
  const availableSlots = slots.filter(s => s.status === 'available');

  if (availableSlots.length === 0) {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = '❌ No Slots Available (Full)';
    selectEl.appendChild(opt);
    selectEl.disabled = true;
    return;
  }

  selectEl.disabled = false;
  const defaultOpt = document.createElement('option');
  defaultOpt.value = '';
  defaultOpt.textContent = '-- Select an Available Slot --';
  selectEl.appendChild(defaultOpt);

  availableSlots.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    const evText = s.isEV ? ' [EV Charger]' : '';
    opt.textContent = `Slot ${s.id} (Zone ${s.zone})${evText}`;
    selectEl.appendChild(opt);
  });
}

// ----------------------------------------------------------------------------
// 5. VEHICLE ENTRY WORKFLOW
// ----------------------------------------------------------------------------

/**
 * Handles incoming vehicle registration form submission
 * @param {Event} e 
 */
function handleVehicleEntry(e) {
  e.preventDefault();

  // Reset errors
  elements.vehicleNumberInput.parentElement.classList.remove('has-error');
  elements.assignedSlotSelect.parentElement.classList.remove('has-error');

  const plateNumber = elements.vehicleNumberInput.value.trim().toUpperCase();
  const vehicleType = elements.vehicleTypeSelect.value;
  const driverName = elements.driverNameInput.value.trim();
  const chosenSlotId = elements.assignedSlotSelect.value;

  // Validation Check
  let isValid = true;
  if (!plateNumber) {
    elements.vehicleNumberInput.parentElement.classList.add('has-error');
    isValid = false;
  }

  if (!chosenSlotId) {
    elements.assignedSlotSelect.parentElement.classList.add('has-error');
    isValid = false;
  }

  if (!isValid) return;

  // Check if plate number is already parked
  const alreadyParked = slots.find(s => s.status === 'occupied' && s.vehicleNumber === plateNumber);
  if (alreadyParked) {
    showToast(`Vehicle ${plateNumber} is already parked in Slot ${alreadyParked.id}!`, 'danger');
    return;
  }

  // Find targeted slot
  const slotIndex = slots.findIndex(s => s.id === chosenSlotId);
  if (slotIndex === -1 || slots[slotIndex].status === 'occupied') {
    showToast('Selected slot is no longer available.', 'danger');
    return;
  }

  // Update slot object with vehicle entry data
  slots[slotIndex].status = 'occupied';
  slots[slotIndex].vehicleNumber = plateNumber;
  slots[slotIndex].vehicleType = vehicleType;
  slots[slotIndex].driverName = driverName || 'Guest Driver';
  slots[slotIndex].entryTime = new Date().toISOString();

  // Persist to storage & update UI
  saveSlotsToStorage();
  renderApp();

  // Reset form inputs
  elements.entryForm.reset();
  elements.assignedSlotSelect.value = '';

  // Show Toast
  showToast(`Vehicle ${plateNumber} parked successfully in Slot ${chosenSlotId}!`, 'success');
}

/**
 * Quick helper triggered when user clicks "Park Vehicle Here" directly on a slot card
 * @param {string} slotId 
 */
function quickSelectSlotForEntry(slotId) {
  populateAvailableSlotsDropdown();
  elements.assignedSlotSelect.value = slotId;
  elements.vehicleNumberInput.focus();

  // Smooth scroll to entry form on mobile/tablet
  elements.entryForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Make globally accessible for onclick in HTML template strings
window.quickSelectSlotForEntry = quickSelectSlotForEntry;

// ----------------------------------------------------------------------------
// 6. VEHICLE EXIT & CHECKOUT MODAL WORKFLOW
// ----------------------------------------------------------------------------

/**
 * Opens checkout modal dialog with stay duration and fee breakdown
 * @param {string} slotId 
 */
function openExitModal(slotId) {
  const slot = slots.find(s => s.id === slotId);
  if (!slot || slot.status !== 'occupied') return;

  activeCheckoutSlot = slot;

  // Calculate Duration & Fee
  const duration = calculateDuration(slot.entryTime);
  const hourlyRate = VEHICLE_RATES[slot.vehicleType] || 5.00;
  
  // Billing calculation: minimum 1 hour, rounded up to next hour
  const billableHours = Math.max(1, Math.ceil(duration.totalMinutes / 60));
  const totalFee = billableHours * hourlyRate;

  // Populate Modal Fields
  elements.modalSlotNumber.textContent = slot.id;
  elements.modalVehicleNumber.textContent = slot.vehicleNumber;
  elements.modalVehicleType.textContent = slot.vehicleType;
  elements.modalDriverName.textContent = slot.driverName || 'Guest Driver';
  elements.modalEntryTime.textContent = new Date(slot.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  elements.modalDuration.textContent = `${duration.hours}h ${duration.minutes}m (${billableHours} hr billable)`;
  elements.modalHourlyRate.textContent = `$${hourlyRate.toFixed(2)} / hr`;
  elements.modalTotalFee.textContent = `$${totalFee.toFixed(2)}`;

  // Store calculated fee on modal element
  elements.exitModal.dataset.calculatedFee = totalFee;
  elements.exitModal.dataset.billableDuration = `${duration.hours}h ${duration.minutes}m`;

  // Display modal
  elements.exitModal.classList.remove('hidden');
}

window.openExitModal = openExitModal;

/**
 * Closes checkout modal dialog
 */
function closeExitModal() {
  elements.exitModal.classList.add('hidden');
  activeCheckoutSlot = null;
}

/**
 * Confirms checkout, clears slot, adds revenue, and displays receipt
 */
function confirmCheckout() {
  if (!activeCheckoutSlot) return;

  const slotIndex = slots.findIndex(s => s.id === activeCheckoutSlot.id);
  if (slotIndex === -1) return;

  const calculatedFee = parseFloat(elements.exitModal.dataset.calculatedFee) || 0;
  const durationText = elements.exitModal.dataset.billableDuration || '1 hr';

  // Save info for receipt before resetting slot
  const receiptData = {
    slotId: activeCheckoutSlot.id,
    vehicleNumber: activeCheckoutSlot.vehicleNumber,
    vehicleType: activeCheckoutSlot.vehicleType,
    duration: durationText,
    amount: calculatedFee,
    timestamp: new Date().toLocaleString()
  };

  // Reset Slot to Available State
  slots[slotIndex].status = 'available';
  slots[slotIndex].vehicleNumber = null;
  slots[slotIndex].vehicleType = null;
  slots[slotIndex].driverName = null;
  slots[slotIndex].entryTime = null;

  // Add revenue
  totalRevenue += calculatedFee;

  // Persist State
  saveSlotsToStorage();
  saveRevenueToStorage();

  // Close Exit Modal & Show Digital Receipt
  closeExitModal();
  showReceiptModal(receiptData);

  // Re-render dashboard and slots
  renderApp();

  showToast(`Slot ${receiptData.slotId} is now available. Payment received: $${calculatedFee.toFixed(2)}`, 'success');
}

/**
 * Shows digital receipt modal after successful release
 * @param {Object} data 
 */
function showReceiptModal(data) {
  elements.receiptTimestamp.textContent = `Date: ${data.timestamp}`;
  elements.rcptSlot.textContent = data.slotId;
  elements.rcptVehicle.textContent = data.vehicleNumber;
  elements.rcptType.textContent = data.vehicleType;
  elements.rcptDuration.textContent = data.duration;
  elements.rcptAmount.textContent = `$${data.amount.toFixed(2)}`;

  elements.receiptModal.classList.remove('hidden');
}

function closeReceiptModal() {
  elements.receiptModal.classList.add('hidden');
}

// ----------------------------------------------------------------------------
// 7. UTILITY FUNCTIONS
// ----------------------------------------------------------------------------

/**
 * Calculates duration between entry ISO string and current time
 * @param {string} entryIsoTime 
 * @returns {Object} { hours, minutes, totalMinutes }
 */
function calculateDuration(entryIsoTime) {
  if (!entryIsoTime) return { hours: 0, minutes: 0, totalMinutes: 0 };

  const entryDate = new Date(entryIsoTime);
  const now = new Date();
  const diffMs = Math.max(0, now - entryDate);

  const totalMinutes = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return { hours, minutes, totalMinutes };
}

/**
 * Prevents XSS when injecting strings into HTML templates
 * @param {string} str 
 * @returns string
 */
function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

/**
 * Displays floating toast notification
 * @param {string} message 
 * @param {string} type 'success' | 'danger' | 'info'
 */
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const iconMap = {
    success: 'fa-solid fa-circle-check',
    danger: 'fa-solid fa-circle-exclamation',
    info: 'fa-solid fa-circle-info'
  };

  toast.innerHTML = `
    <i class="${iconMap[type] || iconMap.info}"></i>
    <span>${escapeHTML(message)}</span>
  `;

  elements.toastContainer.appendChild(toast);

  // Auto remove after 3.5s
  setTimeout(() => {
    toast.style.animation = 'toast-out 0.3s ease-in forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

/**
 * Updates header clock ticker every second
 */
function updateClock() {
  const now = new Date();
  elements.liveClock.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

/**
 * Resets all parking slots to initial default state for demonstration
 */
function resetSystemData() {
  if (confirm('Are you sure you want to reset all parking slots to default demo data?')) {
    localStorage.removeItem(SLOTS_STORAGE_KEY);
    localStorage.removeItem(REVENUE_STORAGE_KEY);
    loadStateFromStorage();
    renderApp();
    showToast('System reset to default parking demo data!', 'info');
  }
}

// ----------------------------------------------------------------------------
// 8. EVENT LISTENERS ATTACHMENT
// ----------------------------------------------------------------------------

function setupEventListeners() {
  // Vehicle Entry Form Submit
  elements.entryForm.addEventListener('submit', handleVehicleEntry);

  // Update available slot dropdown when vehicle type changes
  elements.vehicleTypeSelect.addEventListener('change', populateAvailableSlotsDropdown);

  // Status Filter Tabs
  elements.filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentStatusFilter = btn.dataset.filter;
      renderSlots();
    });
  });

  // Zone Filter Dropdown
  elements.zoneFilter.addEventListener('change', (e) => {
    currentZoneFilter = e.target.value;
    renderSlots();
  });

  // Search Input
  elements.searchInput.addEventListener('input', (e) => {
    currentSearchQuery = e.target.value;
    renderSlots();
  });

  // Reset Button
  elements.resetBtn.addEventListener('click', resetSystemData);

  // Exit Modal Buttons
  elements.closeExitModalBtn.addEventListener('click', closeExitModal);
  elements.cancelExitBtn.addEventListener('click', closeExitModal);
  elements.confirmExitBtn.addEventListener('click', confirmCheckout);

  // Exit modal overlay backdrop click to close
  elements.exitModal.addEventListener('click', (e) => {
    if (e.target === elements.exitModal) closeExitModal();
  });

  // Receipt Modal Buttons
  elements.closeReceiptModalBtn.addEventListener('click', closeReceiptModal);
  elements.doneReceiptBtn.addEventListener('click', closeReceiptModal);
  elements.printReceiptBtn.addEventListener('click', () => {
    window.print();
  });

  elements.receiptModal.addEventListener('click', (e) => {
    if (e.target === elements.receiptModal) closeReceiptModal();
  });
}

// ----------------------------------------------------------------------------
// 9. INITIALIZATION
// ----------------------------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
  loadStateFromStorage();
  setupEventListeners();
  renderApp();

  // Start Live Clock Ticker
  updateClock();
  setInterval(updateClock, 1000);

  // Periodically refresh duration display every minute
  setInterval(renderSlots, 60000);
});
const video = document.getElementById("camera");
const startButton = document.getElementById("startCamera");
const stopButton = document.getElementById("stopCamera");
const status = document.getElementById("cameraStatus");

let cameraStream = null;

startButton.addEventListener("click", async () => {

    try {
        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: true
        });

        video.srcObject = cameraStream;

        status.textContent = "Camera is running";

    } catch (error) {
        status.textContent = "Unable to access camera";
        console.error(error);
    }

});

stopButton.addEventListener("click", () => {

    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());

        video.srcObject = null;
        cameraStream = null;

        status.textContent = "Camera is stopped";
    }

});