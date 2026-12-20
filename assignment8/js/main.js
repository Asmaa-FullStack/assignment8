var totalContactsElm = document.getElementById("totalContacts");
var favoritesCountElm = document.getElementById("favoritesCount");
var emergencyCountElm = document.getElementById("emergencyCount");
var contactsCountElm = document.getElementById("contactsCount");

var searchInputElm = document.getElementById("searchInput");
var rowDataElm = document.getElementById("rowData");
var favoritesListElm = document.getElementById("favoritesList");
var emergencyListElm = document.getElementById("emergencyList");

var contactModalElm = document.getElementById("addContactModal");
var contactModalLabelElm = document.getElementById("addContactModalLabel");
var contactFormElm = document.getElementById("contactForm");
var addContactBtnElm = document.getElementById("addContactBtn");
var saveContactBtnElm = document.getElementById("saveContactBtn");
var updateContactBtnElm = document.getElementById("updateContactBtn");

var photoInputElm = document.getElementById("photoInput");
var fullNameInput = document.getElementById("fullName");
var phoneNumberInput = document.getElementById("phoneNumber");
var emailAddressInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var isFavoriteInput = document.getElementById("isFavorite");
var isEmergencyInput = document.getElementById("isEmergency");

var photoPreviewElm = document.querySelector(".contact-photo-preview");
var contactModal = new bootstrap.Modal(contactModalElm);

var STORAGE_KEY = "contactHubList";
var TRASH_STORAGE_KEY = "contactHubTrash";
var contactsList = [];
var trashList = [];
var currentUpdateId = null;
var currentPhotoData = "";

try {
  if (localStorage.getItem(STORAGE_KEY) !== null) {
    contactsList = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  }
} catch (e) {
  contactsList = [];
}

try {
  if (localStorage.getItem(TRASH_STORAGE_KEY) !== null) {
    trashList = JSON.parse(localStorage.getItem(TRASH_STORAGE_KEY)) || [];
  }
} catch (e) {
  trashList = [];
}
contactsList = contactsList.map(function (c) {
  var phones = Array.isArray(c.phones)
    ? c.phones.filter(Boolean)
    : c.phone
      ? [c.phone]
      : [];
  return Object.assign({}, c, { phones: phones });
});

trashList = trashList.map(function (c) {
  var phones = Array.isArray(c.phones)
    ? c.phones.filter(Boolean)
    : c.phone
      ? [c.phone]
      : [];
  return Object.assign({}, c, { phones: phones });
});

var extraPhonesContainer = document.createElement("div");
extraPhonesContainer.id = "extraPhonesContainer";
extraPhonesContainer.className = "mt-2 d-flex flex-column gap-2";

var addPhoneBtn = document.createElement("button");
addPhoneBtn.type = "button";
addPhoneBtn.id = "addPhoneBtn";
addPhoneBtn.className = "btn btn-sm btn-outline-primary mt-2";
addPhoneBtn.innerHTML = '<i class="fas fa-plus me-1"></i> Add another phone';

var phoneFieldWrapper =
  phoneNumberInput.closest(".mb-3") || phoneNumberInput.parentElement;
if (phoneFieldWrapper) {
  phoneFieldWrapper.appendChild(addPhoneBtn);
  phoneFieldWrapper.appendChild(extraPhonesContainer);
}

var trashBadgeElm = null;
var trashSectionElm = null;
var trashListElm = null;

