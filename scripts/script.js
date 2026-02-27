const themeLink = document.getElementById("theme-link");
const themeButtons = document.querySelectorAll(".theme-option");

const themeOptions = [
  { name: "green", label: "Verde", href: "styles/style.css" },
  { name: "pink", label: "Rosa", href: "styles/style-pink.css" },
  { name: "brown", label: "Marron", href: "styles/style-brown.css" }
];

function applyTheme(themeName) {
  const theme = themeOptions.find((item) => item.name === themeName) || themeOptions[0];
  themeLink.setAttribute("href", theme.href);

  themeButtons.forEach((button) => {
    const isActive = button.dataset.theme === theme.name;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  localStorage.setItem("theme", theme.name);
}

if (themeLink) {
  const savedTheme = localStorage.getItem("theme") || themeOptions[0].name;
  applyTheme(savedTheme);

  themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      applyTheme(button.dataset.theme);
    });
  });
}

document.getElementById("minimize-btn").addEventListener("click", () => {
  window.electronAPI.minimizeWindow();
});

document.getElementById("close-btn").addEventListener("click", () => {
  window.electronAPI.closeWindow();
});

// Settings popup handlers
const settingsBtn = document.getElementById("settings-btn");
const settingsPopup = document.getElementById("settings-popup");
const closePopupBtn = document.getElementById("close-popup-btn");

settingsBtn.addEventListener("click", () => {
  settingsPopup.classList.add("active");
});

closePopupBtn.addEventListener("click", () => {
  settingsPopup.classList.remove("active");
});

settingsPopup.addEventListener("click", (event) => {
  if (event.target === settingsPopup) {
    settingsPopup.classList.remove("active");
  }
});

const addNoteBtn = document.getElementById("add-note-btn");
const favoritesBtn = document.getElementById("favorites-btn");
const notesContainer = document.getElementById("notes-container");
const notePopup = document.getElementById("note-popup");
const notePopupView = document.getElementById("note-popup-view");
const favoritePopupNoteBtn = document.getElementById("favorite-popup-note-btn");
const notePopupTitle = document.getElementById("note-popup-title");
const notePopupSeparator = document.getElementById("note-popup-separator");
const notePopupContent = document.getElementById("note-popup-content");
const closeNotePopupBtn = document.getElementById("close-note-popup-btn");
const editPopupNoteBtn = document.getElementById("edit-popup-note-btn");
const savePopupNoteBtn = document.getElementById("save-popup-note-btn");
const cancelPopupNoteBtn = document.getElementById("cancel-popup-note-btn");
const notePopupEditButtons = document.getElementById("note-popup-edit-buttons");

// Add note popup elements
const addNotePopup = document.getElementById("add-note-popup");
const closeAddNotePopupBtn = document.getElementById("close-add-note-popup-btn");
const noteTitleInput = document.getElementById("note-title-input");
const addNoteTextarea = document.getElementById("add-note-textarea");
const saveAddNoteBtn = document.getElementById("save-add-note-btn");
const cancelAddNoteBtn = document.getElementById("cancel-add-note-btn");

let editingNoteDiv = null;
let currentEditingNoteElement = null;
let isEditMode = false;
let showingFavoritesOnly = false;

function openNotePopup(noteData, noteDiv) {
  // Limpiar y construir el contenido del popup
  notePopupView.innerHTML = "";
  
  if (noteData.title) {
    const titleElement = document.createElement("div");
    titleElement.className = "popup-view-title";
    titleElement.textContent = noteData.title;
    notePopupView.appendChild(titleElement);
    
    const contentElement = document.createElement("div");
    contentElement.className = "popup-view-content";
    contentElement.textContent = noteData.content;
    notePopupView.appendChild(contentElement);
  } else {
    notePopupView.textContent = noteData.content;
  }
  
  notePopupTitle.value = noteData.title || "";
  notePopupContent.value = noteData.content;
  currentEditingNoteElement = noteDiv;
  
  // Actualizar botón de favorito
  if (noteData.isFavorite) {
    favoritePopupNoteBtn.classList.add("active");
  } else {
    favoritePopupNoteBtn.classList.remove("active");
  }
  
  notePopup.classList.add("active");
  
  // Ir directo al modo de edición
  switchToEditMode();
}

