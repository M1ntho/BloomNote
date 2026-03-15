const themeLink = document.getElementById("theme-link");
const themeButtons = document.querySelectorAll(".theme-option");
const darkModeToggle = document.getElementById("dark-mode-toggle");

const DARK_MODE_STORAGE_KEY = "isDarkModeEnabled";

const themeOptions = [
  { name: "green", label: "Verde", href: "styles/css/style.css" },
  { name: "blue", label: "Azul", href: "styles/css/style-blue.css" },
  { name: "pink", label: "Rosa", href: "styles/css/style-pink.css" },
  { name: "brown", label: "Marron", href: "styles/css/style-brown.css" },
  { name: "purple", label: "Morado", href: "styles/css/style-purple.css" }
];

function applyTheme(themeName, { persistToSpace = false } = {}) {
  const theme = themeOptions.find((item) => item.name === themeName) || themeOptions[0];
  themeLink.setAttribute("href", theme.href);

  themeButtons.forEach((button) => {
    const isActive = button.dataset.theme === theme.name;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  if (persistToSpace) {
    const activeSpace = getActiveSpace();
    if (activeSpace) {
      activeSpace.theme = theme.name;
      persistSpaces();
    }
  }
}

function applyDarkMode(isEnabled, { persist = false } = {}) {
  document.body.classList.toggle("dark-mode", Boolean(isEnabled));
  if (darkModeToggle) {
    darkModeToggle.checked = Boolean(isEnabled);
    darkModeToggle.setAttribute("aria-checked", String(Boolean(isEnabled)));
  }

  if (persist) {
    localStorage.setItem(DARK_MODE_STORAGE_KEY, String(Boolean(isEnabled)));
  }
}

if (themeLink) {
  applyTheme(themeOptions[0].name);

  themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      applyTheme(button.dataset.theme, { persistToSpace: true });
      if (canvasThemePanel) {
        canvasThemePanel.classList.add("hidden");
      }
    });
  });
}

if (darkModeToggle) {
  const storedDarkMode = localStorage.getItem(DARK_MODE_STORAGE_KEY) === "true";
  applyDarkMode(storedDarkMode);

  darkModeToggle.addEventListener("change", () => {
    applyDarkMode(darkModeToggle.checked, { persist: true });
  });
}

const settingsBtn = document.getElementById("settings-btn");
const appSettingsPanel = document.getElementById("app-settings-panel");

if (settingsBtn && appSettingsPanel) {
  settingsBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    appSettingsPanel.classList.toggle("hidden");
  });

  document.addEventListener("click", (e) => {
    if (!appSettingsPanel.classList.contains("hidden") &&
        !appSettingsPanel.contains(e.target) &&
        e.target !== settingsBtn) {
      appSettingsPanel.classList.add("hidden");
    }
  });
}

document.getElementById("minimize-btn").addEventListener("click", () => {
  window.electronAPI.minimizeWindow();
});

document.getElementById("close-btn").addEventListener("click", () => {
  window.electronAPI.closeWindow();
});

const addNoteBtn = document.getElementById("add-note-btn");
const addImageBtn = document.getElementById("add-image-btn");
const canvasImageInput = document.getElementById("canvas-image-input");
const addSpaceBtn = document.getElementById("add-space-btn");
const spacesList = document.getElementById("spaces-list");
const notesContainer = document.getElementById("notes-container");
const canvasImagesContainer = document.getElementById("canvas-images-container");
const notePopup = document.getElementById("note-popup");
const notePopupView = document.getElementById("note-popup-view");
const favoritePopupNoteBtn = document.getElementById("favorite-popup-note-btn");
const deletePopupNoteBtn = document.getElementById("delete-popup-note-btn");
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
const notePopupFormatToolbar = document.getElementById("note-popup-format-toolbar");
const canvasViewport = document.getElementById("canvas-viewport");
const workspaceCanvas = document.getElementById("workspace-canvas");
const canvasResizeHandle = document.getElementById("canvas-resize-handle");
const canvasTrashBtn = document.getElementById("canvas-trash-btn");
const canvasThemeBtn = document.getElementById("canvas-theme-btn");
const canvasThemePanel = document.getElementById("canvas-theme-panel");
const emptySpaceState = document.getElementById("empty-space-state");
const emptyAddSpaceBtn = document.getElementById("empty-add-space-btn");
const mainContentFooter = document.getElementById("main-content-footer");

const SPACES_STORAGE_KEY = "spaces";
const ACTIVE_SPACE_STORAGE_KEY = "activeSpaceId";

// ── Formato de texto ────────────────────────────────────────────────────────
function setupFormatToolbar(toolbarEl, editorEl) {
  if (!toolbarEl || !editorEl) return;

  let savedRange = null;

  function saveCurrentSelection() {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedRange = sel.getRangeAt(0).cloneRange();
    }
  }

  function restoreSavedSelection() {
    if (!savedRange) return;
    editorEl.focus();
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(savedRange);
  }

  // Botones de formato
  toolbarEl.querySelectorAll(".format-btn").forEach(btn => {
    btn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      editorEl.focus();
      document.execCommand(btn.dataset.command, false, null);
      updateFormatButtonStates(toolbarEl);
    });
  });

  editorEl.addEventListener("keyup", () => { saveCurrentSelection(); updateFormatButtonStates(toolbarEl); });
  editorEl.addEventListener("mouseup", () => { saveCurrentSelection(); updateFormatButtonStates(toolbarEl); });

  // Selector de tipo de letra
  const fontFamilySelect = toolbarEl.querySelector(".font-family-select");
  if (fontFamilySelect) {
    fontFamilySelect.addEventListener("mousedown", saveCurrentSelection);
    fontFamilySelect.addEventListener("change", () => {
      restoreSavedSelection();
      document.execCommand("styleWithCSS", false, true);
      document.execCommand("fontName", false, fontFamilySelect.value);
      editorEl.focus();
    });
  }

  // Selector de tamaño
  const fontSizeSelect = toolbarEl.querySelector(".font-size-select");
  if (fontSizeSelect) {
    fontSizeSelect.addEventListener("mousedown", saveCurrentSelection);
    fontSizeSelect.addEventListener("change", () => {
      restoreSavedSelection();
      applyFontSize(fontSizeSelect.value, editorEl);
      editorEl.focus();
    });
  }

}

function applyFontSize(size, editorEl) {
  // Usa tamaño 7 como marcador y luego lo reemplaza con spans con px real
  document.execCommand("fontSize", false, "7");
  editorEl.querySelectorAll('font[size="7"]').forEach(el => {
    const span = document.createElement("span");
    span.style.fontSize = size;
    while (el.firstChild) span.appendChild(el.firstChild);
    el.parentNode.replaceChild(span, el);
  });
}

function updateFormatButtonStates(toolbarEl) {
  const commands = { bold: "bold", italic: "italic", underline: "underline", strikeThrough: "strikeThrough" };
  toolbarEl.querySelectorAll(".format-btn").forEach(btn => {
    const cmd = btn.dataset.command;
    if (commands[cmd]) {
      btn.classList.toggle("active", document.queryCommandState(cmd));
    }
  });
}