function setupTrashUI() {
  var anchorParent =
    (addContactBtnElm && addContactBtnElm.parentElement) || document.body;

  var openTrashBtn = document.createElement("button");
  openTrashBtn.type = "button";
  openTrashBtn.id = "openTrashBtn";
  openTrashBtn.className = "btn btn-outline-secondary ms-2";
  openTrashBtn.innerHTML =
    '<i class="fas fa-trash-restore me-1"></i> Trash <span id="trashCountBadge" class="badge bg-secondary ms-1">0</span>';
  anchorParent.appendChild(openTrashBtn);
  trashBadgeElm = document.getElementById("trashCountBadge");

  trashSectionElm = document.createElement("section");
  trashSectionElm.id = "trashSection";
  trashSectionElm.className = "card shadow-sm border-0 mt-4 d-none";
  trashSectionElm.innerHTML =
    '<div class="card-body">' +
    '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">' +
    '<div><h4 class="mb-0"><i class="fas fa-trash-alt text-danger me-2"></i>Trash Bin</h4>' +
    '<small class="text-muted">Deleted contacts stay here until restored or permanently removed.</small></div>' +
    '<div class="d-flex gap-2">' +
    '<button type="button" id="emptyTrashBtn" class="btn btn-sm btn-outline-danger"><i class="fas fa-broom me-1"></i> Empty Trash</button>' +
    '<button type="button" id="closeTrashBtn" class="btn btn-sm btn-outline-secondary">Close</button>' +
    "</div>" +
    "</div>" +
    '<div id="trashList" class="row g-3"></div>' +
    "</div>";

  var containerAnchor =
    (rowDataElm && rowDataElm.closest(".container, .container-fluid")) ||
    document.body;
  containerAnchor.appendChild(trashSectionElm);
  trashListElm = document.getElementById("trashList");

  openTrashBtn.addEventListener("click", function () {
    trashSectionElm.classList.toggle("d-none");
    displayTrashList();
  });

  document
    .getElementById("closeTrashBtn")
    .addEventListener("click", function () {
      trashSectionElm.classList.add("d-none");
    });

  document
    .getElementById("emptyTrashBtn")
    .addEventListener("click", emptyTrash);
}

setupTrashUI();

var alertBoxes = {};

function createAlertBox(inputElm, key) {
  var box = document.createElement("div");
  box.id = key + "WarningBox";
  box.className = "alert alert-danger py-1 px-2 mt-1 mb-0 small d-none";
  box.setAttribute("role", "alert");
  inputElm.insertAdjacentElement("afterend", box);
  alertBoxes[key] = box;
}

createAlertBox(fullNameInput, "name");
createAlertBox(phoneNumberInput, "phone");
createAlertBox(emailAddressInput, "email");
createAlertBox(addressInput, "address");
renderAll();

saveContactBtnElm.addEventListener("click", addContact);
updateContactBtnElm.addEventListener("click", updateContact);

addPhoneBtn.addEventListener("click", function () {
  addExtraPhoneRow("");
});

searchInputElm.addEventListener("input", function () {
  searchContacts(this.value);
});

addContactBtnElm.addEventListener("click", function () {
  resetModalToAddMode();
});

contactModalElm.addEventListener("hidden.bs.modal", function () {
  resetModalToAddMode();
});

fullNameInput.addEventListener("input", function () {
  validateFullName(true);
});
fullNameInput.addEventListener("blur", function () {
  validateFullName(true);
});

phoneNumberInput.addEventListener("input", function () {
  validatePrimaryPhone(true);
});
phoneNumberInput.addEventListener("blur", function () {
  validatePrimaryPhone(true);
});

emailAddressInput.addEventListener("input", function () {
  validateEmail(true);
});
emailAddressInput.addEventListener("blur", function () {
  validateEmail(true);
});

addressInput.addEventListener("input", function () {
  validateAddress(true);
});
addressInput.addEventListener("blur", function () {
  validateAddress(true);
});

photoInputElm.addEventListener("change", function () {
  var file = this.files && this.files[0];
  if (!file) {
    currentPhotoData = "";
    resetPhotoPreview();
    return;
  }

  var reader = new FileReader();
  reader.onload = function (e) {
    currentPhotoData = e.target.result;
    photoPreviewElm.innerHTML =
      '<img src="' +
      currentPhotoData +
      '" alt="Preview" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />';
  };
  reader.readAsDataURL(file);
});

function saveToLocalStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contactsList));
  } catch (e) {}
}

function saveTrashToLocalStorage() {
  try {
    localStorage.setItem(TRASH_STORAGE_KEY, JSON.stringify(trashList));
  } catch (e) {}
}

function getContactPhones(contact) {
  if (Array.isArray(contact.phones) && contact.phones.length > 0) {
    return contact.phones.filter(Boolean);
  }
  return contact.phone ? [contact.phone] : [];
}

function normalizePhoneDigits(value) {
  return (value || "").replace(/[\s-]/g, "");
}

function isValidEgyptianPhone(value) {
  var normalized = normalizePhoneDigits(value);
  return /^01[0125]\d{8}$/.test(normalized);
}