function switchToEditMode() {
  isEditMode = true;
  notePopupView.classList.add("hidden");
  notePopupTitle.classList.remove("hidden");
  notePopupSeparator.classList.remove("hidden");
  notePopupContent.classList.remove("hidden");
  editPopupNoteBtn.parentElement.classList.add("hidden");
  notePopupEditButtons.classList.remove("hidden");
  notePopupTitle.focus();
}

if (closeNotePopupBtn) {
  closeNotePopupBtn.addEventListener("click", () => {
    notePopup.classList.remove("active");
    currentEditingNoteElement = null;
    isEditMode = false;
  });
}

if (notePopup) {
  notePopup.addEventListener("click", (event) => {
    if (event.target === notePopup) {
      notePopup.classList.remove("active");
      currentEditingNoteElement = null;
      isEditMode = false;
    }
  });
}

if (editPopupNoteBtn) {
  editPopupNoteBtn.addEventListener("click", () => {
    switchToEditMode();
  });
}

if (savePopupNoteBtn) {
  savePopupNoteBtn.addEventListener("click", () => {
    const newTitle = notePopupTitle.value.trim();
    const newContent = notePopupContent.value.trim();
    
    if (newContent !== "" && currentEditingNoteElement) {
      // Actualizar noteData preservando isFavorite
      currentEditingNoteElement.noteData.title = newTitle;
      currentEditingNoteElement.noteData.content = newContent;
      
      // Reconstruir el contenido visual
      const noteContent = currentEditingNoteElement.querySelector(".note-content");
      noteContent.innerHTML = "";
      
      if (newTitle) {
        const titleElement = document.createElement("div");
        titleElement.className = "note-title";
        titleElement.textContent = newTitle;
        noteContent.appendChild(titleElement);
        
        const contentElement = document.createElement("div");
        contentElement.className = "note-text";
        contentElement.textContent = newContent;
        noteContent.appendChild(contentElement);
      } else {
        noteContent.textContent = newContent;
      }
      
      saveNotes();
    }
    notePopup.classList.remove("active");
    currentEditingNoteElement = null;
    isEditMode = false;
  });
}

if (cancelPopupNoteBtn) {
  cancelPopupNoteBtn.addEventListener("click", () => {
    // Volver a modo visualización
    const noteData = currentEditingNoteElement.noteData;
    const originalText = noteData.title ? `${noteData.title}\n\n${noteData.content}` : noteData.content;
    notePopupView.textContent = originalText;
    notePopupTitle.value = noteData.title || "";
    notePopupContent.value = noteData.content;
    
    notePopupView.classList.remove("hidden");
    notePopupTitle.classList.add("hidden");
    notePopupSeparator.classList.add("hidden");
    notePopupContent.classList.add("hidden");
    editPopupNoteBtn.parentElement.classList.remove("hidden");
    notePopupEditButtons.classList.add("hidden");
    isEditMode = false;
  });
}

// Favorite button in popup
if (favoritePopupNoteBtn) {
  favoritePopupNoteBtn.addEventListener("click", () => {
    if (currentEditingNoteElement) {
      currentEditingNoteElement.noteData.isFavorite = !currentEditingNoteElement.noteData.isFavorite;
      favoritePopupNoteBtn.classList.toggle("active");
      
      // Actualizar también el botón en la nota si existe
      const noteFavoriteBtn = currentEditingNoteElement.querySelector(".favorite-note-item-btn");
      if (noteFavoriteBtn) {
        if (currentEditingNoteElement.noteData.isFavorite) {
          noteFavoriteBtn.classList.add("active");
        } else {
          noteFavoriteBtn.classList.remove("active");
        }
      }
      
      saveNotes();
    }
  });
}

// Favorites button in sidebar
if (favoritesBtn) {
  favoritesBtn.addEventListener("click", () => {
    showingFavoritesOnly = !showingFavoritesOnly;
    filterNotes();
    favoritesBtn.classList.toggle("active");
  });
}

// Add note popup handlers
if (closeAddNotePopupBtn) {
  closeAddNotePopupBtn.addEventListener("click", () => {
    addNotePopup.classList.remove("active");
    noteTitleInput.value = "";
    addNoteTextarea.value = "";
  });
}

if (addNotePopup) {
  addNotePopup.addEventListener("click", (event) => {
    if (event.target === addNotePopup) {
      addNotePopup.classList.remove("active");
      noteTitleInput.value = "";
      addNoteTextarea.value = "";
    }
  });
}

if (cancelAddNoteBtn) {
  cancelAddNoteBtn.addEventListener("click", () => {
    addNotePopup.classList.remove("active");
    noteTitleInput.value = "";
    addNoteTextarea.value = "";
  });
}