// Inicializar toolbars
setupFormatToolbar(document.getElementById("add-note-format-toolbar"), addNoteTextarea);
setupFormatToolbar(notePopupFormatToolbar, notePopupContent);

function createEmptyNoteAtViewportCenter() {
  if (!getActiveSpace()) return;

  const center = getViewportCenterInCanvasCoords();
  const defaultSize = 260;
  const noteData = {
    title: "",
    content: "",
    isFavorite: false,
    x: center.x - defaultSize / 2,
    y: center.y - defaultSize / 2,
    width: defaultSize,
    height: defaultSize
  };

  const noteDiv = createNoteElement(noteData);
  notesContainer.appendChild(noteDiv);
  notesContainer.style.display = "block";
  saveNotes();
  enterInlineEditMode(noteDiv);
}

function getDefaultCanvasImageData(src, alt, width, height) {
  const center = getViewportCenterInCanvasCoords();
  const defaultWidth = clamp(width || 280, 180, 420);
  const ratio = width && height ? height / width : 1;
  const defaultHeight = clamp(defaultWidth * ratio, 140, 420);

  return {
    src,
    alt: alt || "Imagen",
    x: center.x - defaultWidth / 2,
    y: center.y - defaultHeight / 2,
    width: defaultWidth,
    height: defaultHeight,
    zIndex: null
  };
}

let spaces = [];
let currentSpaceId = null;

function createDefaultCanvasSnapshot() {
  return {
    scale: 1,
    x: null,
    y: null,
    width: 5000,
    height: 3400
  };
}

function getActiveSpace() {
  return spaces.find((space) => space.id === currentSpaceId) || null;
}

function persistSpaces() {
  localStorage.setItem(SPACES_STORAGE_KEY, JSON.stringify(spaces));
  if (currentSpaceId) {
    localStorage.setItem(ACTIVE_SPACE_STORAGE_KEY, currentSpaceId);
  } else {
    localStorage.removeItem(ACTIVE_SPACE_STORAGE_KEY);
  }
}

function serializeRenderedNotes() {
  const noteElements = notesContainer.querySelectorAll(".note-item");
  return Array.from(noteElements).map((el) => el.noteData);
}

function serializeRenderedImages() {
  const imageElements = canvasImagesContainer ? canvasImagesContainer.querySelectorAll(".canvas-image-item") : [];
  return Array.from(imageElements).map((el) => el.imageData);
}

function saveCurrentSpaceState() {
  const activeSpace = getActiveSpace();
  if (!activeSpace) return;

  activeSpace.notes = serializeRenderedNotes();
  activeSpace.images = serializeRenderedImages();
  activeSpace.canvas = {
    scale: canvasState.scale,
    x: canvasState.x,
    y: canvasState.y,
    width: canvasState.width,
    height: canvasState.height
  };
  persistSpaces();
}

function clearRenderedNotes() {
  notesContainer.innerHTML = "";
  if (canvasImagesContainer) {
    canvasImagesContainer.innerHTML = "";
  }
  currentEditingNoteElement = null;
  highestNoteZIndex = 1;
}