function addExtraPhoneRow(value) {
  var row = document.createElement("div");
  row.className = "extra-phone-row";

  var group = document.createElement("div");
  group.className = "input-group";

  var input = document.createElement("input");
  input.type = "tel";
  input.className = "form-control extra-phone-input";
  input.placeholder = "01xxxxxxxxx (11 digits)";
  input.value = value || "";

  var removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "btn btn-outline-danger remove-phone-btn";
  removeBtn.title = "Remove phone";
  removeBtn.innerHTML = '<i class="fas fa-times"></i>';

  var warning = document.createElement("div");
  warning.className =
    "alert alert-danger py-1 px-2 mt-1 mb-0 small d-none extra-phone-warning";
  warning.setAttribute("role", "alert");

  function checkRow(isLive) {
    var trimmed = input.value.trim();
    input.classList.remove("is-invalid", "is-valid");
    warning.classList.add("d-none");
    warning.textContent = "";

    if (trimmed === "") {
      if (!isLive) {
        input.classList.add("is-invalid");
        warning.textContent =
          "Remove empty extra phone or enter an 11-digit number.";
        warning.classList.remove("d-none");
        return false;
      }
      return true;
    }

    if (!isValidEgyptianPhone(trimmed)) {
      input.classList.add("is-invalid");
      warning.textContent =
        "Phone must be 11 digits starting with 010, 011, 012, or 015.";
      warning.classList.remove("d-none");
      return false;
    }

    input.classList.add("is-valid");
    return true;
  }

  input.addEventListener("input", function () {
    checkRow(true);
  });
  input.addEventListener("blur", function () {
    checkRow(false);
  });

  removeBtn.addEventListener("click", function () {
    row.remove();
  });

  group.appendChild(input);
  group.appendChild(removeBtn);
  row.appendChild(group);
  row.appendChild(warning);
  extraPhonesContainer.appendChild(row);
}

function collectPhonesFromForm() {
  var phones = [];
  var primary = normalizePhoneDigits(phoneNumberInput.value.trim());
  if (primary) phones.push(primary);

  var extraInputs = extraPhonesContainer.querySelectorAll(".extra-phone-input");
  for (var i = 0; i < extraInputs.length; i++) {
    var val = normalizePhoneDigits(extraInputs[i].value.trim());
    if (val && phones.indexOf(val) === -1) {
      phones.push(val);
    }
  }
  return phones;
}

