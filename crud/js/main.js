// ---------------------inputs------------------
var nameInput = document.getElementById("fullName");
var phoneInput = document.getElementById("phoneNumber");
var emailInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var favoriteInput = document.getElementById("isFavorite");
var emergencyInput = document.getElementById("isEmergency");
var photoInput = document.getElementById("photoInput");
var photoPreview = document.querySelector(".contact-photo-preview");
var searchInput = document.getElementById("searchInput"); 
var addBtn = document.getElementById("saveContactBtn");
var updateBtn = document.getElementById("updateContactBtn");
var modalTitle = document.getElementById("addContactModalLabel");
var modalEl = document.getElementById("addContactModal");
var contactModal = bootstrap.Modal.getOrCreateInstance(modalEl);

// ---------------------array to store contacts------------------
var contactList = [];
var imagePath = "";
var updatedIndex = -1;

// ---------------check data inside local storage------------------
if (localStorage.getItem("contactList") !== null) {
  contactList = JSON.parse(localStorage.getItem("contactList"));
}

function saveData() {
  localStorage.setItem("contactList", JSON.stringify(contactList));
}

// ---------------------form------------------
function getContactFromInputs() {
  return {
    name: nameInput.value,
    phone: phoneInput.value,
    email: emailInput.value,
    address: addressInput.value,
    group: groupInput.value,
    notes: notesInput.value,
    image: imagePath,
    isFavorite: favoriteInput.checked,
    isEmergency: emergencyInput.checked
  };
}

function showError(message) {
  Swal.fire({ icon: "error", title: "Error", text: message });
}

function validateForm(ignoreIndex) {
  var nameRegex = /^[a-zA-Z\u0621-\u0652 ]{2,50}$/;
  var phoneRegex = /^01[0125][0-9]{8}$/;
  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var contact = getContactFromInputs();

  if (!nameRegex.test(contact.name)) {
    showError("Name should contain only letters and spaces (2-50 characters)");
    return false;
  }
  if (!phoneRegex.test(contact.phone)) {
    showError("Please enter a valid Egyptian phone number");
    return false;
  }
  for (var i = 0; i < contactList.length; i++) {
    if (i !== ignoreIndex && contactList[i].phone === contact.phone) {
      showError("This number already exists");
      return false;
    }
  }
  if (contact.email !== "" && !emailRegex.test(contact.email)) {
    showError("Please enter a valid email address");
    return false;
  }
  return true;
}

function resetToAllInputs() {
  nameInput.value = "";
  phoneInput.value = "";
  emailInput.value = "";
  addressInput.value = "";
  groupInput.value = "";
  notesInput.value = "";
  favoriteInput.checked = false;
  emergencyInput.checked = false;
  photoInput.value = "";
  imagePath = "";
  photoPreview.innerHTML = '<i class="fas fa-user"></i>';
  modalTitle.innerHTML = "Add New Contact";
  addBtn.classList.remove("d-none");
  updateBtn.classList.add("d-none");
}

// ---------------------add contact------------------
function addContact() {
  if (!validateForm(-1)) return;

  contactList.push(getContactFromInputs());
  saveData();
  displayData();
  contactModal.hide();
}

// ---------------------update contact------------------
function setDataToInputs(index) {
  updatedIndex = index;
  nameInput.value = contactList[index].name;
  phoneInput.value = contactList[index].phone;
  emailInput.value = contactList[index].email;
  addressInput.value = contactList[index].address;
  groupInput.value = contactList[index].group;
  notesInput.value = contactList[index].notes;
  favoriteInput.checked = contactList[index].isFavorite;
  emergencyInput.checked = contactList[index].isEmergency;
  imagePath = contactList[index].image;
  photoPreview.innerHTML = '<i class="fas fa-user"></i>';
  if (imagePath !== "") {
    photoPreview.innerHTML = '<img src="' + imagePath + '" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">';
  }

  modalTitle.innerHTML = "Edit Contact";
  addBtn.classList.add("d-none");
  updateBtn.classList.remove("d-none");
  contactModal.show();
}

function updateContact() {
  if (!validateForm(updatedIndex)) return;

  contactList[updatedIndex] = getContactFromInputs();
  saveData();
  displayData();
  contactModal.hide();
}

// ---------------------delete(favorite or emergency)------------------
function deleteContact(index) {
  contactList.splice(index, 1);
  saveData();
  displayData();
}

function toggle(index, key) {
  contactList[index][key] = !contactList[index][key];
  saveData();
  displayData();
}