function renderSpacesList() {
  if (!spacesList) return;

  spacesList.innerHTML = "";

  spaces.forEach((space) => {
    const spaceRow = document.createElement("div");
    spaceRow.className = "space-list-row";

    const spaceButton = document.createElement("button");
    spaceButton.type = "button";
    spaceButton.className = "space-list-item";
    if (space.id === currentSpaceId) {
      spaceButton.classList.add("active");
    }
    spaceButton.textContent = space.name;
    spaceButton.addEventListener("click", () => {
      switchToSpace(space.id);
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "space-delete-btn";
    deleteButton.setAttribute("aria-label", `Eliminar ${space.name}`);
    deleteButton.innerHTML = '<img src="styles/images/delete.png" alt="">';
    deleteButton.addEventListener("click", (event) => {
      event.stopPropagation();
      deleteSpace(space.id);
    });

    spaceRow.appendChild(spaceButton);
    spaceRow.appendChild(deleteButton);
    spacesList.appendChild(spaceRow);
  });
}

function deleteSpace(spaceId) {
  const spaceIndex = spaces.findIndex((space) => space.id === spaceId);
  if (spaceIndex === -1) return;

  const isDeletingActiveSpace = currentSpaceId === spaceId;
  spaces.splice(spaceIndex, 1);

  if (spaces.length === 0) {
    currentSpaceId = null;
  } else if (isDeletingActiveSpace) {
    const nextSpace = spaces[Math.max(0, spaceIndex - 1)] || spaces[0];
    currentSpaceId = nextSpace.id;
  }

  renderSpacesList();
  renderActiveSpace();
  persistSpaces();
}

function setWorkspaceVisibility(hasActiveSpace) {
  if (canvasViewport) {
    canvasViewport.classList.toggle("hidden", !hasActiveSpace);
  }
  if (mainContentFooter) {
    mainContentFooter.classList.toggle("hidden", !hasActiveSpace);
  }
  if (canvasTrashBtn) {
    canvasTrashBtn.classList.toggle("hidden", !hasActiveSpace);
  }
  if (canvasThemeBtn) {
    canvasThemeBtn.classList.toggle("hidden", !hasActiveSpace);
  }
  if (canvasThemePanel) {
    canvasThemePanel.classList.add("hidden");
  }
  if (emptySpaceState) {
    emptySpaceState.classList.toggle("hidden", hasActiveSpace);
  }
}

function isPointerOverTrashButton(clientX, clientY) {
  if (!canvasTrashBtn || canvasTrashBtn.classList.contains("hidden")) return false;
  const rect = canvasTrashBtn.getBoundingClientRect();
  return clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
}

function updateTrashHoverState(clientX, clientY) {
  if (!canvasTrashBtn) return;
  const draggingSomething = noteDragState.active || imageDragState.active;
  canvasTrashBtn.classList.toggle("active-drop", draggingSomething && isPointerOverTrashButton(clientX, clientY));
}

function applySpaceCanvasState(space) {
  const snapshot = space?.canvas || createDefaultCanvasSnapshot();
  canvasState.scale = Number.isFinite(snapshot.scale) ? snapshot.scale : 1;
  canvasState.width = Number.isFinite(snapshot.width) ? snapshot.width : 5000;
  canvasState.height = Number.isFinite(snapshot.height) ? snapshot.height : 3400;

  if (Number.isFinite(snapshot.x) && Number.isFinite(snapshot.y)) {
    canvasState.x = snapshot.x;
    canvasState.y = snapshot.y;
  } else {
    centerCanvasInViewport();
  }

  updateCanvasTransform();
}

function renderActiveSpace() {
  const activeSpace = getActiveSpace();

  clearRenderedNotes();

  if (!activeSpace) {
    applyTheme(themeOptions[0].name);
    setWorkspaceVisibility(false);
    return;
  }

  applyTheme(activeSpace.theme || themeOptions[0].name);
  setWorkspaceVisibility(true);
  applySpaceCanvasState(activeSpace);

  (activeSpace.notes || []).forEach((noteData, index) => {
    const data = typeof noteData === "string"
      ? { title: "", content: noteData, isFavorite: false, x: 32 + (index % 4) * 36, y: 24 + index * 28, width: 260, height: 260 }
      : {
          ...noteData,
          isFavorite: noteData.isFavorite || false,
          x: Number.isFinite(noteData.x) ? noteData.x : 32 + (index % 4) * 36,
          y: Number.isFinite(noteData.y) ? noteData.y : 24 + index * 28,
          width: Number.isFinite(noteData.width) ? noteData.width : 260,
          height: Number.isFinite(noteData.height) ? noteData.height : 260
        };
    const noteDiv = createNoteElement(data);
    notesContainer.appendChild(noteDiv);
  });

  (activeSpace.images || []).forEach((imageData) => {
    const imageEl = createCanvasImageElement(imageData);
    canvasImagesContainer.appendChild(imageEl);
  });
}

function switchToSpace(spaceId) {
  if (currentSpaceId === spaceId) return;
  saveCurrentSpaceState();
  currentSpaceId = spaceId;
  renderSpacesList();
  renderActiveSpace();
  persistSpaces();
}

function createSpace() {
  saveCurrentSpaceState();
  const inheritedTheme = getActiveSpace()?.theme || themeOptions[0].name;
  const nextNumber = spaces.length + 1;
  const newSpace = {
    id: `space-${Date.now()}`,
    name: `Espacio ${nextNumber}`,
    notes: [],
    images: [],
    canvas: createDefaultCanvasSnapshot(),
    theme: inheritedTheme
  };

  spaces.push(newSpace);
  currentSpaceId = newSpace.id;
  renderSpacesList();
  renderActiveSpace();
  persistSpaces();
}

function loadSpaces() {
  const savedSpaces = localStorage.getItem(SPACES_STORAGE_KEY);
  const legacyNotes = localStorage.getItem("notes");
  const legacyTheme = localStorage.getItem("theme") || themeOptions[0].name;

  if (savedSpaces) {
    try {
      const parsedSpaces = JSON.parse(savedSpaces);
      spaces = Array.isArray(parsedSpaces)
        ? parsedSpaces.map((space) => ({
            ...space,
            theme: space.theme || legacyTheme
          }))
        : [];
    } catch (error) {
      console.error("Error al cargar espacios:", error);
      spaces = [];
    }
  } else if (legacyNotes) {
    try {
      const parsedLegacyNotes = JSON.parse(legacyNotes);
      spaces = [{
        id: `space-${Date.now()}`,
        name: "Espacio 1",
        notes: Array.isArray(parsedLegacyNotes) ? parsedLegacyNotes : [],
        images: [],
        canvas: createDefaultCanvasSnapshot(),
        theme: legacyTheme
      }];
      localStorage.removeItem("notes");
    } catch (error) {
      console.error("Error al migrar notas antiguas:", error);
      spaces = [];
    }
  }

  const savedActiveSpaceId = localStorage.getItem(ACTIVE_SPACE_STORAGE_KEY);
  if (savedActiveSpaceId && spaces.some((space) => space.id === savedActiveSpaceId)) {
    currentSpaceId = savedActiveSpaceId;
  } else {
    currentSpaceId = spaces[0]?.id || null;
  }

  renderSpacesList();
  renderActiveSpace();
  persistSpaces();
}

if (canvasThemeBtn && canvasThemePanel) {
  canvasThemeBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    if (!getActiveSpace()) return;
    canvasThemePanel.classList.toggle("hidden");
  });

  canvasThemePanel.addEventListener("click", (event) => {
    event.stopPropagation();
  });

  document.addEventListener("mousedown", (event) => {
    if (canvasThemePanel.classList.contains("hidden")) return;
    if (canvasThemePanel.contains(event.target)) return;
    if (canvasThemeBtn.contains(event.target)) return;
    canvasThemePanel.classList.add("hidden");
  });
}

let editingNoteDiv = null;
let currentEditingNoteElement = null;
let isEditMode = false;
let draggedNoteElement = null;
let highestNoteZIndex = 1;
let draggedCanvasImageElement = null;

const noteDragState = {
  active: false,
  noteEl: null,
  startClientX: 0,
  startClientY: 0,
  startX: 0,
  startY: 0,
  moved: false
};

const noteResizeState = {
  active: false,
  noteEl: null,
  startClientX: 0,
  startClientY: 0,
  startX: 0,
  startY: 0,
  startWidth: 0,
  startHeight: 0,
  direction: null,
  moved: false
};

const imageDragState = {
  active: false,
  imageEl: null,
  startClientX: 0,
  startClientY: 0,
  startX: 0,
  startY: 0,
  moved: false
};

const imageResizeState = {
  active: false,
  imageEl: null,
  startClientX: 0,
  startClientY: 0,
  startX: 0,
  startY: 0,
  startWidth: 0,
  startHeight: 0,
  direction: null,
  moved: false
};