function getInitials(name) {
  if (!name) return "??";
  var parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function getAvatarBgClass(group) {
  switch ((group || "").toLowerCase()) {
    case "family":
      return "bg-primary";
    case "friends":
      return "bg-success";
    case "work":
      return "bg-info";
    case "school":
      return "bg-warning text-dark";
    default:
      return "bg-danger";
  }
}

function resetPhotoPreview() {
  photoPreviewElm.innerHTML = '<i class="fas fa-user"></i>';
}

function setFieldWarning(inputElm, boxKey, message) {
  var box = alertBoxes[boxKey];
  inputElm.classList.remove("is-valid");
  inputElm.classList.add("is-invalid");
  if (box) {
    box.textContent = message;
    box.classList.remove("d-none");
  }
}

function setFieldValid(inputElm, boxKey, markValid) {
  var box = alertBoxes[boxKey];
  inputElm.classList.remove("is-invalid");
  if (markValid) {
    inputElm.classList.add("is-valid");
  } else {
    inputElm.classList.remove("is-valid");
  }
  if (box) {
    box.textContent = "";
    box.classList.add("d-none");
  }
}

function clearValidationWarnings() {
  var fields = [
    [fullNameInput, "name"],
    [phoneNumberInput, "phone"],
    [emailAddressInput, "email"],
    [addressInput, "address"],
  ];
  for (var i = 0; i < fields.length; i++) {
    fields[i][0].classList.remove("is-invalid", "is-valid");
    var box = alertBoxes[fields[i][1]];
    if (box) {
      box.textContent = "";
      box.classList.add("d-none");
    }
  }
}

function clearForm() {
  contactFormElm.reset();
  extraPhonesContainer.innerHTML = "";
  currentPhotoData = "";
  resetPhotoPreview();
  clearValidationWarnings();
}

function resetModalToAddMode() {
  clearForm();
  currentUpdateId = null;
  contactModalLabelElm.textContent = "Add New Contact";
  saveContactBtnElm.classList.remove("d-none");
  updateContactBtnElm.classList.add("d-none");
}

function setModalToUpdateMode() {
  contactModalLabelElm.textContent = "Update Contact";
  saveContactBtnElm.classList.add("d-none");
  updateContactBtnElm.classList.remove("d-none");
}

function hasLatinCapitalizationIssue(text) {
  var words = text.trim().split(/\s+/);
  for (var i = 0; i < words.length; i++) {
    var w = words[i];
    if (!w) continue;
    if (/[a-z]/.test(w[0])) {
      return true;
    }
  }
  return false;
}

function validateFullName(isLive) {
  var val = fullNameInput.value;
  var trimmed = val.trim();

  if (trimmed === "") {
    if (isLive && val === "") {
      setFieldValid(fullNameInput, "name", false);
      return false;
    }
    setFieldWarning(fullNameInput, "name", "Full name is required.");
    return false;
  }

  if (!/^[\u0600-\u06FFa-zA-Z\s]{2,50}$/.test(trimmed)) {
    setFieldWarning(
      fullNameInput,
      "name",
      "Use 2 to 50 letters only (no numbers or symbols).",
    );
    return false;
  }

  if (hasLatinCapitalizationIssue(trimmed)) {
    setFieldWarning(
      fullNameInput,
      "name",
      "Capitalize the first letter of each English word (e.g., Ahmed).",
    );
    return false;
  }

  setFieldValid(fullNameInput, "name", true);
  return true;
}

function validatePrimaryPhone(isLive) {
  var val = phoneNumberInput.value;
  var trimmed = val.trim();

  if (trimmed === "") {
    if (isLive && val === "") {
      setFieldValid(phoneNumberInput, "phone", false);
      return false;
    }
    setFieldWarning(phoneNumberInput, "phone", "Phone number is required.");
    return false;
  }

  if (!isValidEgyptianPhone(trimmed)) {
    setFieldWarning(
      phoneNumberInput,
      "phone",
      "Phone must be 11 digits starting with 010, 011, 012, or 015.",
    );
    return false;
  }

  setFieldValid(phoneNumberInput, "phone", true);
  return true;
}

function validateExtraPhones() {
  var allOk = true;
  var rows = extraPhonesContainer.querySelectorAll(".extra-phone-row");
  for (var i = 0; i < rows.length; i++) {
    var input = rows[i].querySelector(".extra-phone-input");
    var warning = rows[i].querySelector(".extra-phone-warning");
    var trimmed = input.value.trim();

    input.classList.remove("is-invalid", "is-valid");
    warning.classList.add("d-none");
    warning.textContent = "";

    if (trimmed === "") {
      input.classList.add("is-invalid");
      warning.textContent =
        "Remove empty extra phone or enter an 11-digit number.";
      warning.classList.remove("d-none");
      allOk = false;
    } else if (!isValidEgyptianPhone(trimmed)) {
      input.classList.add("is-invalid");
      warning.textContent =
        "Phone must be 11 digits starting with 010, 011, 012, or 015.";
      warning.classList.remove("d-none");
      allOk = false;
    } else {
      input.classList.add("is-valid");
    }
  }
  return allOk;
}

function validateEmail(isLive) {
  var val = emailAddressInput.value;
  var trimmed = val.trim();

  if (trimmed === "") {
    setFieldValid(emailAddressInput, "email", false);
    return true;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
    if (isLive && trimmed.length < 3) {
      setFieldWarning(emailAddressInput, "email", "Keep typing a valid email.");
      return false;
    }
    setFieldWarning(
      emailAddressInput,
      "email",
      "Enter a valid email address (e.g., name@example.com).",
    );
    return false;
  }

  setFieldValid(emailAddressInput, "email", true);
  return true;
}

function validateAddress(isLive) {
  var val = addressInput.value;
  var trimmed = val.trim();

  if (trimmed === "") {
    setFieldValid(addressInput, "address", false);
    return true;
  }

  if (hasLatinCapitalizationIssue(trimmed)) {
    setFieldWarning(
      addressInput,
      "address",
      "Capitalize the first letter of each English word (e.g., Cairo).",
    );
    return false;
  }

  setFieldValid(addressInput, "address", true);
  return true;
}

function validateForm() {
  var nameOk = validateFullName(false);
  var phoneOk = validatePrimaryPhone(false);
  var extraPhonesOk = validateExtraPhones();
  var emailOk = validateEmail(false);
  var addressOk = validateAddress(false);

  var errors = [];
  if (!nameOk) errors.push(alertBoxes.name.textContent || "Invalid name.");
  if (!phoneOk) errors.push(alertBoxes.phone.textContent || "Invalid phone.");
  if (!extraPhonesOk) errors.push("Check additional phone numbers.");
  if (!emailOk) errors.push(alertBoxes.email.textContent || "Invalid email.");
  if (!addressOk)
    errors.push(alertBoxes.address.textContent || "Invalid address.");

  if (errors.length > 0) {
    Swal.fire({
      icon: "error",
      title: "Check Highlighted Fields",
      html: errors.join("<br>"),
    });
    return false;
  }

  return true;
}

function addContact() {
  if (!validateForm()) return;

  var phones = collectPhonesFromForm();

  var newContact = {
    id: Date.now(),
    name: fullNameInput.value.trim(),
    phone: phones[0] || "",
    phones: phones,
    email: emailAddressInput.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value,
    notes: notesInput.value.trim(),
    isFavorite: isFavoriteInput.checked,
    isEmergency: isEmergencyInput.checked,
    photo: currentPhotoData,
  };

  contactsList.push(newContact);
  saveToLocalStorage();
  renderAll(searchInputElm.value);
  contactModal.hide();

  Swal.fire({
    icon: "success",
    title: "Added!",
    text: "Contact added successfully.",
    timer: 1500,
    showConfirmButton: false,
  });
}

function setUpFormToUpdateContact(contactId) {
  var contact = contactsList.find(function (c) {
    return c.id === contactId;
  });
  if (!contact) return;

  currentUpdateId = contactId;
  clearValidationWarnings();
  extraPhonesContainer.innerHTML = "";

  var phones = getContactPhones(contact);

  fullNameInput.value = contact.name;
  phoneNumberInput.value = phones[0] || "";
  for (var i = 1; i < phones.length; i++) {
    addExtraPhoneRow(phones[i]);
  }

  emailAddressInput.value = contact.email || "";
  addressInput.value = contact.address || "";
  groupInput.value = contact.group || "";
  notesInput.value = contact.notes || "";
  isFavoriteInput.checked = Boolean(contact.isFavorite);
  isEmergencyInput.checked = Boolean(contact.isEmergency);

  currentPhotoData = contact.photo || "";
  if (currentPhotoData) {
    photoPreviewElm.innerHTML =
      '<img src="' +
      currentPhotoData +
      '" alt="' +
      contact.name +
      '" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />';
  } else {
    resetPhotoPreview();
  }

  setModalToUpdateMode();
  contactModal.show();
}

function updateContact() {
  if (currentUpdateId === null) return;
  if (!validateForm()) return;

  var index = contactsList.findIndex(function (c) {
    return c.id === currentUpdateId;
  });
  if (index === -1) return;

  var phones = collectPhonesFromForm();

  contactsList[index].name = fullNameInput.value.trim();
  contactsList[index].phone = phones[0] || "";
  contactsList[index].phones = phones;
  contactsList[index].email = emailAddressInput.value.trim();
  contactsList[index].address = addressInput.value.trim();
  contactsList[index].group = groupInput.value;
  contactsList[index].notes = notesInput.value.trim();
  contactsList[index].isFavorite = isFavoriteInput.checked;
  contactsList[index].isEmergency = isEmergencyInput.checked;
  contactsList[index].photo = currentPhotoData;

  saveToLocalStorage();
  renderAll(searchInputElm.value);
  contactModal.hide();

  Swal.fire({
    icon: "success",
    title: "Updated!",
    text: "Contact updated successfully.",
    timer: 1500,
    showConfirmButton: false,
  });
}

// Move contact to Trash Bin (with confirmation)
function deleteContact(contactId) {
  var contact = contactsList.find(function (c) {
    return c.id === contactId;
  });
  if (!contact) return;

  Swal.fire({
    title: "Move to Trash?",
    text: 'Move "' + contact.name + '" to Trash so you can restore it later?',
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "Yes, move to Trash",
  }).then(function (result) {
    if (result.isConfirmed) {
      var trashedItem = Object.assign({}, contact, {
        deletedAt: new Date().toLocaleString(),
      });
      trashList.unshift(trashedItem);
      contactsList = contactsList.filter(function (c) {
        return c.id !== contactId;
      });

      saveToLocalStorage();
      saveTrashToLocalStorage();
      renderAll(searchInputElm.value);

      Swal.fire({
        icon: "success",
        title: "Moved to Trash",
        text: "You can restore it anytime from the Trash button.",
        timer: 1800,
        showConfirmButton: false,
      });
    }
  });
}

function restoreContact(contactId) {
  var item = trashList.find(function (c) {
    return c.id === contactId;
  });
  if (!item) return;

  var restored = Object.assign({}, item);
  delete restored.deletedAt;

  var exists = contactsList.some(function (c) {
    return c.id === restored.id;
  });
  if (exists) {
    restored.id = Date.now();
  }

  trashList = trashList.filter(function (c) {
    return c.id !== contactId;
  });
  contactsList.push(restored);

  saveToLocalStorage();
  saveTrashToLocalStorage();
  renderAll(searchInputElm.value);

  Swal.fire({
    icon: "success",
    title: "Restored!",
    text: '"' + restored.name + '" is back in your contacts.',
    timer: 1600,
    showConfirmButton: false,
  });
}

function deleteForever(contactId) {
  var item = trashList.find(function (c) {
    return c.id === contactId;
  });
  if (!item) return;

  Swal.fire({
    title: "Delete forever?",
    text: 'Permanently remove "' + item.name + '"? This cannot be undone.',
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "Delete permanently",
  }).then(function (result) {
    if (result.isConfirmed) {
      trashList = trashList.filter(function (c) {
        return c.id !== contactId;
      });
      saveTrashToLocalStorage();
      updateTrashBadge();
      displayTrashList();

      Swal.fire({
        icon: "success",
        title: "Removed",
        text: "Contact permanently deleted.",
        timer: 1400,
        showConfirmButton: false,
      });
    }
  });
}

function emptyTrash() {
  if (trashList.length === 0) return;

  Swal.fire({
    title: "Empty Trash?",
    text: "All contacts in Trash will be permanently deleted.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "Empty now",
  }).then(function (result) {
    if (result.isConfirmed) {
      trashList = [];
      saveTrashToLocalStorage();
      updateTrashBadge();
      displayTrashList();

      Swal.fire({
        icon: "success",
        title: "Trash Emptied",
        timer: 1400,
        showConfirmButton: false,
      });
    }
  });
}

function toggleFavorite(contactId) {
  var contact = contactsList.find(function (c) {
    return c.id === contactId;
  });
  if (!contact) return;

  contact.isFavorite = !contact.isFavorite;
  saveToLocalStorage();
  renderAll(searchInputElm.value);
}

function toggleEmergency(contactId) {
  var contact = contactsList.find(function (c) {
    return c.id === contactId;
  });
  if (!contact) return;

  contact.isEmergency = !contact.isEmergency;
  saveToLocalStorage();
  renderAll(searchInputElm.value);
}

function searchContacts(term) {
  var query = (term || "").toLowerCase().trim();
  if (query === "") {
    displayContacts(contactsList);
    return;
  }

  var filtered = contactsList.filter(function (c) {
    var phones = getContactPhones(c);
    var nameMatch = (c.name || "").toLowerCase().includes(query);
    var phoneMatch = phones.some(function (p) {
      return p.toLowerCase().includes(query);
    });
    var emailMatch = (c.email || "").toLowerCase().includes(query);
    var addressMatch = (c.address || "").toLowerCase().includes(query);
    var groupMatch = (c.group || "").toLowerCase().includes(query);
    var notesMatch = (c.notes || "").toLowerCase().includes(query);
    return (
      nameMatch ||
      phoneMatch ||
      emailMatch ||
      addressMatch ||
      groupMatch ||
      notesMatch
    );
  });

  displayContacts(filtered);
}
function renderAll(searchTerm) {
  updateCounters();
  updateTrashBadge();
  if (searchTerm && searchTerm.trim() !== "") {
    searchContacts(searchTerm);
  } else {
    displayContacts(contactsList);
  }
  displayFavoritesSidebar();
  displayEmergencySidebar();
  if (trashSectionElm && !trashSectionElm.classList.contains("d-none")) {
    displayTrashList();
  }
}

function updateTrashBadge() {
  if (trashBadgeElm) {
    trashBadgeElm.textContent = trashList.length;
  }
}

function displayTrashList() {
  if (!trashListElm) return;

  if (trashList.length === 0) {
    trashListElm.innerHTML =
      '<div class="col-12 text-center py-4 text-muted">Trash is empty.</div>';
    return;
  }

  var html = "";
  for (var i = 0; i < trashList.length; i++) {
    var c = trashList[i];
    var phones = getContactPhones(c);
    var phoneText = phones.length > 0 ? phones.join(" / ") : "No phone";
    html +=
      '<div class="col-md-6">' +
      '<div class="border rounded-3 p-3 bg-light d-flex justify-content-between align-items-center gap-2">' +
      "<div>" +
      '<h6 class="mb-1">' +
      c.name +
      "</h6>" +
      '<div class="small text-muted"><i class="fas fa-phone me-1"></i>' +
      phoneText +
      "</div>" +
      (c.deletedAt
        ? '<div class="small text-secondary mt-1">Deleted: ' +
          c.deletedAt +
          "</div>"
        : "") +
      "</div>" +
      '<div class="d-flex gap-2 flex-shrink-0">' +
      '<button type="button" class="btn btn-sm btn-success" onclick="restoreContact(' +
      c.id +
      ')"><i class="fas fa-undo me-1"></i>Restore</button>' +
      '<button type="button" class="btn btn-sm btn-outline-danger" onclick="deleteForever(' +
      c.id +
      ')"><i class="fas fa-times"></i></button>' +
      "</div>" +
      "</div>" +
      "</div>";
  }
  trashListElm.innerHTML = html;
}

function updateCounters() {
  var total = contactsList.length;
  var favCount = contactsList.filter(function (c) {
    return c.isFavorite;
  }).length;
  var emCount = contactsList.filter(function (c) {
    return c.isEmergency;
  }).length;

  totalContactsElm.textContent = total;
  contactsCountElm.textContent = total;
  favoritesCountElm.textContent = favCount;
  emergencyCountElm.textContent = emCount;
}

function displayContacts(list) {
  if (!list || list.length === 0) {
    rowDataElm.innerHTML =
      '<div class="col-12 text-center py-5 text-muted">' +
      '<i class="fas fa-address-book fa-3x mb-3 opacity-50"></i>' +
      "<h5>No contacts found</h5>" +
      '<p class="mb-0">Click "Add Contact" to get started</p>' +
      "</div>";
    return;
  }

  var html = "";
  for (var i = 0; i < list.length; i++) {
    var c = list[i];
    var phones = getContactPhones(c);
    var primaryPhone = phones[0] || "";
    var initials = getInitials(c.name);
    var bgClass = getAvatarBgClass(c.group);
    var favClass = c.isFavorite ? "favorite" : "";
    var emClass = c.isEmergency ? "emergency" : "";
    var avatarContent = c.photo
      ? '<img src="' +
        c.photo +
        '" alt="' +
        c.name +
        '" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />'
      : initials;

    var phonesHtml = phones
      .map(function (p, idx) {
        var label =
          idx === 0
            ? ""
            : ' <span class="badge bg-light text-dark border ms-1">Extra</span>';
        return (
          '<div class="contact-detail phone"><i class="fas fa-phone"></i><span>' +
          p +
          "</span>" +
          label +
          "</div>"
        );
      })
      .join("");

    var groupTag = c.group
      ? '<span class="tag ' +
        c.group.toLowerCase() +
        '">' +
        c.group.charAt(0).toUpperCase() +
        c.group.slice(1) +
        "</span>"
      : "";
    var emergencyTag = c.isEmergency
      ? '<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>'
      : "";

    var emailDetail = c.email
      ? '<div class="contact-detail email"><i class="fas fa-envelope"></i><span>' +
        c.email +
        "</span></div>"
      : "";

    var addressDetail = c.address
      ? '<div class="contact-detail address"><i class="fas fa-map-marker-alt"></i><span>' +
        c.address +
        "</span></div>"
      : "";

    var emailAction = c.email
      ? '<a href="mailto:' +
        c.email +
        '" class="contact-action email" title="Email"><i class="fas fa-envelope"></i></a>'
      : '<button class="contact-action email" title="No email available" disabled style="opacity:0.4;cursor:not-allowed;"><i class="fas fa-envelope"></i></button>';

    html +=
      '<div class="col-md-6">' +
      '<div class="contact-card">' +
      '<div class="contact-header">' +
      '<div class="contact-avatar ' +
      bgClass +
      " " +
      favClass +
      " " +
      emClass +
      '">' +
      avatarContent +
      "</div>" +
      '<div class="contact-info"><h4>' +
      c.name +
      "</h4></div>" +
      "</div>" +
      '<div class="contact-details">' +
      phonesHtml +
      emailDetail +
      addressDetail +
      "</div>" +
      '<div class="contact-tags">' +
      groupTag +
      emergencyTag +
      "</div>" +
      '<div class="contact-actions">' +
      '<a href="tel:' +
      primaryPhone +
      '" class="contact-action call" title="Call"><i class="fas fa-phone"></i></a>' +
      emailAction +
      '<button type="button" class="contact-action favorite ' +
      (c.isFavorite ? "active" : "") +
      '" title="Favorite" onclick="toggleFavorite(' +
      c.id +
      ')"><i class="' +
      (c.isFavorite ? "fas" : "far") +
      ' fa-star"></i></button>' +
      '<button type="button" class="contact-action emergency ' +
      (c.isEmergency ? "active" : "") +
      '" title="Emergency" onclick="toggleEmergency(' +
      c.id +
      ')"><i class="' +
      (c.isEmergency ? "fas" : "far") +
      ' fa-heart"></i></button>' +
      '<button type="button" class="contact-action" title="Edit" onclick="setUpFormToUpdateContact(' +
      c.id +
      ')"><i class="fas fa-edit"></i></button>' +
      '<button type="button" class="contact-action delete" title="Move to Trash" onclick="deleteContact(' +
      c.id +
      ')"><i class="fas fa-trash"></i></button>' +
      "</div>" +
      "</div>" +
      "</div>";
  }

  rowDataElm.innerHTML = html;
}

function displayFavoritesSidebar() {
  var favs = contactsList.filter(function (c) {
    return c.isFavorite;
  });

  if (favs.length === 0) {
    favoritesListElm.innerHTML =
      '<p class="text-muted text-center small py-3 mb-0">No favorites yet</p>';
    return;
  }

  var html = "";
  for (var i = 0; i < favs.length; i++) {
    var c = favs[i];
    var phones = getContactPhones(c);
    var primaryPhone = phones[0] || "";
    var initials = getInitials(c.name);
    var avatar = c.photo
      ? '<img src="' +
        c.photo +
        '" alt="' +
        c.name +
        '" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />'
      : initials;
    html +=
      '<div class="sidebar-contact-card">' +
      '<div class="sidebar-contact-avatar" style="background: #3b82f6">' +
      avatar +
      "</div>" +
      '<div class="sidebar-contact-info"><h5>' +
      c.name +
      "</h5><p>" +
      primaryPhone +
      (phones.length > 1 ? " (+" + (phones.length - 1) + ")" : "") +
      "</p></div>" +
      '<a href="tel:' +
      primaryPhone +
      '" class="sidebar-call-btn favorites-call" title="Call"><i class="fas fa-phone"></i></a>' +
      "</div>";
  }
  favoritesListElm.innerHTML = html;
}

function displayEmergencySidebar() {
  var ems = contactsList.filter(function (c) {
    return c.isEmergency;
  });

  if (ems.length === 0) {
    emergencyListElm.innerHTML =
      '<p class="text-muted text-center small py-3 mb-0">No emergency contacts</p>';
    return;
  }

  var html = "";
  for (var i = 0; i < ems.length; i++) {
    var c = ems[i];
    var phones = getContactPhones(c);
    var primaryPhone = phones[0] || "";
    var initials = getInitials(c.name);
    var avatar = c.photo
      ? '<img src="' +
        c.photo +
        '" alt="' +
        c.name +
        '" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />'
      : initials;
    html +=
      '<div class="sidebar-contact-card">' +
      '<div class="sidebar-contact-avatar" style="background: #ef4444">' +
      avatar +
      "</div>" +
      '<div class="sidebar-contact-info"><h5>' +
      c.name +
      "</h5><p>" +
      primaryPhone +
      (phones.length > 1 ? " (+" + (phones.length - 1) + ")" : "") +
      "</p></div>" +
      '<a href="tel:' +
      primaryPhone +
      '" class="sidebar-call-btn emergency-call" title="Call"><i class="fas fa-phone"></i></a>' +
      "</div>";
  }
  emergencyListElm.innerHTML = html;
}