if (saveAddNoteBtn) {
  saveAddNoteBtn.addEventListener("click", () => {
    const title = noteTitleInput.value.trim();
    const content = addNoteTextarea.value.trim();
    
    if (content === "") {
      return;
    }
    
    const noteData = { title, content, isFavorite: false };
    const noteDiv = createNoteElement(noteData);
    notesContainer.appendChild(noteDiv);
    notesContainer.style.display = "block";
    noteDiv.scrollIntoView({ block: "start", behavior: "smooth" });
    
    saveNotes();
    addNotePopup.classList.remove("active");
    noteTitleInput.value = "";
    addNoteTextarea.value = "";
  });
}

function loadNotes() {
  const savedNotes = localStorage.getItem("notes");
  if (savedNotes) {
    try {
      const notesArray = JSON.parse(savedNotes);
      notesArray.forEach(noteData => {
        // Manejar tanto formato antiguo (string) como nuevo (objeto)
        const data = typeof noteData === "string" ? { title: "", content: noteData, isFavorite: false } : { ...noteData, isFavorite: noteData.isFavorite || false };
        const noteDiv = createNoteElement(data);
        notesContainer.appendChild(noteDiv);
      });
    } catch (e) {
      console.error("Error al cargar notas:", e);
    }
  }
}

function filterNotes() {
  const noteElements = notesContainer.querySelectorAll(".note-item");
  
  noteElements.forEach(noteElement => {
    if (showingFavoritesOnly) {
      if (noteElement.noteData.isFavorite) {
        noteElement.style.display = "";
      } else {
        noteElement.style.display = "none";
      }
    } else {
      noteElement.style.display = "";
    }
  });
}


function saveNotes() {
  const noteElements = notesContainer.querySelectorAll(".note-item");
  const notesArray = Array.from(noteElements).map(el => el.noteData);
  localStorage.setItem("notes", JSON.stringify(notesArray));
}

addNoteBtn.addEventListener("click", () => {
  addNotePopup.classList.add("active");
  noteTitleInput.focus();
});

function createNoteElement(noteData) {
  const noteDiv = document.createElement("div");
  noteDiv.className = "note-item";
  noteDiv.noteData = noteData;
  
  const noteContent = document.createElement("div");
  noteContent.className = "note-content";
  
  if (noteData.title) {
    const titleElement = document.createElement("div");
    titleElement.className = "note-title";
    titleElement.textContent = noteData.title;
    noteContent.appendChild(titleElement);
    
    const contentElement = document.createElement("div");
    contentElement.className = "note-text";
    contentElement.textContent = noteData.content;
    noteContent.appendChild(contentElement);
  } else {
    noteContent.textContent = noteData.content;
  }
  
  noteContent.addEventListener("click", () => {
    openNotePopup(noteData, noteDiv);
  });
  
  const buttonsContainer = document.createElement("div");
  buttonsContainer.className = "note-buttons";
  
  const favoriteBtn = document.createElement("button");
  favoriteBtn.className = "favorite-note-item-btn";
  if (noteData.isFavorite) {
    favoriteBtn.classList.add("active");
  }
  const favoriteImg = document.createElement("img");
  favoriteImg.src = "styles/images/bookmark.png";
  favoriteImg.alt = "Favorito";
  favoriteBtn.appendChild(favoriteImg);
  favoriteBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    noteData.isFavorite = !noteData.isFavorite;
    favoriteBtn.classList.toggle("active");
    
    // Si el popup está abierto con esta nota, actualizar el botón del popup
    if (currentEditingNoteElement === noteDiv && favoritePopupNoteBtn) {
      if (noteData.isFavorite) {
        favoritePopupNoteBtn.classList.add("active");
      } else {
        favoritePopupNoteBtn.classList.remove("active");
      }
    }
    
    saveNotes();
  });
  
  const deleteBtn = document.createElement("button");
  deleteBtn.className = "delete-note-btn";
  deleteBtn.textContent = "✕";
  deleteBtn.addEventListener("click", () => {
    noteDiv.remove();
    saveNotes();
  });
  
  noteDiv.appendChild(noteContent);
  buttonsContainer.appendChild(favoriteBtn);
  buttonsContainer.appendChild(deleteBtn);
  noteDiv.appendChild(buttonsContainer);
  return noteDiv;
}

loadNotes();