const canvasState = {
  scale: 1,
  x: 0,
  y: 0,
  minScale: 0.25,
  maxScale: 3.2,
  width: 5000,
  height: 3400,
  panning: false,
  resizing: false,
  panStartX: 0,
  panStartY: 0,
  resizeStartX: 0,
  resizeStartY: 0,
  resizeStartWidth: 5000,
  resizeStartHeight: 3400,
  spacePressed: false
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function updateCanvasTransform() {
  if (!workspaceCanvas) return;
  workspaceCanvas.style.transform = `translate(${canvasState.x}px, ${canvasState.y}px) scale(${canvasState.scale})`;
  workspaceCanvas.style.setProperty("--canvas-width", `${canvasState.width}px`);
  workspaceCanvas.style.setProperty("--canvas-height", `${canvasState.height}px`);
}

function centerCanvasInViewport() {
  if (!canvasViewport) return;
  const rect = canvasViewport.getBoundingClientRect();
  canvasState.x = (rect.width - canvasState.width * canvasState.scale) / 2;
  canvasState.y = (rect.height - canvasState.height * canvasState.scale) / 2;
}

function getViewportCenterInCanvasCoords() {
  if (!canvasViewport) {
    return { x: canvasState.width / 2, y: canvasState.height / 2 };
  }

  const rect = canvasViewport.getBoundingClientRect();
  const viewCenterX = rect.width / 2;
  const viewCenterY = rect.height / 2;

  return {
    x: (viewCenterX - canvasState.x) / canvasState.scale,
    y: (viewCenterY - canvasState.y) / canvasState.scale
  };
}

function setupCanvasInteractions() {
  if (!canvasViewport || !workspaceCanvas || !canvasResizeHandle) return;

  updateCanvasTransform();

  // Permite usar clic derecho + arrastre para panear sin abrir el menú contextual.
  canvasViewport.addEventListener("contextmenu", (event) => {
    event.preventDefault();
  });

  canvasViewport.addEventListener("wheel", (event) => {
    if (!getActiveSpace()) return;

    event.preventDefault();

    const rect = canvasViewport.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    const worldX = (mouseX - canvasState.x) / canvasState.scale;
    const worldY = (mouseY - canvasState.y) / canvasState.scale;

    const zoomFactor = Math.exp(-event.deltaY * 0.0012);
    const newScale = clamp(canvasState.scale * zoomFactor, canvasState.minScale, canvasState.maxScale);

    canvasState.scale = newScale;
    canvasState.x = mouseX - worldX * newScale;
    canvasState.y = mouseY - worldY * newScale;
    updateCanvasTransform();
    saveCurrentSpaceState();
  }, { passive: false });

  document.addEventListener("keydown", (event) => {
    if (event.code === "Space") {
      canvasState.spacePressed = true;
      canvasViewport.classList.add("panning");
    }
  });

  document.addEventListener("keyup", (event) => {
    if (event.code === "Space") {
      canvasState.spacePressed = false;
      if (!canvasState.panning) {
        canvasViewport.classList.remove("panning");
      }
    }
  });

  canvasViewport.addEventListener("mousedown", (event) => {
    const interactiveTarget = event.target.closest("button, input, select, textarea, [contenteditable='true'], .note-item");
    const allowLeftPan = event.button === 0 && (canvasState.spacePressed || !interactiveTarget);
    const allowMiddlePan = event.button === 1;
    const allowRightPan = event.button === 2;

    if (!allowLeftPan && !allowMiddlePan && !allowRightPan) return;

    event.preventDefault();
    canvasState.panning = true;
    canvasState.panStartX = event.clientX;
    canvasState.panStartY = event.clientY;
    canvasViewport.classList.add("panning");
  });

  canvasResizeHandle.addEventListener("mousedown", (event) => {
    event.preventDefault();
    event.stopPropagation();

    canvasState.resizing = true;
    canvasState.resizeStartX = event.clientX;
    canvasState.resizeStartY = event.clientY;
    canvasState.resizeStartWidth = canvasState.width;
    canvasState.resizeStartHeight = canvasState.height;
  });

  window.addEventListener("mousemove", (event) => {
    if (imageResizeState.active && imageResizeState.imageEl) {
      const dx = (event.clientX - imageResizeState.startClientX) / canvasState.scale;
      const dy = (event.clientY - imageResizeState.startClientY) / canvasState.scale;
      const direction = imageResizeState.direction || "se";
      const startX = imageResizeState.startX;
      const startY = imageResizeState.startY;
      const startWidth = imageResizeState.startWidth;
      const startHeight = imageResizeState.startHeight;
      const rightEdge = startX + startWidth;
      const bottomEdge = startY + startHeight;
      let nextX = startX;
      let nextY = startY;
      let nextWidth = startWidth;
      let nextHeight = startHeight;

      if (!imageResizeState.moved && Math.hypot(dx, dy) > 2) {
        imageResizeState.moved = true;
      }

      if (direction.includes("e")) nextWidth = clamp(startWidth + dx, 140, Math.max(140, canvasState.width - startX));
      if (direction.includes("s")) nextHeight = clamp(startHeight + dy, 140, Math.max(140, canvasState.height - startY));
      if (direction.includes("w")) {
        nextX = clamp(startX + dx, 0, rightEdge - 140);
        nextWidth = rightEdge - nextX;
      }
      if (direction.includes("n")) {
        nextY = clamp(startY + dy, 0, bottomEdge - 140);
        nextHeight = bottomEdge - nextY;
      }

      applyCanvasImageRect(imageResizeState.imageEl, nextX, nextY, nextWidth, nextHeight);
      return;
    }

    if (imageDragState.active && imageDragState.imageEl) {
      const dx = (event.clientX - imageDragState.startClientX) / canvasState.scale;
      const dy = (event.clientY - imageDragState.startClientY) / canvasState.scale;

      if (!imageDragState.moved && Math.hypot(dx, dy) > 2) {
        imageDragState.moved = true;
      }

      setCanvasImagePosition(imageDragState.imageEl, imageDragState.startX + dx, imageDragState.startY + dy);
      updateTrashHoverState(event.clientX, event.clientY);
      return;
    }

    if (noteResizeState.active && noteResizeState.noteEl) {
      const dx = (event.clientX - noteResizeState.startClientX) / canvasState.scale;
      const dy = (event.clientY - noteResizeState.startClientY) / canvasState.scale;
      const direction = noteResizeState.direction || "se";

      const startX = noteResizeState.startX;
      const startY = noteResizeState.startY;
      const startWidth = noteResizeState.startWidth;
      const startHeight = noteResizeState.startHeight;

      const rightEdge = startX + startWidth;
      const bottomEdge = startY + startHeight;

      let nextX = startX;
      let nextY = startY;
      let nextWidth = startWidth;
      let nextHeight = startHeight;

      if (!noteResizeState.moved && Math.hypot(dx, dy) > 2) {
        noteResizeState.moved = true;
      }

      if (direction.includes("e")) {
        nextWidth = clamp(startWidth + dx, 180, Math.max(180, canvasState.width - startX));
      }

      if (direction.includes("s")) {
        nextHeight = clamp(startHeight + dy, 180, Math.max(180, canvasState.height - startY));
      }

      if (direction.includes("w")) {
        nextX = clamp(startX + dx, 0, rightEdge - 180);
        nextWidth = rightEdge - nextX;
      }

      if (direction.includes("n")) {
        nextY = clamp(startY + dy, 0, bottomEdge - 180);
        nextHeight = bottomEdge - nextY;
      }

      applyNoteRect(noteResizeState.noteEl, nextX, nextY, nextWidth, nextHeight);
      return;
    }

    if (noteDragState.active && noteDragState.noteEl) {
      const dx = (event.clientX - noteDragState.startClientX) / canvasState.scale;
      const dy = (event.clientY - noteDragState.startClientY) / canvasState.scale;

      if (!noteDragState.moved && Math.hypot(dx, dy) > 2) {
        noteDragState.moved = true;
      }

      setNotePosition(noteDragState.noteEl, noteDragState.startX + dx, noteDragState.startY + dy);
      updateTrashHoverState(event.clientX, event.clientY);
      return;
    }

    if (canvasState.panning) {
      const dx = event.clientX - canvasState.panStartX;
      const dy = event.clientY - canvasState.panStartY;
      canvasState.panStartX = event.clientX;
      canvasState.panStartY = event.clientY;
      canvasState.x += dx;
      canvasState.y += dy;
      updateCanvasTransform();
      return;
    }

    if (canvasState.resizing) {
      const dx = (event.clientX - canvasState.resizeStartX) / canvasState.scale;
      const dy = (event.clientY - canvasState.resizeStartY) / canvasState.scale;
      canvasState.width = clamp(canvasState.resizeStartWidth + dx, 1400, 12000);
      canvasState.height = clamp(canvasState.resizeStartHeight + dy, 1000, 12000);
      updateCanvasTransform();
    }
  });

  window.addEventListener("mouseup", (event) => {
    const droppedOnTrash = isPointerOverTrashButton(event.clientX, event.clientY);

    if (imageResizeState.active && imageResizeState.imageEl && imageResizeState.moved) {
      saveCurrentSpaceState();
    }
    if (imageResizeState.imageEl) {
      imageResizeState.imageEl.style.cursor = "grab";
    }
    imageResizeState.active = false;
    imageResizeState.imageEl = null;
    imageResizeState.direction = null;

    if (imageDragState.active && imageDragState.imageEl) {
      if (droppedOnTrash) {
        imageDragState.imageEl.remove();
        saveCurrentSpaceState();
      }
      imageDragState.imageEl.classList.remove("dragging");
      if (imageDragState.moved && !droppedOnTrash) {
        saveCurrentSpaceState();
      }
    }
    imageDragState.active = false;
    imageDragState.imageEl = null;
    draggedCanvasImageElement = null;

    const shouldPersistCanvasState = canvasState.panning || canvasState.resizing;

    if (noteResizeState.active && noteResizeState.noteEl && noteResizeState.moved) {
      saveNotes();
    }

    if (noteResizeState.noteEl) {
      noteResizeState.noteEl.style.cursor = "grab";
    }

    noteResizeState.active = false;
    noteResizeState.noteEl = null;
    noteResizeState.direction = null;

    if (noteDragState.active && noteDragState.noteEl) {
      if (droppedOnTrash) {
        if (currentEditingNoteElement === noteDragState.noteEl) {
          currentEditingNoteElement = null;
        }
        noteDragState.noteEl.remove();
        saveCurrentSpaceState();
      }
      noteDragState.noteEl.classList.remove("dragging");
      if (noteDragState.moved && !droppedOnTrash) {
        saveNotes();
      }
    }
    noteDragState.active = false;
    noteDragState.noteEl = null;
    draggedNoteElement = null;

    canvasState.panning = false;
    canvasState.resizing = false;
    if (!canvasState.spacePressed) {
      canvasViewport.classList.remove("panning");
    }

    if (canvasTrashBtn) {
      canvasTrashBtn.classList.remove("active-drop");
    }

    if (shouldPersistCanvasState) {
      saveCurrentSpaceState();
    }
  });
}

function renderNoteContent(noteDiv, noteContentEl = null) {
  const noteData = noteDiv.noteData;
  const noteContent = noteContentEl || noteDiv.querySelector(".note-content");
  if (!noteContent) return;

  noteContent.innerHTML = "";

  if (noteData.title) {
    const titleElement = document.createElement("div");
    titleElement.className = "note-title";
    titleElement.textContent = noteData.title;
    noteContent.appendChild(titleElement);

    const contentElement = document.createElement("div");
    contentElement.className = "note-text";
    contentElement.innerHTML = noteData.content;
    noteContent.appendChild(contentElement);
  } else {
    noteContent.innerHTML = noteData.content;
  }
}

function setNotePosition(noteDiv, x, y) {
  const noteWidth = Number.isFinite(noteDiv.noteData.width) ? noteDiv.noteData.width : 260;
  const noteHeight = Number.isFinite(noteDiv.noteData.height) ? noteDiv.noteData.height : 260;
  const clampedX = clamp(Number.isFinite(x) ? x : 24, 0, Math.max(0, canvasState.width - noteWidth));
  const clampedY = clamp(Number.isFinite(y) ? y : 24, 0, Math.max(0, canvasState.height - noteHeight));

  noteDiv.noteData.x = clampedX;
  noteDiv.noteData.y = clampedY;
  noteDiv.style.left = `${clampedX}px`;
  noteDiv.style.top = `${clampedY}px`;
}

function setNoteSize(noteDiv, width, height) {
  const currentX = Number.isFinite(noteDiv.noteData.x) ? noteDiv.noteData.x : 24;
  const currentY = Number.isFinite(noteDiv.noteData.y) ? noteDiv.noteData.y : 24;
  const maxWidth = Math.max(180, canvasState.width - currentX);
  const maxHeight = Math.max(180, canvasState.height - currentY);

  const clampedWidth = clamp(Number.isFinite(width) ? width : 260, 180, maxWidth);
  const clampedHeight = clamp(Number.isFinite(height) ? height : 260, 180, maxHeight);

  noteDiv.noteData.width = clampedWidth;
  noteDiv.noteData.height = clampedHeight;
  noteDiv.style.width = `${clampedWidth}px`;
  noteDiv.style.height = `${clampedHeight}px`;
}

function getNoteRequiredHeight(noteDiv, isEditing) {
  const noteContent = noteDiv.querySelector(".note-content");
  const inlineEditor = noteDiv.querySelector(".note-inline-editor");
  const buttonsContainer = noteDiv.querySelector(".note-buttons");

  const verticalPadding = 20; // 10px arriba + 10px abajo
  const gap = 8;
  const buttonsHeight = buttonsContainer ? buttonsContainer.offsetHeight : 0;

  if (isEditing && inlineEditor) {
    const titleInput = noteDiv.querySelector(".note-inline-title-input");
    const contentEditor = noteDiv.querySelector(".note-inline-content-editor");
    const inlineButtons = noteDiv.querySelector(".note-inline-buttons");

    const titleHeight = titleInput ? titleInput.offsetHeight : 0;
    const contentHeight = contentEditor ? contentEditor.scrollHeight : 0;
    const actionButtonsHeight = inlineButtons ? inlineButtons.offsetHeight : 0;
    const inlineGaps = 2 * gap;

    return verticalPadding + titleHeight + contentHeight + actionButtonsHeight + inlineGaps + gap + buttonsHeight;
  }

  const contentHeight = noteContent ? noteContent.scrollHeight : 0;
  return verticalPadding + contentHeight + gap + buttonsHeight;
}

function growNoteToFitContent(noteDiv, isEditing) {
  if (!noteDiv || noteDragState.active || noteResizeState.active) return;

  const requiredHeight = Math.ceil(getNoteRequiredHeight(noteDiv, isEditing));
  const currentHeight = Number.isFinite(noteDiv.noteData.height) ? noteDiv.noteData.height : noteDiv.offsetHeight;

  if (requiredHeight > currentHeight) {
    setNoteSize(noteDiv, noteDiv.noteData.width, requiredHeight);
  }
}

function applyNoteRect(noteDiv, x, y, width, height) {
  noteDiv.noteData.x = x;
  noteDiv.noteData.y = y;
  noteDiv.noteData.width = width;
  noteDiv.noteData.height = height;
  noteDiv.style.left = `${x}px`;
  noteDiv.style.top = `${y}px`;
  noteDiv.style.width = `${width}px`;
  noteDiv.style.height = `${height}px`;
}

function getResizeDirection(noteDiv, event) {
  const rect = noteDiv.getBoundingClientRect();
  const edgeSize = 10;
  const localX = event.clientX - rect.left;
  const localY = event.clientY - rect.top;

  const nearLeft = localX <= edgeSize;
  const nearRight = rect.width - localX <= edgeSize;
  const nearTop = localY <= edgeSize;
  const nearBottom = rect.height - localY <= edgeSize;

  let direction = "";
  if (nearTop) direction += "n";
  else if (nearBottom) direction += "s";

  if (nearLeft) direction += "w";
  else if (nearRight) direction += "e";

  return direction || null;
}

function getResizeCursor(direction) {
  const cursorMap = {
    n: "ns-resize",
    s: "ns-resize",
    e: "ew-resize",
    w: "ew-resize",
    ne: "nesw-resize",
    sw: "nesw-resize",
    nw: "nwse-resize",
    se: "nwse-resize"
  };
  return cursorMap[direction] || "grab";
}

function bringNoteToFront(noteDiv) {
  highestNoteZIndex += 1;
  noteDiv.noteData.zIndex = highestNoteZIndex;
  noteDiv.style.zIndex = String(highestNoteZIndex);
}

function bringCanvasImageToFront(imageEl) {
  highestNoteZIndex += 1;
  imageEl.imageData.zIndex = highestNoteZIndex;
  imageEl.style.zIndex = String(highestNoteZIndex);
}

function setCanvasImagePosition(imageEl, x, y) {
  const imageWidth = Number.isFinite(imageEl.imageData.width) ? imageEl.imageData.width : 280;
  const imageHeight = Number.isFinite(imageEl.imageData.height) ? imageEl.imageData.height : 220;
  const clampedX = clamp(Number.isFinite(x) ? x : 24, 0, Math.max(0, canvasState.width - imageWidth));
  const clampedY = clamp(Number.isFinite(y) ? y : 24, 0, Math.max(0, canvasState.height - imageHeight));

  imageEl.imageData.x = clampedX;
  imageEl.imageData.y = clampedY;
  imageEl.style.left = `${clampedX}px`;
  imageEl.style.top = `${clampedY}px`;
}

function applyCanvasImageRect(imageEl, x, y, width, height) {
  imageEl.imageData.x = x;
  imageEl.imageData.y = y;
  imageEl.imageData.width = width;
  imageEl.imageData.height = height;
  imageEl.style.left = `${x}px`;
  imageEl.style.top = `${y}px`;
  imageEl.style.width = `${width}px`;
  imageEl.style.height = `${height}px`;
}

function createCanvasImageElement(imageData) {
  const imageEl = document.createElement("div");
  imageEl.className = "canvas-image-item";
  imageEl.imageData = {
    ...imageData,
    x: Number.isFinite(imageData.x) ? imageData.x : 24,
    y: Number.isFinite(imageData.y) ? imageData.y : 24,
    width: Number.isFinite(imageData.width) ? imageData.width : 280,
    height: Number.isFinite(imageData.height) ? imageData.height : 220,
    zIndex: Number.isFinite(imageData.zIndex) ? imageData.zIndex : null
  };

  if (Number.isFinite(imageEl.imageData.zIndex)) {
    highestNoteZIndex = Math.max(highestNoteZIndex, imageEl.imageData.zIndex);
    imageEl.style.zIndex = String(imageEl.imageData.zIndex);
  }

  const imageContent = document.createElement("img");
  imageContent.className = "canvas-image-content";
  imageContent.src = imageEl.imageData.src;
  imageContent.alt = imageEl.imageData.alt || "Imagen";
  imageContent.draggable = false;
  imageEl.appendChild(imageContent);

  imageEl.addEventListener("mousedown", (event) => {
    if (event.button !== 0) return;
    if (canvasState.spacePressed) return;
    const resizeDirection = getResizeDirection(imageEl, event);

    event.preventDefault();
    event.stopPropagation();
    bringCanvasImageToFront(imageEl);

    if (resizeDirection) {
      imageResizeState.active = true;
      imageResizeState.imageEl = imageEl;
      imageResizeState.startClientX = event.clientX;
      imageResizeState.startClientY = event.clientY;
      imageResizeState.startX = imageEl.imageData.x || 0;
      imageResizeState.startY = imageEl.imageData.y || 0;
      imageResizeState.startWidth = imageEl.imageData.width || 280;
      imageResizeState.startHeight = imageEl.imageData.height || 220;
      imageResizeState.direction = resizeDirection;
      imageResizeState.moved = false;
      imageEl.style.cursor = getResizeCursor(resizeDirection);
      return;
    }

    imageDragState.active = true;
    imageDragState.imageEl = imageEl;
    imageDragState.startClientX = event.clientX;
    imageDragState.startClientY = event.clientY;
    imageDragState.startX = imageEl.imageData.x || 0;
    imageDragState.startY = imageEl.imageData.y || 0;
    imageDragState.moved = false;
    draggedCanvasImageElement = imageEl;
    imageEl.classList.add("dragging");
  });

  imageEl.addEventListener("mousemove", (event) => {
    if (imageResizeState.active || imageDragState.active) return;
    const resizeDirection = getResizeDirection(imageEl, event);
    imageEl.style.cursor = resizeDirection ? getResizeCursor(resizeDirection) : "grab";
  });

  imageEl.addEventListener("mouseleave", () => {
    if (imageResizeState.active || imageDragState.active) return;
    imageEl.style.cursor = "grab";
  });

  applyCanvasImageRect(
    imageEl,
    imageEl.imageData.x,
    imageEl.imageData.y,
    imageEl.imageData.width,
    imageEl.imageData.height
  );

  if (!Number.isFinite(imageEl.imageData.zIndex)) {
    bringCanvasImageToFront(imageEl);
  }

  return imageEl;
}

function setupFreeNoteDrag(noteDiv) {
  if (!noteDiv) return;

  noteDiv.addEventListener("mousedown", (event) => {
    if (event.button !== 0 || noteDiv.classList.contains("is-editing")) return;
    if (canvasState.spacePressed) return;
    // Si es parte de un doble click, no iniciar drag para no bloquear la edición.
    if (event.detail > 1) return;

    const resizeDirection = getResizeDirection(noteDiv, event);
    if (resizeDirection) {
      event.preventDefault();
      event.stopPropagation();

      bringNoteToFront(noteDiv);
      noteResizeState.active = true;
      noteResizeState.noteEl = noteDiv;
      noteResizeState.startClientX = event.clientX;
      noteResizeState.startClientY = event.clientY;
      noteResizeState.startX = noteDiv.noteData.x || 0;
      noteResizeState.startY = noteDiv.noteData.y || 0;
      noteResizeState.startWidth = noteDiv.noteData.width || 260;
      noteResizeState.startHeight = noteDiv.noteData.height || 260;
      noteResizeState.direction = resizeDirection;
      noteResizeState.moved = false;
      noteDiv.style.cursor = getResizeCursor(resizeDirection);
      return;
    }

    const interactiveTarget = event.target.closest("button, input, select, textarea, [contenteditable='true']");
    if (interactiveTarget) return;

    event.preventDefault();
    event.stopPropagation();

    bringNoteToFront(noteDiv);
    noteDragState.active = true;
    noteDragState.noteEl = noteDiv;
    noteDragState.startClientX = event.clientX;
    noteDragState.startClientY = event.clientY;
    noteDragState.startX = noteDiv.noteData.x || 0;
    noteDragState.startY = noteDiv.noteData.y || 0;
    noteDragState.moved = false;
    draggedNoteElement = noteDiv;
    noteDiv.classList.add("dragging");
  });

  noteDiv.addEventListener("mousemove", (event) => {
    if (noteResizeState.active || noteDragState.active || noteDiv.classList.contains("is-editing")) return;
    const interactiveTarget = event.target.closest("button, input, select, textarea, [contenteditable='true']");
    if (interactiveTarget) return;

    const resizeDirection = getResizeDirection(noteDiv, event);
    noteDiv.style.cursor = resizeDirection ? getResizeCursor(resizeDirection) : "grab";
  });

  noteDiv.addEventListener("mouseleave", () => {
    if (noteResizeState.active || noteDragState.active) return;
    noteDiv.style.cursor = "grab";
  });
}

function exitInlineEditMode(noteDiv, saveChanges) {
  const inlineEditor = noteDiv.querySelector(".note-inline-editor");
  const noteContent = noteDiv.querySelector(".note-content");
  const titleInput = noteDiv.querySelector(".note-inline-title-input");
  const contentEditor = noteDiv.querySelector(".note-inline-content-editor");
  const outsideControls = noteDiv.querySelector(".note-edit-controls");

  if (!inlineEditor || !noteContent || !titleInput || !contentEditor) return;

  if (saveChanges) {
    const newTitle = titleInput.value.trim();
    const newContent = contentEditor.innerHTML;
    noteDiv.noteData.title = newTitle;
    noteDiv.noteData.content = newContent;
    renderNoteContent(noteDiv);
    growNoteToFitContent(noteDiv, false);
    saveNotes();
  }

  noteDiv.classList.remove("is-editing");
  inlineEditor.classList.add("hidden");
  noteContent.classList.remove("hidden");
  if (outsideControls) {
    outsideControls.classList.add("hidden");
  }

  if (currentEditingNoteElement === noteDiv) {
    currentEditingNoteElement = null;
  }

  // Asegura que no quede una referencia de arrastre vieja que bloquee re-edición.
  if (draggedNoteElement === noteDiv) {
    draggedNoteElement = null;
  }
}

function enterInlineEditMode(noteDiv) {
  if (noteDragState.active && noteDragState.noteEl === noteDiv) return;

  if (currentEditingNoteElement && currentEditingNoteElement !== noteDiv) {
    exitInlineEditMode(currentEditingNoteElement, true);
  }

  const inlineEditor = noteDiv.querySelector(".note-inline-editor");
  const noteContent = noteDiv.querySelector(".note-content");
  const titleInput = noteDiv.querySelector(".note-inline-title-input");
  const contentEditor = noteDiv.querySelector(".note-inline-content-editor");
  const outsideControls = noteDiv.querySelector(".note-edit-controls");

  if (!inlineEditor || !noteContent || !titleInput || !contentEditor) return;

  titleInput.value = noteDiv.noteData.title || "";
  contentEditor.innerHTML = noteDiv.noteData.content || "";

  noteDiv.classList.add("is-editing");
  noteContent.classList.add("hidden");
  inlineEditor.classList.remove("hidden");
  if (outsideControls) {
    outsideControls.classList.remove("hidden");
  }
  currentEditingNoteElement = noteDiv;
  growNoteToFitContent(noteDiv, true);
  titleInput.focus();
}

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
    contentElement.innerHTML = noteData.content;
    notePopupView.appendChild(contentElement);
  } else {
    notePopupView.innerHTML = noteData.content;
  }
  
  notePopupTitle.value = noteData.title || "";
  notePopupContent.innerHTML = noteData.content;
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
  notePopupFormatToolbar.classList.remove("hidden");
  notePopupContent.classList.remove("hidden");
  editPopupNoteBtn.parentElement.classList.add("hidden");
  notePopupEditButtons.classList.remove("hidden");
  notePopupTitle.focus();
}

