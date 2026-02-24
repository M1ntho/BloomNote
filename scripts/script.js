const themeLink = document.getElementById("theme-link");
const themeSelect = document.getElementById("theme-select");

const themeOptions = [
  { name: "green", label: "Verde", href: "styles/style.css" },
  { name: "pink", label: "Rosa", href: "styles/style-pink.css" },
  { name: "brown", label: "Marron", href: "styles/style-brown.css" }
];

function applyTheme(themeName) {
  const theme = themeOptions.find((item) => item.name === themeName) || themeOptions[0];
  themeLink.setAttribute("href", theme.href);
  if (themeSelect) {
    themeSelect.value = theme.name;
  }
  localStorage.setItem("theme", theme.name);
}

if (themeSelect && themeLink) {
  const savedTheme = themeOptions[0].name;
  applyTheme(savedTheme);
  themeSelect.addEventListener("change", (event) => {
    applyTheme(event.target.value);
  });
}

document.getElementById("minimize-btn").addEventListener("click", () => {
  window.electronAPI.minimizeWindow();
});

document.getElementById("close-btn").addEventListener("click", () => {
  window.electronAPI.closeWindow();
});

const addNoteBtn = document.getElementById("add-note-btn");
const noteInputArea = document.getElementById("note-input-area");
const noteInput = document.getElementById("note-input");
const saveNoteBtn = document.getElementById("save-note-btn");
const notesContainer = document.getElementById("notes-container");

let editingNoteDiv = null;


function loadNotes() {
  const savedNotes = localStorage.getItem("notes");
  if (savedNotes) {
    try {
      const notesArray = JSON.parse(savedNotes);
      notesArray.forEach(noteText => {
        const noteDiv = createNoteElement(noteText);
        notesContainer.appendChild(noteDiv);
      });
    } catch (e) {
      console.error("Error al cargar notas:", e);
    }
  }
}


function saveNotes() {
  const noteElements = notesContainer.querySelectorAll(".note-content");
  const notesArray = Array.from(noteElements).map(el => el.textContent);
  localStorage.setItem("notes", JSON.stringify(notesArray));
}

addNoteBtn.addEventListener("click", () => {
  editingNoteDiv = null;
  noteInputArea.style.display = "block";
  noteInput.value = "";
  noteInput.focus();
});

function createNoteElement(noteText) {
  const noteDiv = document.createElement("div");
  noteDiv.className = "note-item";
  
  const noteContent = document.createElement("div");
  noteContent.className = "note-content";
  noteContent.textContent = noteText;
  noteContent.addEventListener("click", () => {
    editingNoteDiv = noteDiv;
    noteInputArea.style.display = "block";
    noteInput.value = noteText;
    noteInput.focus();
  });
  
  const buttonsContainer = document.createElement("div");
  buttonsContainer.className = "note-buttons";
  
  const editBtn = document.createElement("button");
  editBtn.className = "edit-note-btn";
  editBtn.textContent = "✎";
  editBtn.addEventListener("click", () => {
    editingNoteDiv = noteDiv;
    noteInputArea.style.display = "block";
    noteInput.value = noteText;
    noteInput.focus();
  });
  
  const deleteBtn = document.createElement("button");
  deleteBtn.className = "delete-note-btn";
  deleteBtn.textContent = "✕";
  deleteBtn.addEventListener("click", () => {
    noteDiv.remove();
    saveNotes(); // Guardar después de eliminar
    if (editingNoteDiv === noteDiv) {
      editingNoteDiv = null;
      noteInputArea.style.display = "none";
      noteInput.value = "";
    }
  });
  
  noteDiv.appendChild(noteContent);
  buttonsContainer.appendChild(editBtn);
  buttonsContainer.appendChild(deleteBtn);
  noteDiv.appendChild(buttonsContainer);
  return noteDiv;
}

saveNoteBtn.addEventListener("click", () => {
  const noteText = noteInput.value.trim();
  
  if (noteText === "") {
    return;
  }
  
  if (editingNoteDiv) {
    const noteContent = editingNoteDiv.querySelector(".note-content");
    noteContent.textContent = noteText;
    editingNoteDiv = null;
  } else {
    const noteDiv = createNoteElement(noteText);
    notesContainer.appendChild(noteDiv);
  }
  
  saveNotes(); 
  noteInputArea.style.display = "none";
  noteInput.value = "";
});


loadNotes();