// ---------------------display------------------
function createCard(c, i) {
  var avatar = c.name.charAt(0);
  if (c.image !== "") {
    avatar = '<img src="' + c.image + '" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">';
  }
  var email = "", emailBtn = "", address = "", tags = "";

  if (c.email) {
    email = '<div class="contact-detail email"><i class="fas fa-envelope"></i><span>' + c.email + "</span></div>";
    emailBtn = `<button class="contact-action email" title="Email" onclick="location.href='mailto:${c.email}'"><i class="fas fa-envelope"></i></button>`;
  }
  if (c.address) {
    address = '<div class="contact-detail address"><i class="fas fa-map-marker-alt"></i><span>' + c.address + "</span></div>";
  }
  if (c.group) {
    tags += `<span class="tag ${c.group}">${c.group}</span>`;
  }
  if (c.isEmergency) {
    tags += '<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>';
  }

  return `
    <div class="col-md-6">
      <div class="contact-card">
        <div class="contact-header">
          <div class="contact-avatar bg-primary ${c.isFavorite ? "favorite" : ""} ${c.isEmergency ? "emergency" : ""}">
            ${avatar}
          </div>
          <div class="contact-info"><h4>${c.name}</h4></div>
        </div>
        <div class="contact-details">
          <div class="contact-detail phone"><i class="fas fa-phone"></i><span>${c.phone}</span></div>
          ${email}
          ${address}
        </div>
        <div class="contact-tags">${tags}</div>
        <div class="contact-actions">
          <button class="contact-action call" title="Call" onclick="location.href='tel:${c.phone}'"><i class="fas fa-phone"></i></button>
          ${emailBtn}
          <button class="contact-action favorite ${c.isFavorite ? "active" : ""}" title="Favorite" onclick="toggle(${i}, 'isFavorite')"><i class="${c.isFavorite ? "fas" : "far"} fa-star"></i></button>
          <button class="contact-action emergency ${c.isEmergency ? "active" : ""}" title="Emergency" onclick="toggle(${i}, 'isEmergency')"><i class="${c.isEmergency ? "fas" : "far"} fa-heart"></i></button>
          <button class="contact-action" title="Edit" onclick="setDataToInputs(${i})"><i class="fas fa-edit"></i></button>
          <button class="contact-action delete" title="Delete" onclick="deleteContact(${i})"><i class="fas fa-trash"></i></button>
        </div>
      </div>
    </div>`;
}

function createSidebarCard(c, type) {
  var avatar = c.name.charAt(0);
  if (c.image !== "") {
    avatar = '<img src="' + c.image + '" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">';
  }
  return `
    <div class="sidebar-contact-card">
      <div class="sidebar-contact-avatar bg-primary">${avatar}</div>
      <div class="sidebar-contact-info">
        <h5>${c.name}</h5>
        <p>${c.phone}</p>
      </div>
      <button class="sidebar-call-btn ${type}-call" onclick="location.href='tel:${c.phone}'"><i class="fas fa-phone"></i></button>
    </div>`;
}

function displayData() {
  var searchValue = searchInput.value.toLowerCase();
  var cartona = "";
  var favCartona = "";
  var emergCartona = "";
  var favCount = 0;
  var emergCount = 0;

  for (var i = 0; i < contactList.length; i++) {
    var c = contactList[i];

    if (
      c.name.toLowerCase().includes(searchValue) ||
      c.phone.includes(searchValue) ||
      c.email.toLowerCase().includes(searchValue)
    ) {
      cartona += createCard(c, i);
    }
    if (c.isFavorite) {
      favCartona += createSidebarCard(c, "favorites");
      favCount++;
    }
    if (c.isEmergency) {
      emergCartona += createSidebarCard(c, "emergency");
      emergCount++;
    }
  }

  if (cartona === "") {
    cartona = '<p class="text-center text-danger">No contacts found.</p>';
  }

  document.getElementById("rowData").innerHTML = cartona;
  document.getElementById("favoritesList").innerHTML = favCartona;
  document.getElementById("emergencyList").innerHTML = emergCartona;
  document.getElementById("totalContacts").innerHTML = contactList.length;
  document.getElementById("contactsCount").innerHTML = contactList.length;
  document.getElementById("favoritesCount").innerHTML = favCount;
  document.getElementById("emergencyCount").innerHTML = emergCount;
}

// ---------------------photo------------------
function previewPhoto() {
  var file = photoInput.files[0];
  if (!file) return;
  if (file.size > 500 * 1024) {
    showError("Choose a photo smaller than 500 KB");
    return;
  }
  var reader = new FileReader();
  reader.onload = function () {
    imagePath = reader.result;
    photoPreview.innerHTML = '<img src="' + imagePath + '" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">';
  };
  reader.readAsDataURL(file);
}

// ---------------------events------------------
addBtn.onclick = addContact;
updateBtn.onclick = updateContact;
searchInput.oninput = displayData;
photoInput.onchange = previewPhoto;
modalEl.addEventListener("hidden.bs.modal", resetToAllInputs);

displayData();