if (closeNotePopupBtn) {
  closeNotePopupBtn.addEventListener("click", () => {
    notePopup.classList.remove("active");
    notePopupFormatToolbar.classList.add("hidden");
    currentEditingNoteElement = null;
    isEditMode = false;
  });
}

if (notePopup) {
  notePopup.addEventListener("click", (event) => {
    if (event.target === notePopup) {
      notePopup.classList.remove("active");
      notePopupFormatToolbar.classList.add("hidden");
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
    const newContent = notePopupContent.innerHTML;
    
    if (notePopupContent.textContent.trim() !== "" && currentEditingNoteElement) {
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
        contentElement.innerHTML = newContent;
        noteContent.appendChild(contentElement);
      } else {
        noteContent.innerHTML = newContent;
      }
      
      saveNotes();
    }
    notePopup.classList.remove("active");
    notePopupFormatToolbar.classList.add("hidden");
    currentEditingNoteElement = null;
    isEditMode = false;
  });
}

if (cancelPopupNoteBtn) {
  cancelPopupNoteBtn.addEventListener("click", () => {
    // Cerrar el popup sin guardar
    notePopup.classList.remove("active");
    notePopupFormatToolbar.classList.add("hidden");
    currentEditingNoteElement = null;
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

// Delete button in popup
if (deletePopupNoteBtn) {
  deletePopupNoteBtn.addEventListener("click", () => {
    if (currentEditingNoteElement) {
      currentEditingNoteElement.remove();
      saveNotes();
      notePopup.classList.remove("active");
      currentEditingNoteElement = null;
      isEditMode = false;
    }
  });
}

if (addSpaceBtn) {
  addSpaceBtn.addEventListener("click", () => {
    createSpace();
  });
}

if (emptyAddSpaceBtn) {
  emptyAddSpaceBtn.addEventListener("click", () => {
    createSpace();
  });
}

// Add note popup handlers
if (closeAddNotePopupBtn) {
  closeAddNotePopupBtn.addEventListener("click", () => {
    addNotePopup.classList.remove("active");
    noteTitleInput.value = "";
    addNoteTextarea.innerHTML = "";
  });
}

if (addNotePopup) {
  addNotePopup.addEventListener("click", (event) => {
    if (event.target === addNotePopup) {
      addNotePopup.classList.remove("active");
      noteTitleInput.value = "";
      addNoteTextarea.innerHTML = "";
    }
  });
}

if (cancelAddNoteBtn) {
  cancelAddNoteBtn.addEventListener("click", () => {
    addNotePopup.classList.remove("active");
    noteTitleInput.value = "";
    addNoteTextarea.innerHTML = "";
  });
}

if (saveAddNoteBtn) {
  saveAddNoteBtn.addEventListener("click", () => {
    const title = noteTitleInput.value.trim();
    const content = addNoteTextarea.innerHTML;
    
    if (addNoteTextarea.textContent.trim() === "") {
      return;
    }
    
    const center = getViewportCenterInCanvasCoords();
    const defaultSize = 260;
    const centeredX = center.x - defaultSize / 2;
    const centeredY = center.y - defaultSize / 2;

    const noteData = {
      title,
      content,
      isFavorite: false,
      x: centeredX,
      y: centeredY,
      width: defaultSize,
      height: defaultSize
    };
    const noteDiv = createNoteElement(noteData);
    notesContainer.appendChild(noteDiv);
    notesContainer.style.display = "block";
    noteDiv.scrollIntoView({ block: "start", behavior: "smooth" });
    
    saveNotes();
    addNotePopup.classList.remove("active");
    noteTitleInput.value = "";
    addNoteTextarea.innerHTML = "";
  });
}

function saveNotes() {
  saveCurrentSpaceState();
}

if (addNoteBtn) {
  addNoteBtn.addEventListener("click", () => {
    createEmptyNoteAtViewportCenter();
  });
}

if (addImageBtn && canvasImageInput) {
  addImageBtn.addEventListener("click", () => {
    if (!getActiveSpace()) return;
    canvasImageInput.click();
  });

  canvasImageInput.addEventListener("change", () => {
    const [file] = canvasImageInput.files || [];
    if (!file || !getActiveSpace()) return;

    const reader = new FileReader();
    reader.onload = () => {
      const probe = new Image();
      probe.onload = () => {
        const imageData = getDefaultCanvasImageData(reader.result, file.name || "Imagen", probe.width, probe.height);
        const imageEl = createCanvasImageElement(imageData);
        canvasImagesContainer.appendChild(imageEl);
        saveCurrentSpaceState();
      };
      probe.src = reader.result;
    };

    reader.readAsDataURL(file);
    canvasImageInput.value = "";
  });
}

document.addEventListener("mousedown", (event) => {
  if (!currentEditingNoteElement) return;
  if (noteDragState.active || noteResizeState.active) return;

  if (!currentEditingNoteElement.contains(event.target)) {
    exitInlineEditMode(currentEditingNoteElement, true);
  }
}, true);

function createNoteElement(noteData) {
  const noteDiv = document.createElement("div");
  noteDiv.className = "note-item";
  noteDiv.noteData = {
    ...noteData,
    x: Number.isFinite(noteData.x) ? noteData.x : 24,
    y: Number.isFinite(noteData.y) ? noteData.y : 24,
    width: Number.isFinite(noteData.width) ? noteData.width : 260,
    height: Number.isFinite(noteData.height) ? noteData.height : 260,
    zIndex: Number.isFinite(noteData.zIndex) ? noteData.zIndex : null
  };

  if (Number.isFinite(noteDiv.noteData.zIndex)) {
    highestNoteZIndex = Math.max(highestNoteZIndex, noteDiv.noteData.zIndex);
    noteDiv.style.zIndex = String(noteDiv.noteData.zIndex);
  }
  
  const noteContent = document.createElement("div");
  noteContent.className = "note-content";
  
  renderNoteContent(noteDiv, noteContent);

  noteContent.addEventListener("dblclick", () => {
    enterInlineEditMode(noteDiv);
  });

  noteDiv.addEventListener("dblclick", (event) => {
    const interactiveTarget = event.target.closest("button, input, select, textarea, [contenteditable='true']");
    if (interactiveTarget || noteDiv.classList.contains("is-editing")) return;
    enterInlineEditMode(noteDiv);
  });

  const inlineEditor = document.createElement("div");
  inlineEditor.className = "note-inline-editor hidden";

  const outsideControls = document.createElement("div");
  outsideControls.className = "format-toolbar note-edit-controls hidden";
  outsideControls.innerHTML = `
    <button type="button" class="format-btn" data-command="bold" title="Negrita"><b>B</b></button>
    <button type="button" class="format-btn" data-command="italic" title="Cursiva"><i>I</i></button>
    <button type="button" class="format-btn" data-command="underline" title="Subrayado"><u>U</u></button>
    <button type="button" class="format-btn" data-command="strikeThrough" title="Tachado"><s>S</s></button>
    <button type="button" class="format-btn" data-command="insertUnorderedList" title="Viñeta">&#8226;</button>
    <div class="toolbar-spacer"></div>
    <select class="font-family-select format-select" title="Tipo de letra">
      <option value="Inika">Inika</option>
      <option value="Arial">Arial</option>
      <option value="Georgia">Georgia</option>
      <option value="'Courier New'">Courier New</option>
      <option value="Verdana">Verdana</option>
    </select>
    <select class="font-size-select format-select" title="Tamaño">
      <option value="10px">10</option>
      <option value="12px">12</option>
      <option value="14px" selected>14</option>
      <option value="16px">16</option>
      <option value="18px">18</option>
      <option value="22px">22</option>
    </select>
  `;

  const inlineTitleInput = document.createElement("input");
  inlineTitleInput.type = "text";
  inlineTitleInput.className = "note-inline-title-input";
  inlineTitleInput.placeholder = "Titulo";

  const inlineContentEditor = document.createElement("div");
  inlineContentEditor.className = "note-inline-content-editor";
  inlineContentEditor.setAttribute("contenteditable", "true");
  inlineContentEditor.addEventListener("input", () => {
    growNoteToFitContent(noteDiv, true);
  });

  inlineTitleInput.addEventListener("input", () => {
    growNoteToFitContent(noteDiv, true);
  });
  inlineEditor.appendChild(inlineTitleInput);
  inlineEditor.appendChild(inlineContentEditor);

  const outsideFontFamilySelect = outsideControls.querySelector(".font-family-select");
  if (outsideFontFamilySelect) {
    outsideFontFamilySelect.value = localStorage.getItem("appFontFamily") || "Inika";
  }

  setupFormatToolbar(outsideControls, inlineContentEditor);
  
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

    saveNotes();
  });
  
  noteDiv.appendChild(noteContent);
  noteDiv.appendChild(outsideControls);
  noteDiv.appendChild(inlineEditor);
  buttonsContainer.appendChild(favoriteBtn);
  noteDiv.appendChild(buttonsContainer);

  setupFreeNoteDrag(noteDiv);
  setNoteSize(noteDiv, noteDiv.noteData.width, noteDiv.noteData.height);
  setNotePosition(noteDiv, noteDiv.noteData.x, noteDiv.noteData.y);
  growNoteToFitContent(noteDiv, false);
  if (!Number.isFinite(noteDiv.noteData.zIndex)) {
    bringNoteToFront(noteDiv);
  }
  return noteDiv;
}

loadSpaces();
setupCanvasInteractions();
