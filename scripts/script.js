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
const addShapeBtn = document.getElementById("add-shape-btn");
const canvasImageInput = document.getElementById("canvas-image-input");
const shapePickerPanel = document.getElementById("shape-picker-panel");
const shapePickerSearchInput = document.getElementById("shape-picker-search-input");
const shapePickerGroups = document.querySelectorAll(".shape-picker-group");
const shapePickerEmpty = document.getElementById("shape-picker-empty");
const shapeOptions = document.querySelectorAll(".shape-option");
const addSpaceBtn = document.getElementById("add-space-btn");
const spacesList = document.getElementById("spaces-list");
const notesContainer = document.getElementById("notes-container");
const canvasImagesContainer = document.getElementById("canvas-images-container");
const canvasShapesContainer = document.getElementById("canvas-shapes-container");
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
const canvasThemeBtn = document.getElementById("canvas-theme-btn");
const canvasThemePanel = document.getElementById("canvas-theme-panel");
const canvasZoomControls = document.getElementById("canvas-zoom-controls");
const canvasZoomInBtn = document.getElementById("canvas-zoom-in-btn");
const canvasZoomOutBtn = document.getElementById("canvas-zoom-out-btn");
const emptySpaceState = document.getElementById("empty-space-state");
const emptyAddSpaceBtn = document.getElementById("empty-add-space-btn");
const mainContentFooter = document.getElementById("main-content-footer");

const SPACES_STORAGE_KEY = "spaces";
const ACTIVE_SPACE_STORAGE_KEY = "activeSpaceId";

const SHAPE_TEMPLATES = {
  rectangle: { label: "Proceso", width: 170, height: 98 },
  rounded: { label: "Inicio / Fin", width: 184, height: 92 },
  circle: { label: "Conector", width: 112, height: 112 },
  ellipse: { label: "Elipse", width: 170, height: 108 },
  diamond: { label: "Decision", width: 150, height: 150 },
  triangle: { label: "Triangulo", width: 160, height: 142 },
  "right-triangle": { label: "Triangulo recto", width: 164, height: 132 },
  parallelogram: { label: "Entrada / salida", width: 184, height: 100 },
  trapezoid: { label: "Trapecio", width: 184, height: 108 },
  hexagon: { label: "Preparacion", width: 184, height: 100 },
  octagon: { label: "Octagono", width: 152, height: 152 },
  pentagon: { label: "Pentagono", width: 152, height: 152 },
  delay: { label: "Delay", width: 188, height: 100 },
  "arrow-right": { label: "Flecha", width: 190, height: 108 },
  callout: { label: "Llamada", width: 186, height: 118 }
};

const SHAPE_SVG_CONTENT = {
  rectangle: '<rect x="1" y="1" width="98" height="98"/>',
  rounded: '<rect x="1" y="1" width="98" height="98" rx="20"/>',
  circle: '<circle cx="50" cy="50" r="48"/>',
  ellipse: '<ellipse cx="50" cy="50" rx="48" ry="38"/>',
  diamond: '<polygon points="50,1 99,50 50,99 1,50"/>',
  triangle: '<polygon points="50,1 99,99 1,99"/>',
  "right-triangle": '<polygon points="1,1 99,99 1,99"/>',
  parallelogram: '<polygon points="16,1 99,1 84,99 1,99"/>',
  trapezoid: '<polygon points="20,1 80,1 99,99 1,99"/>',
  hexagon: '<polygon points="50,1 99,25 99,75 50,99 1,75 1,25"/>',
  octagon: '<polygon points="31,1 69,1 99,31 99,69 69,99 31,99 1,69 1,31"/>',
  pentagon: '<polygon points="50,1 99,39 80,99 20,99 1,39"/>',
  delay: '<path d="M 1,1 L 72,1 Q 99,1 99,50 Q 99,99 72,99 L 1,99 Z"/>',
  "arrow-right": '<polygon points="1,29 60,29 60,8 99,50 60,92 60,71 1,71"/>',
  callout: '<polygon points="1,1 99,1 99,72 56,72 50,99 44,72 1,72"/>',
};

function createShapeSVG(shapeType) {
  const content = SHAPE_SVG_CONTENT[shapeType] || SHAPE_SVG_CONTENT.rectangle;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.classList.add("canvas-shape-svg");
  svg.innerHTML = content;
  return svg;
}

function createShapePickerPreviewSVG(shapeType) {
  const content = SHAPE_SVG_CONTENT[shapeType] || SHAPE_SVG_CONTENT.rectangle;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
  svg.innerHTML = content;
  return svg;
}

function initializeShapePickerPreviews() {
  shapeOptions.forEach((option) => {
    const previewEl = option.querySelector(".shape-option-preview");
    if (!previewEl) return;
    previewEl.textContent = "";
    previewEl.appendChild(createShapePickerPreviewSVG(option.dataset.shapeType || "rectangle"));
  });
}

function filterShapePickerOptions(query = "") {
  const normalizedQuery = query.trim().toLowerCase();
  let visibleOptions = 0;

  shapeOptions.forEach((option) => {
    const searchSource = (
      option.dataset.shapeSearch ||
      option.getAttribute("title") ||
      option.getAttribute("aria-label") ||
      ""
    ).toLowerCase();
    const isVisible = !normalizedQuery || searchSource.includes(normalizedQuery);
    option.classList.toggle("hidden", !isVisible);
    if (isVisible) {
      visibleOptions += 1;
    }
  });

  shapePickerGroups.forEach((group) => {
    const groupHasVisibleOptions = Array.from(group.querySelectorAll(".shape-option"))
      .some((option) => !option.classList.contains("hidden"));
    group.classList.toggle("hidden", !groupHasVisibleOptions);
  });

  if (shapePickerEmpty) {
    shapePickerEmpty.classList.toggle("hidden", visibleOptions > 0);
  }
}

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
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return;
  const range = sel.getRangeAt(0);

  if (range.collapsed) {
    // Sin selección: marcar para typing futuro
    document.execCommand("fontSize", false, "7");
    editorEl.querySelectorAll('font[size="7"]').forEach(el => {
      const span = document.createElement("span");
      span.style.fontSize = size;
      while (el.firstChild) span.appendChild(el.firstChild);
      el.parentNode.replaceChild(span, el);
    });
    return;
  }

  // Extrae el contenido seleccionado y limpia cualquier font-size previo
  // para que el nuevo tamaño siempre se aplique correctamente (bajar o subir)
  const fragment = range.extractContents();
  fragment.querySelectorAll('[style]').forEach(el => {
    el.style.removeProperty('font-size');
    if (!el.style.cssText.trim()) el.removeAttribute('style');
  });
  fragment.querySelectorAll('font[size]').forEach(fontEl => {
    fontEl.removeAttribute('size');
  });

  const wrapper = document.createElement('span');
  wrapper.style.fontSize = size;
  wrapper.appendChild(fragment);
  range.insertNode(wrapper);

  // Reseleccionar el texto recién formateado
  const newRange = document.createRange();
  newRange.selectNodeContents(wrapper);
  sel.removeAllRanges();
  sel.addRange(newRange);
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

function getShapeTemplate(shapeType) {
  return SHAPE_TEMPLATES[shapeType] || SHAPE_TEMPLATES.rectangle;
}

function getDefaultCanvasShapeData(shapeType) {
  const center = getViewportCenterInCanvasCoords();
  const template = getShapeTemplate(shapeType);

  return {
    type: shapeType,
    label: "",
    x: center.x - template.width / 2,
    y: center.y - template.height / 2,
    width: template.width,
    height: template.height,
    zIndex: null
  };
}

let spaces = [];
let currentSpaceId = null;
let activeSpaceActionsMenu = null;
let activeSpaceActionsTargetId = null;
let activeSpaceActionsAnchorButton = null;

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

function serializeRenderedShapes() {
  const shapeElements = canvasShapesContainer ? canvasShapesContainer.querySelectorAll(".canvas-shape-item") : [];
  return Array.from(shapeElements).map((el) => el.shapeData);
}

function saveCurrentSpaceState() {
  const activeSpace = getActiveSpace();
  if (!activeSpace) return;

  activeSpace.notes = serializeRenderedNotes();
  activeSpace.images = serializeRenderedImages();
  activeSpace.shapes = serializeRenderedShapes();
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
  if (canvasShapesContainer) {
    canvasShapesContainer.innerHTML = "";
  }
  clearSelection();
  hideSelectionLasso();
  hideSelectionContextMenu();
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
    spaceButton.dataset.spaceId = space.id;
    if (space.id === currentSpaceId) {
      spaceButton.classList.add("active");
    }
    spaceButton.textContent = space.name;
    spaceButton.addEventListener("click", () => {
      switchToSpace(space.id);
    });

    const renameButton = document.createElement("button");
    renameButton.type = "button";
    renameButton.className = "space-rename-btn";
    renameButton.setAttribute("aria-label", `Renombrar ${space.name}`);
    renameButton.setAttribute("aria-expanded", "false");
    renameButton.textContent = "✎";

    renameButton.addEventListener("click", (event) => {
      event.stopPropagation();
      const isSameAnchor = activeSpaceActionsAnchorButton === renameButton;
      const shouldClose = isSameAnchor && activeSpaceActionsMenu && !activeSpaceActionsMenu.classList.contains("hidden");

      closeAllSpaceActionMenus();
      if (!shouldClose) {
        openSpaceActionsMenu(space.id, renameButton);
      }
    });

    spaceRow.appendChild(spaceButton);
    spaceRow.appendChild(renameButton);
    spacesList.appendChild(spaceRow);
  });
}

function ensureSpaceActionsMenu() {
  if (activeSpaceActionsMenu) return activeSpaceActionsMenu;

  const menu = document.createElement("div");
  menu.className = "space-actions-menu hidden";

  const renameInput = document.createElement("input");
  renameInput.type = "text";
  renameInput.className = "space-action-name-input";
  renameInput.placeholder = "Nombre del espacio";
  renameInput.maxLength = 48;
  renameInput.addEventListener("mousedown", (event) => {
    event.stopPropagation();
  });
  renameInput.addEventListener("input", () => {
    const targetId = activeSpaceActionsTargetId;
    if (!targetId) return;
    setSpaceName(targetId, renameInput.value, { allowEmpty: true });
  });
  renameInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      renameInput.blur();
      closeAllSpaceActionMenus();
    }
    if (event.key === "Escape") {
      event.preventDefault();
      const fallbackName = menu.dataset.initialName || "Espacio";
      renameInput.value = fallbackName;
      if (activeSpaceActionsTargetId) {
        setSpaceName(activeSpaceActionsTargetId, fallbackName);
      }
      closeAllSpaceActionMenus();
    }
  });
  renameInput.addEventListener("blur", () => {
    const targetId = activeSpaceActionsTargetId;
    if (!targetId) return;

    const trimmedName = renameInput.value.trim();
    if (!trimmedName) {
      const fallbackName = menu.dataset.initialName || "Espacio";
      renameInput.value = fallbackName;
      setSpaceName(targetId, fallbackName);
      menu.dataset.initialName = fallbackName;
      return;
    }

    menu.dataset.initialName = trimmedName;
    setSpaceName(targetId, renameInput.value, { allowEmpty: true });
  });

  const deleteActionButton = document.createElement("button");
  deleteActionButton.type = "button";
  deleteActionButton.className = "space-action-menu-btn delete";
  deleteActionButton.innerHTML = '<img src="styles/images/icons/delete.png" alt=""> <span>Eliminar</span>';
  deleteActionButton.addEventListener("click", (event) => {
    event.stopPropagation();
    const targetId = activeSpaceActionsTargetId;
    closeAllSpaceActionMenus();
    if (targetId) {
      deleteSpace(targetId);
    }
  });

  menu.appendChild(renameInput);
  menu.appendChild(deleteActionButton);
  document.body.appendChild(menu);
  activeSpaceActionsMenu = menu;
  return menu;
}

function openSpaceActionsMenu(spaceId, anchorButton) {
  if (!spaceId || !anchorButton) return;
  const menu = ensureSpaceActionsMenu();
  const space = spaces.find((item) => item.id === spaceId);
  const renameInput = menu.querySelector(".space-action-name-input");

  activeSpaceActionsTargetId = spaceId;
  activeSpaceActionsAnchorButton = anchorButton;
  if (renameInput) {
    const currentName = space?.name || "";
    renameInput.value = currentName;
    menu.dataset.initialName = currentName;
  }
  menu.classList.remove("hidden");
  positionSpaceActionsMenu(menu, anchorButton);
  anchorButton.setAttribute("aria-expanded", "true");

  if (renameInput) {
    requestAnimationFrame(() => {
      renameInput.focus();
      renameInput.select();
    });
  }
}

function positionSpaceActionsMenu(menuEl, anchorButton) {
  if (!menuEl || !anchorButton) return;

  const anchorRect = anchorButton.getBoundingClientRect();
  const margin = 8;

  let nextLeft = anchorRect.right + margin;
  let nextTop = anchorRect.top;

  const menuWidth = menuEl.offsetWidth || 148;
  const menuHeight = menuEl.offsetHeight || 92;

  if (nextLeft + menuWidth > window.innerWidth - margin) {
    nextLeft = Math.max(margin, anchorRect.left - menuWidth - margin);
  }

  if (nextTop + menuHeight > window.innerHeight - margin) {
    nextTop = Math.max(margin, window.innerHeight - menuHeight - margin);
  }

  menuEl.style.left = `${nextLeft}px`;
  menuEl.style.top = `${nextTop}px`;
}

function closeAllSpaceActionMenus() {
  if (activeSpaceActionsMenu) {
    activeSpaceActionsMenu.classList.add("hidden");
  }

  if (spacesList) {
    spacesList.querySelectorAll(".space-rename-btn[aria-expanded='true']").forEach((button) => {
      button.setAttribute("aria-expanded", "false");
    });
  }

  activeSpaceActionsTargetId = null;
  activeSpaceActionsAnchorButton = null;
}

function setSpaceName(spaceId, nextName, { allowEmpty = false } = {}) {
  const space = spaces.find((item) => item.id === spaceId);
  if (!space) return;

  const rawName = String(nextName ?? "").replace(/[\r\n]/g, "").slice(0, 48);
  if (!allowEmpty && !rawName.trim()) return;

  space.name = rawName;

  if (spacesList) {
    const spaceButton = spacesList.querySelector(`.space-list-item[data-space-id="${spaceId}"]`);
    if (spaceButton) {
      spaceButton.textContent = rawName || " ";
      const renameButton = spaceButton.closest(".space-list-row")?.querySelector(".space-rename-btn");
      if (renameButton) {
        renameButton.setAttribute("aria-label", `Renombrar ${rawName || "espacio"}`);
      }
    }
  }

  persistSpaces();
}

function getSpaceButtonAtClientPoint(clientX, clientY) {
  const target = document.elementFromPoint(clientX, clientY);
  return target ? target.closest(".space-list-item") : null;
}

function clearSpaceDropTargetHighlight() {
  if (!spacesList) return;
  spacesList.querySelectorAll(".space-list-item.is-drop-target").forEach((button) => {
    button.classList.remove("is-drop-target");
  });
}

function getDraggedElementsForSpaceTransfer() {
  if (groupedDragState.active && groupedDragState.moved) {
    const uniqueMembers = Array.from(new Set(groupedDragState.members.map((member) => member.el)));
    return uniqueMembers.filter(Boolean);
  }

  if (shapeDragState.active && shapeDragState.shapeEl && shapeDragState.moved) {
    return [shapeDragState.shapeEl];
  }

  if (imageDragState.active && imageDragState.imageEl && imageDragState.moved) {
    return [imageDragState.imageEl];
  }

  if (noteDragState.active && noteDragState.noteEl && noteDragState.moved) {
    return [noteDragState.noteEl];
  }

  return [];
}

function updateSpaceDropTargetHighlight(clientX, clientY) {
  const draggedElements = getDraggedElementsForSpaceTransfer();
  if (!draggedElements.length) {
    clearSpaceDropTargetHighlight();
    return;
  }

  const targetButton = getSpaceButtonAtClientPoint(clientX, clientY);
  const targetSpaceId = targetButton?.dataset.spaceId;

  spacesList.querySelectorAll(".space-list-item").forEach((button) => {
    const shouldHighlight = targetSpaceId && targetSpaceId !== currentSpaceId && button.dataset.spaceId === targetSpaceId;
    button.classList.toggle("is-drop-target", Boolean(shouldHighlight));
  });

  // Al pasar sobre otro espacio durante el arrastre, transferir y abrirlo inmediatamente.
  if (targetSpaceId && targetSpaceId !== currentSpaceId) {
    moveDraggedElementsToSpace(targetSpaceId, { keepDragging: true, clientX, clientY });
  }
}

function getActiveSingleDragDescriptor() {
  if (noteDragState.active && noteDragState.noteEl && noteDragState.moved) {
    return { type: "note", el: noteDragState.noteEl };
  }
  if (imageDragState.active && imageDragState.imageEl && imageDragState.moved) {
    return { type: "image", el: imageDragState.imageEl };
  }
  if (shapeDragState.active && shapeDragState.shapeEl && shapeDragState.moved) {
    return { type: "shape", el: shapeDragState.shapeEl };
  }
  return null;
}

function continueDragWithTransferredElement(elementType, transferToken, clientX, clientY) {
  if (!transferToken) return;

  if (elementType === "note") {
    const targetEl = Array.from(notesContainer.querySelectorAll(".note-item"))
      .find((el) => el.noteData?.__transferToken === transferToken);
    if (!targetEl) return;
    delete targetEl.noteData.__transferToken;
    noteDragState.active = true;
    noteDragState.noteEl = targetEl;
    noteDragState.startClientX = clientX;
    noteDragState.startClientY = clientY;
    noteDragState.startX = targetEl.noteData.x || 0;
    noteDragState.startY = targetEl.noteData.y || 0;
    noteDragState.moved = true;
    draggedNoteElement = targetEl;
    targetEl.classList.add("dragging");
    return;
  }

  if (elementType === "image") {
    const targetEl = Array.from(canvasImagesContainer.querySelectorAll(".canvas-image-item"))
      .find((el) => el.imageData?.__transferToken === transferToken);
    if (!targetEl) return;
    delete targetEl.imageData.__transferToken;

    const cursorPoint = getCanvasCoordsFromClientClamped(clientX, clientY);
    if (cursorPoint) {
      const imageWidth = Number.isFinite(targetEl.imageData.width) ? targetEl.imageData.width : 280;
      const imageHeight = Number.isFinite(targetEl.imageData.height) ? targetEl.imageData.height : 220;
      setCanvasImagePosition(targetEl, cursorPoint.x - imageWidth / 2, cursorPoint.y - imageHeight / 2);
    }

    imageDragState.active = true;
    imageDragState.imageEl = targetEl;
    imageDragState.startClientX = clientX;
    imageDragState.startClientY = clientY;
    imageDragState.startX = targetEl.imageData.x || 0;
    imageDragState.startY = targetEl.imageData.y || 0;
    imageDragState.moved = true;
    draggedCanvasImageElement = targetEl;
    targetEl.classList.add("dragging");
    return;
  }

  if (elementType === "shape") {
    const targetEl = Array.from(canvasShapesContainer.querySelectorAll(".canvas-shape-item"))
      .find((el) => el.shapeData?.__transferToken === transferToken);
    if (!targetEl) return;
    delete targetEl.shapeData.__transferToken;
    shapeDragState.active = true;
    shapeDragState.shapeEl = targetEl;
    shapeDragState.startClientX = clientX;
    shapeDragState.startClientY = clientY;
    shapeDragState.startX = targetEl.shapeData.x || 0;
    shapeDragState.startY = targetEl.shapeData.y || 0;
    shapeDragState.moved = true;
    draggedCanvasShapeElement = targetEl;
    targetEl.classList.add("dragging");
  }
}

function resetDragStatesAfterTransfer() {
  groupedDragState.members.forEach((member) => {
    if (member?.el) {
      member.el.classList.remove("dragging");
    }
  });
  groupedDragState.active = false;
  groupedDragState.members = [];
  groupedDragState.moved = false;

  if (shapeDragState.shapeEl) {
    shapeDragState.shapeEl.classList.remove("dragging");
  }
  shapeDragState.active = false;
  shapeDragState.shapeEl = null;
  draggedCanvasShapeElement = null;

  if (imageDragState.imageEl) {
    imageDragState.imageEl.classList.remove("dragging");
  }
  imageDragState.active = false;
  imageDragState.imageEl = null;
  draggedCanvasImageElement = null;

  if (noteDragState.noteEl) {
    noteDragState.noteEl.classList.remove("dragging");
  }
  noteDragState.active = false;
  noteDragState.noteEl = null;
  draggedNoteElement = null;

  canvasState.panning = false;
  canvasState.panMoved = false;
  canvasState.resizing = false;
  if (canvasViewport) {
    canvasViewport.classList.remove("panning");
  }
}

function moveDraggedElementsToSpace(targetSpaceId, { keepDragging = false, clientX = 0, clientY = 0 } = {}) {
  if (!targetSpaceId || targetSpaceId === currentSpaceId) return false;
  const activeSpace = getActiveSpace();
  const targetSpace = spaces.find((space) => space.id === targetSpaceId);
  if (!activeSpace || !targetSpace) return false;

  const draggedElements = getDraggedElementsForSpaceTransfer();
  if (!draggedElements.length) return false;

  const singleDragDescriptor = keepDragging ? getActiveSingleDragDescriptor() : null;
  const canKeepDragging = Boolean(
    singleDragDescriptor && draggedElements.length === 1 && draggedElements[0] === singleDragDescriptor.el
  );
  const transferToken = canKeepDragging
    ? `transfer-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    : null;

  const transferredNotes = [];
  const transferredImages = [];
  const transferredShapes = [];

  draggedElements.forEach((el) => {
    if (!el) return;

    if (el.classList.contains("note-item") && el.noteData) {
      const nextNoteData = { ...el.noteData };
      if (canKeepDragging && singleDragDescriptor.type === "note") {
        nextNoteData.__transferToken = transferToken;
      }
      transferredNotes.push(nextNoteData);
      if (currentEditingNoteElement === el) {
        currentEditingNoteElement = null;
      }
      el.remove();
      return;
    }

    if (el.classList.contains("canvas-image-item") && el.imageData) {
      const nextImageData = { ...el.imageData };
      if (canKeepDragging && singleDragDescriptor.type === "image") {
        nextImageData.__transferToken = transferToken;
      }
      transferredImages.push(nextImageData);
      el.remove();
      return;
    }

    if (el.classList.contains("canvas-shape-item") && el.shapeData) {
      const nextShapeData = { ...el.shapeData };
      if (canKeepDragging && singleDragDescriptor.type === "shape") {
        nextShapeData.__transferToken = transferToken;
      }
      transferredShapes.push(nextShapeData);
      if (currentEditingShapeElement === el) {
        currentEditingShapeElement = null;
        currentEditingShapeLabel = null;
        currentEditingShapeControls = null;
      }
      el.remove();
    }
  });

  if (!transferredNotes.length && !transferredImages.length && !transferredShapes.length) {
    return false;
  }

  saveCurrentSpaceState();

  targetSpace.notes = Array.isArray(targetSpace.notes) ? targetSpace.notes : [];
  targetSpace.images = Array.isArray(targetSpace.images) ? targetSpace.images : [];
  targetSpace.shapes = Array.isArray(targetSpace.shapes) ? targetSpace.shapes : [];

  targetSpace.notes.push(...transferredNotes);
  targetSpace.images.push(...transferredImages);
  targetSpace.shapes.push(...transferredShapes);

  clearSelection();
  hideSelectionContextMenu();
  clearSpaceDropTargetHighlight();

  if (!canKeepDragging) {
    resetDragStatesAfterTransfer();
    switchToSpace(targetSpaceId);
    return true;
  }

  switchToSpace(targetSpaceId);

  targetSpace.notes.forEach((note) => {
    if (note && note.__transferToken === transferToken) {
      delete note.__transferToken;
    }
  });
  targetSpace.images.forEach((image) => {
    if (image && image.__transferToken === transferToken) {
      delete image.__transferToken;
    }
  });
  targetSpace.shapes.forEach((shape) => {
    if (shape && shape.__transferToken === transferToken) {
      delete shape.__transferToken;
    }
  });

  continueDragWithTransferredElement(singleDragDescriptor.type, transferToken, clientX, clientY);
  return true;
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
  if (canvasThemeBtn) {
    canvasThemeBtn.classList.toggle("hidden", !hasActiveSpace);
  }
  if (canvasZoomControls) {
    canvasZoomControls.classList.toggle("hidden", !hasActiveSpace);
  }
  if (canvasThemePanel) {
    canvasThemePanel.classList.add("hidden");
  }
  if (emptySpaceState) {
    emptySpaceState.classList.toggle("hidden", hasActiveSpace);
  }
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

  (activeSpace.shapes || []).forEach((shapeData) => {
    const shapeEl = createCanvasShapeElement(shapeData);
    canvasShapesContainer.appendChild(shapeEl);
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
    shapes: [],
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
            shapes: Array.isArray(space.shapes) ? space.shapes : [],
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
        shapes: [],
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
let draggedCanvasShapeElement = null;
let draggedShapePaletteGhost = null;
let currentEditingShapeElement = null;
let currentEditingShapeLabel = null;
let currentEditingShapeControls = null;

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

const shapeDragState = {
  active: false,
  shapeEl: null,
  startClientX: 0,
  startClientY: 0,
  startX: 0,
  startY: 0,
  moved: false
};

const shapeResizeState = {
  active: false,
  shapeEl: null,
  startClientX: 0,
  startClientY: 0,
  startX: 0,
  startY: 0,
  startWidth: 0,
  startHeight: 0,
  direction: null,
  moved: false
};

const groupedDragState = {
  active: false,
  members: [],
  startClientX: 0,
  startClientY: 0,
  moved: false
};

const shapePaletteDragState = {
  active: false,
  shapeType: null,
  ghostEl: null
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
  spacePressed: false,
  panMoved: false
};

const selectionState = {
  active: false,
  startCanvasX: 0,
  startCanvasY: 0,
  currentCanvasX: 0,
  currentCanvasY: 0,
  startClientX: 0,
  startClientY: 0,
  lassoEl: null,
  boundsEl: null,
  contextMenuEl: null,
  selectedElements: []
};

let nextGroupId = Date.now();

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function updateCanvasTransform() {
  if (!workspaceCanvas) return;
  workspaceCanvas.style.transform = `translate(${canvasState.x}px, ${canvasState.y}px) scale(${canvasState.scale})`;
  workspaceCanvas.style.setProperty("--canvas-width", `${canvasState.width}px`);
  workspaceCanvas.style.setProperty("--canvas-height", `${canvasState.height}px`);
}

function applyZoomAtClientPoint(clientX, clientY, zoomFactor) {
  if (!canvasViewport || !getActiveSpace()) return;

  const rect = canvasViewport.getBoundingClientRect();
  const mouseX = clientX - rect.left;
  const mouseY = clientY - rect.top;

  const worldX = (mouseX - canvasState.x) / canvasState.scale;
  const worldY = (mouseY - canvasState.y) / canvasState.scale;
  const newScale = clamp(canvasState.scale * zoomFactor, canvasState.minScale, canvasState.maxScale);

  canvasState.scale = newScale;
  canvasState.x = mouseX - worldX * newScale;
  canvasState.y = mouseY - worldY * newScale;
  updateCanvasTransform();
  updateSelectionBounds();
  saveCurrentSpaceState();
}

function applyZoomAtViewportCenter(zoomFactor) {
  if (!canvasViewport) return;
  const rect = canvasViewport.getBoundingClientRect();
  applyZoomAtClientPoint(rect.left + rect.width / 2, rect.top + rect.height / 2, zoomFactor);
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

function getCanvasCoordsFromClient(clientX, clientY) {
  if (!canvasViewport) return null;

  const rect = canvasViewport.getBoundingClientRect();
  if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) {
    return null;
  }

  return {
    x: (clientX - rect.left - canvasState.x) / canvasState.scale,
    y: (clientY - rect.top - canvasState.y) / canvasState.scale
  };
}

function getCanvasCoordsFromClientClamped(clientX, clientY) {
  if (!canvasViewport) return null;

  const rect = canvasViewport.getBoundingClientRect();
  const clampedClientX = clamp(clientX, rect.left, rect.right);
  const clampedClientY = clamp(clientY, rect.top, rect.bottom);

  return {
    x: (clampedClientX - rect.left - canvasState.x) / canvasState.scale,
    y: (clampedClientY - rect.top - canvasState.y) / canvasState.scale
  };
}

function ensureSelectionUi() {
  if (!workspaceCanvas) return;

  if (!selectionState.lassoEl) {
    const lasso = document.createElement("div");
    lasso.className = "canvas-selection-lasso hidden";
    workspaceCanvas.appendChild(lasso);
    selectionState.lassoEl = lasso;
  }

  if (!selectionState.boundsEl) {
    const bounds = document.createElement("div");
    bounds.className = "canvas-selection-bounds hidden";
    workspaceCanvas.appendChild(bounds);
    selectionState.boundsEl = bounds;
  }

  if (!selectionState.contextMenuEl) {
    const menu = document.createElement("div");
    menu.className = "canvas-context-menu hidden";
    menu.innerHTML = `
      <button type="button" class="canvas-context-action" data-action="delete" aria-label="Eliminar seleccion">
        <img src="styles/images/icons/delete.png" alt="" aria-hidden="true">
        <span>Eliminar</span>
      </button>
      <button type="button" class="canvas-context-action" data-action="group" aria-label="Agrupar seleccion">
        <span class="canvas-context-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" preserveAspectRatio="xMidYMid meet">
            <rect x="3" y="4" width="8" height="8" rx="1"></rect>
            <rect x="13" y="12" width="8" height="8" rx="1"></rect>
            <path d="M11 8.5h2v2h-2z"></path>
            <path d="M11 13h2v2h-2z"></path>
          </svg>
        </span>
        <span class="canvas-group-action-label">Agrupar</span>
      </button>
    `;
    document.body.appendChild(menu);
    selectionState.contextMenuEl = menu;

    menu.addEventListener("mousedown", (event) => {
      event.stopPropagation();
    });

    menu.addEventListener("click", (event) => {
      const actionButton = event.target.closest(".canvas-context-action");
      if (!actionButton) return;

      const action = actionButton.dataset.action;
      if (action === "delete") {
        deleteSelectedElements();
      } else if (action === "group") {
        const groupedId = getSingleSelectedGroupId();
        if (groupedId) {
          ungroupById(groupedId);
        } else {
          groupSelectedElements();
        }
      }

      hideSelectionContextMenu();
    });
  }
}

function hideSelectionContextMenu() {
  if (selectionState.contextMenuEl) {
    selectionState.contextMenuEl.classList.add("hidden");
  }
}

function getSelectableElements() {
  return Array.from(document.querySelectorAll(".note-item, .canvas-image-item, .canvas-shape-item"));
}

function getDataObjectForElement(el) {
  if (!el) return null;
  if (el.classList.contains("note-item")) return el.noteData || null;
  if (el.classList.contains("canvas-image-item")) return el.imageData || null;
  if (el.classList.contains("canvas-shape-item")) return el.shapeData || null;
  return null;
}

function getElementRectInCanvas(el) {
  const data = getDataObjectForElement(el);
  if (!data) return null;
  const width = Number.isFinite(data.width) ? data.width : el.offsetWidth;
  const height = Number.isFinite(data.height) ? data.height : el.offsetHeight;
  const x = Number.isFinite(data.x) ? data.x : parseFloat(el.style.left) || 0;
  const y = Number.isFinite(data.y) ? data.y : parseFloat(el.style.top) || 0;
  return { x, y, width, height };
}

function setElementGroupId(el, groupId) {
  const data = getDataObjectForElement(el);
  if (!data) return;

  if (groupId) {
    data.groupId = groupId;
    data.isGrouped = true;
    el.dataset.groupId = groupId;
    el.dataset.isGrouped = "true";
  } else {
    delete data.groupId;
    delete data.isGrouped;
    delete el.dataset.groupId;
    delete el.dataset.isGrouped;
  }
}

function isElementGrouped(el) {
  return Boolean(el?.dataset?.isGrouped === "true" && el?.dataset?.groupId);
}

function getElementGroupId(el) {
  if (!isElementGrouped(el)) return null;
  return el.dataset.groupId;
}

function getSingleSelectedGroupId() {
  if (selectionState.selectedElements.length < 2) return null;
  const groupId = getElementGroupId(selectionState.selectedElements[0]);
  if (!groupId) return null;
  const allSame = selectionState.selectedElements.every((el) => getElementGroupId(el) === groupId);
  return allSame ? groupId : null;
}

function getGroupMembers(groupId) {
  if (!groupId) return [];
  return getSelectableElements().filter((el) => getElementGroupId(el) === groupId);
}

function clearSelection() {
  selectionState.selectedElements.forEach((el) => {
    el.classList.remove("is-selected");
  });
  selectionState.selectedElements = [];
  updateSelectionBounds();
}

function setSelection(elements) {
  clearSelection();
  const uniqueElements = Array.from(new Set((elements || []).filter(Boolean)));
  uniqueElements.forEach((el) => el.classList.add("is-selected"));
  selectionState.selectedElements = uniqueElements;
  updateSelectionBounds();
}

function updateSelectionBounds() {
  ensureSelectionUi();
  if (!selectionState.boundsEl) return;

  if (!selectionState.selectedElements.length) {
    selectionState.boundsEl.classList.add("hidden");
    return;
  }

  const rects = selectionState.selectedElements
    .map((el) => getElementRectInCanvas(el))
    .filter(Boolean);

  if (!rects.length) {
    selectionState.boundsEl.classList.add("hidden");
    return;
  }

  const minX = Math.min(...rects.map((r) => r.x));
  const minY = Math.min(...rects.map((r) => r.y));
  const maxX = Math.max(...rects.map((r) => r.x + r.width));
  const maxY = Math.max(...rects.map((r) => r.y + r.height));
  const selectionPadding = 22;

  selectionState.boundsEl.style.left = `${minX - selectionPadding}px`;
  selectionState.boundsEl.style.top = `${minY - selectionPadding}px`;
  selectionState.boundsEl.style.width = `${Math.max(1, maxX - minX + selectionPadding * 2)}px`;
  selectionState.boundsEl.style.height = `${Math.max(1, maxY - minY + selectionPadding * 2)}px`;
  selectionState.boundsEl.classList.remove("hidden");
}

function showSelectionContextMenu(clientX, clientY) {
  ensureSelectionUi();
  if (!selectionState.contextMenuEl || !selectionState.selectedElements.length) return;

  const menu = selectionState.contextMenuEl;
  const groupButton = menu.querySelector('[data-action="group"]');
  const groupLabel = menu.querySelector(".canvas-group-action-label");
  const groupIcon = menu.querySelector(".canvas-context-icon");
  const canGroupOrUngroup = selectionState.selectedElements.length >= 2;
  const groupedId = getSingleSelectedGroupId();

  if (groupButton) {
    groupButton.classList.toggle("hidden", !canGroupOrUngroup);
  }
  if (groupLabel) {
    groupLabel.textContent = groupedId ? "Desagrupar" : "Agrupar";
  }
  if (groupIcon) {
    groupIcon.innerHTML = groupedId
      ? '<svg viewBox="0 0 24 24" preserveAspectRatio="xMidYMid meet"><rect x="3" y="4" width="8" height="8" rx="1"></rect><rect x="13" y="12" width="8" height="8" rx="1"></rect><path d="M11 9h2M11 14h2" stroke-linecap="round"></path></svg>'
      : '<svg viewBox="0 0 24 24" preserveAspectRatio="xMidYMid meet"><rect x="3" y="4" width="8" height="8" rx="1"></rect><rect x="13" y="12" width="8" height="8" rx="1"></rect><path d="M11 8.5h2v2h-2z"></path><path d="M11 13h2v2h-2z"></path></svg>';
  }

  menu.classList.remove("hidden");
  const menuRect = menu.getBoundingClientRect();
  const margin = 10;
  const left = Math.min(window.innerWidth - menuRect.width - margin, clientX + 14);
  const top = Math.min(window.innerHeight - menuRect.height - margin, clientY + 8);
  menu.style.left = `${Math.max(margin, left)}px`;
  menu.style.top = `${Math.max(margin, top)}px`;
}

function deleteSelectedElements() {
  if (!selectionState.selectedElements.length) return;
  if (currentEditingNoteElement && selectionState.selectedElements.includes(currentEditingNoteElement)) {
    currentEditingNoteElement = null;
  }

  selectionState.selectedElements.forEach((el) => el.remove());
  clearSelection();
  saveCurrentSpaceState();
}

function groupSelectedElements() {
  if (selectionState.selectedElements.length < 2) return;
  const groupId = `group-${nextGroupId++}`;
  selectionState.selectedElements.forEach((el) => setElementGroupId(el, groupId));
  clearSelection();
  saveCurrentSpaceState();
}

function ungroupById(groupId) {
  if (!groupId) return;
  const members = getGroupMembers(groupId);
  members.forEach((el) => setElementGroupId(el, null));
  saveCurrentSpaceState();
}

function getSelectableElementFromTarget(target) {
  return target ? target.closest(".note-item, .canvas-image-item, .canvas-shape-item") : null;
}

function bringSelectableElementToFront(el) {
  if (!el) return;
  if (el.classList.contains("note-item")) {
    bringNoteToFront(el);
    return;
  }
  if (el.classList.contains("canvas-image-item")) {
    bringCanvasImageToFront(el);
    return;
  }
  if (el.classList.contains("canvas-shape-item")) {
    bringCanvasShapeToFront(el);
  }
}

function setSelectableElementPosition(el, x, y) {
  if (!el) return;
  if (el.classList.contains("note-item")) {
    setNotePosition(el, x, y);
    return;
  }
  if (el.classList.contains("canvas-image-item")) {
    setCanvasImagePosition(el, x, y);
    return;
  }
  if (el.classList.contains("canvas-shape-item")) {
    setCanvasShapePosition(el, x, y);
  }
}

function startGroupedDrag(anchorEl, clientX, clientY) {
  const groupId = getElementGroupId(anchorEl);
  const selectedMembers = selectionState.selectedElements;

  let members = [];
  if (groupId) {
    members = getGroupMembers(groupId);
  } else if (selectedMembers.length > 1 && selectedMembers.includes(anchorEl)) {
    members = selectedMembers.slice();
  }

  if (!members.length) return false;

  groupedDragState.active = true;
  groupedDragState.startClientX = clientX;
  groupedDragState.startClientY = clientY;
  groupedDragState.moved = false;
  groupedDragState.members = members.map((el) => ({
    el,
    startX: getElementRectInCanvas(el)?.x || 0,
    startY: getElementRectInCanvas(el)?.y || 0
  }));

  members.forEach((el) => {
    bringSelectableElementToFront(el);
    el.classList.add("dragging");
  });

  return true;
}

function updateSelectionLasso(startX, startY, currentX, currentY) {
  ensureSelectionUi();
  if (!selectionState.lassoEl) return;

  const left = Math.min(startX, currentX);
  const top = Math.min(startY, currentY);
  const width = Math.abs(currentX - startX);
  const height = Math.abs(currentY - startY);

  selectionState.lassoEl.style.left = `${left}px`;
  selectionState.lassoEl.style.top = `${top}px`;
  selectionState.lassoEl.style.width = `${Math.max(1, width)}px`;
  selectionState.lassoEl.style.height = `${Math.max(1, height)}px`;
  selectionState.lassoEl.classList.remove("hidden");
}

function hideSelectionLasso() {
  if (selectionState.lassoEl) {
    selectionState.lassoEl.classList.add("hidden");
  }
}

function selectElementsInLasso(startX, startY, endX, endY) {
  const boxLeft = Math.min(startX, endX);
  const boxTop = Math.min(startY, endY);
  const boxRight = Math.max(startX, endX);
  const boxBottom = Math.max(startY, endY);

  const selected = getSelectableElements().filter((el) => {
    const rect = getElementRectInCanvas(el);
    if (!rect) return false;
    const right = rect.x + rect.width;
    const bottom = rect.y + rect.height;
    return rect.x < boxRight && right > boxLeft && rect.y < boxBottom && bottom > boxTop;
  });

  const expanded = new Set(selected);
  selected.forEach((el) => {
    const groupId = getElementGroupId(el);
    if (!groupId) return;
    getGroupMembers(groupId).forEach((member) => expanded.add(member));
  });

  setSelection(Array.from(expanded));
}

function createShapePaletteGhost(shapeType) {
  const template = getShapeTemplate(shapeType);
  const ghostEl = document.createElement("div");
  ghostEl.className = `canvas-shape-item canvas-shape-drag-ghost canvas-shape-type-${shapeType}`;
  ghostEl.style.width = `${template.width}px`;
  ghostEl.style.height = `${template.height}px`;

  const surfaceEl = document.createElement("div");
  surfaceEl.className = "canvas-shape-surface";
  ghostEl.appendChild(createShapeSVG(shapeType));
  ghostEl.appendChild(surfaceEl);

  document.body.appendChild(ghostEl);
  return ghostEl;
}

function updateShapePaletteGhostPosition(clientX, clientY) {
  if (!shapePaletteDragState.ghostEl) return;
  shapePaletteDragState.ghostEl.style.left = `${clientX}px`;
  shapePaletteDragState.ghostEl.style.top = `${clientY}px`;
}

function startShapePaletteDrag(shapeType, clientX, clientY) {
  shapePaletteDragState.active = true;
  shapePaletteDragState.shapeType = shapeType;
  shapePaletteDragState.ghostEl = createShapePaletteGhost(shapeType);
  draggedShapePaletteGhost = shapePaletteDragState.ghostEl;
  updateShapePaletteGhostPosition(clientX, clientY);
}

function finishShapePaletteDrag(clientX, clientY) {
  const shapeType = shapePaletteDragState.shapeType;
  const ghostEl = shapePaletteDragState.ghostEl;
  const dropPoint = getCanvasCoordsFromClient(clientX, clientY);

  if (ghostEl) {
    ghostEl.remove();
  }

  shapePaletteDragState.active = false;
  shapePaletteDragState.shapeType = null;
  shapePaletteDragState.ghostEl = null;
  draggedShapePaletteGhost = null;

  if (!dropPoint || !getActiveSpace()) return;

  const shapeData = getDefaultCanvasShapeData(shapeType || "rectangle");
  shapeData.x = dropPoint.x - shapeData.width / 2;
  shapeData.y = dropPoint.y - shapeData.height / 2;

  const shapeEl = createCanvasShapeElement(shapeData);
  canvasShapesContainer.appendChild(shapeEl);
  saveCurrentSpaceState();

  if (shapePickerPanel) {
    shapePickerPanel.classList.add("hidden");
  }
  if (addShapeBtn) {
    addShapeBtn.setAttribute("aria-expanded", "false");
  }
}

function setupCanvasInteractions() {
  if (!canvasViewport || !workspaceCanvas || !canvasResizeHandle) return;

  ensureSelectionUi();
  updateCanvasTransform();

  canvasViewport.addEventListener("contextmenu", (event) => {
    event.preventDefault();
  });

  canvasViewport.addEventListener("wheel", (event) => {
    if (!getActiveSpace()) return;

    event.preventDefault();
    applyZoomAtClientPoint(event.clientX, event.clientY, Math.exp(-event.deltaY * 0.0012));
  }, { passive: false });

  canvasViewport.addEventListener("mousedown", (event) => {
    if (!getActiveSpace()) return;

    if (event.button === 2) {
      event.preventDefault();
      hideSelectionContextMenu();
      canvasState.panning = true;
      canvasState.panMoved = false;
      canvasState.panStartX = event.clientX;
      canvasState.panStartY = event.clientY;
      canvasViewport.classList.add("panning");
      return;
    }

    if (event.button === 0) {
      const interactiveTarget = event.target.closest("button, input, select, textarea, [contenteditable='true']");
      if (interactiveTarget) return;
      if (getSelectableElementFromTarget(event.target)) return;
      event.preventDefault();
      hideSelectionContextMenu();
      const start = getCanvasCoordsFromClient(event.clientX, event.clientY);
      if (!start) return;

      selectionState.active = true;
      selectionState.startCanvasX = start.x;
      selectionState.startCanvasY = start.y;
      selectionState.currentCanvasX = start.x;
      selectionState.currentCanvasY = start.y;
      selectionState.startClientX = event.clientX;
      selectionState.startClientY = event.clientY;
      updateSelectionLasso(start.x, start.y, start.x, start.y);
    }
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
    if (shapePaletteDragState.active) {
      updateShapePaletteGhostPosition(event.clientX, event.clientY);
      return;
    }

    if (selectionState.active) {
      const point = getCanvasCoordsFromClient(event.clientX, event.clientY);
      if (!point) return;
      selectionState.currentCanvasX = point.x;
      selectionState.currentCanvasY = point.y;
      updateSelectionLasso(
        selectionState.startCanvasX,
        selectionState.startCanvasY,
        selectionState.currentCanvasX,
        selectionState.currentCanvasY
      );
      return;
    }

    if (groupedDragState.active) {
      const dx = (event.clientX - groupedDragState.startClientX) / canvasState.scale;
      const dy = (event.clientY - groupedDragState.startClientY) / canvasState.scale;

      if (!groupedDragState.moved && Math.hypot(dx, dy) > 2) {
        groupedDragState.moved = true;
      }

      groupedDragState.members.forEach((member) => {
        setSelectableElementPosition(member.el, member.startX + dx, member.startY + dy);
      });
      updateSelectionBounds();
      updateSpaceDropTargetHighlight(event.clientX, event.clientY);
      return;
    }

    if (shapeResizeState.active && shapeResizeState.shapeEl) {
      const dx = (event.clientX - shapeResizeState.startClientX) / canvasState.scale;
      const dy = (event.clientY - shapeResizeState.startClientY) / canvasState.scale;
      const direction = shapeResizeState.direction || "se";
      const startX = shapeResizeState.startX;
      const startY = shapeResizeState.startY;
      const startWidth = shapeResizeState.startWidth;
      const startHeight = shapeResizeState.startHeight;
      const rightEdge = startX + startWidth;
      const bottomEdge = startY + startHeight;
      let nextX = startX;
      let nextY = startY;
      let nextWidth = startWidth;
      let nextHeight = startHeight;

      if (!shapeResizeState.moved && Math.hypot(dx, dy) > 2) {
        shapeResizeState.moved = true;
      }

      if (direction.includes("e")) nextWidth = clamp(startWidth + dx, 120, Math.max(120, canvasState.width - startX));
      if (direction.includes("s")) nextHeight = clamp(startHeight + dy, 120, Math.max(120, canvasState.height - startY));
      if (direction.includes("w")) {
        nextX = clamp(startX + dx, 0, rightEdge - 120);
        nextWidth = rightEdge - nextX;
      }
      if (direction.includes("n")) {
        nextY = clamp(startY + dy, 0, bottomEdge - 120);
        nextHeight = bottomEdge - nextY;
      }

      applyCanvasShapeRect(shapeResizeState.shapeEl, nextX, nextY, nextWidth, nextHeight);
      return;
    }

    if (shapeDragState.active && shapeDragState.shapeEl) {
      const dx = (event.clientX - shapeDragState.startClientX) / canvasState.scale;
      const dy = (event.clientY - shapeDragState.startClientY) / canvasState.scale;

      if (!shapeDragState.moved && Math.hypot(dx, dy) > 2) {
        shapeDragState.moved = true;
      }

      setCanvasShapePosition(shapeDragState.shapeEl, shapeDragState.startX + dx, shapeDragState.startY + dy);
      updateSelectionBounds();
      updateSpaceDropTargetHighlight(event.clientX, event.clientY);
      return;
    }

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
      updateSelectionBounds();
      updateSpaceDropTargetHighlight(event.clientX, event.clientY);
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
      updateSelectionBounds();
      updateSpaceDropTargetHighlight(event.clientX, event.clientY);
      return;
    }

    clearSpaceDropTargetHighlight();

    if (canvasState.panning) {
      const dx = event.clientX - canvasState.panStartX;
      const dy = event.clientY - canvasState.panStartY;
      if (Math.hypot(dx, dy) > 1) {
        canvasState.panMoved = true;
      }
      canvasState.panStartX = event.clientX;
      canvasState.panStartY = event.clientY;
      canvasState.x += dx;
      canvasState.y += dy;
      updateCanvasTransform();
      updateSelectionBounds();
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
    if (shapePaletteDragState.active) {
      finishShapePaletteDrag(event.clientX, event.clientY);
      return;
    }

    if (selectionState.active && event.button === 0) {
      hideSelectionLasso();
      selectionState.active = false;

      const dragDistance = Math.hypot(
        event.clientX - selectionState.startClientX,
        event.clientY - selectionState.startClientY
      );

      if (dragDistance <= 4) {
        const clickedElement = getSelectableElementFromTarget(document.elementFromPoint(event.clientX, event.clientY));
        if (clickedElement) {
          const groupId = getElementGroupId(clickedElement);
          if (groupId) {
            setSelection(getGroupMembers(groupId));
          } else {
            setSelection([clickedElement]);
          }
        } else {
          clearSelection();
        }
      } else {
        selectElementsInLasso(
          selectionState.startCanvasX,
          selectionState.startCanvasY,
          selectionState.currentCanvasX,
          selectionState.currentCanvasY
        );
      }

      return;
    }

    if (event.button === 0) {
      const targetSpaceButton = getSpaceButtonAtClientPoint(event.clientX, event.clientY);
      const targetSpaceId = targetSpaceButton?.dataset.spaceId;
      if (moveDraggedElementsToSpace(targetSpaceId)) {
        return;
      }
    }

    if (groupedDragState.active) {
      groupedDragState.members.forEach((member) => {
        member.el.classList.remove("dragging");
      });
      if (groupedDragState.moved) {
        saveCurrentSpaceState();
      }
      groupedDragState.active = false;
      groupedDragState.members = [];
      groupedDragState.moved = false;
      updateSelectionBounds();
      return;
    }

    if (event.button === 2) {
      if (!canvasState.panMoved) {
        hideSelectionContextMenu();

        const clickedElement = getSelectableElementFromTarget(document.elementFromPoint(event.clientX, event.clientY));
        const clickedAlreadySelected = clickedElement && selectionState.selectedElements.includes(clickedElement);

        if (clickedElement && !clickedAlreadySelected) {
          const groupId = getElementGroupId(clickedElement);
          if (groupId) {
            setSelection(getGroupMembers(groupId));
          } else {
            setSelection([clickedElement]);
          }
        }

        if (selectionState.selectedElements.length) {
          showSelectionContextMenu(event.clientX, event.clientY);
        }
      }
    }

    if (shapeResizeState.active && shapeResizeState.shapeEl && shapeResizeState.moved) {
      saveCurrentSpaceState();
    }
    if (shapeResizeState.shapeEl) {
      shapeResizeState.shapeEl.style.cursor = "grab";
    }
    shapeResizeState.active = false;
    shapeResizeState.shapeEl = null;
    shapeResizeState.direction = null;

    if (shapeDragState.active && shapeDragState.shapeEl) {
      shapeDragState.shapeEl.classList.remove("dragging");
      if (shapeDragState.moved) {
        saveCurrentSpaceState();
      }
    }
    shapeDragState.active = false;
    shapeDragState.shapeEl = null;
    draggedCanvasShapeElement = null;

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
      imageDragState.imageEl.classList.remove("dragging");
      if (imageDragState.moved) {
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
      noteDragState.noteEl.classList.remove("dragging");
      if (noteDragState.moved) {
        saveNotes();
      }
    }
    noteDragState.active = false;
    noteDragState.noteEl = null;
    draggedNoteElement = null;

    canvasState.panning = false;
    canvasState.panMoved = false;
    canvasState.resizing = false;
    canvasViewport.classList.remove("panning");

    if (shouldPersistCanvasState) {
      saveCurrentSpaceState();
    }

    clearSpaceDropTargetHighlight();
    updateSelectionBounds();
  });

  document.addEventListener("mousedown", (event) => {
    if (!selectionState.contextMenuEl || selectionState.contextMenuEl.classList.contains("hidden")) return;
    if (selectionState.contextMenuEl.contains(event.target)) return;
    hideSelectionContextMenu();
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

function bringCanvasShapeToFront(shapeEl) {
  highestNoteZIndex += 1;
  shapeEl.shapeData.zIndex = highestNoteZIndex;
  shapeEl.style.zIndex = String(highestNoteZIndex);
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

function setCanvasShapePosition(shapeEl, x, y) {
  const shapeWidth = Number.isFinite(shapeEl.shapeData.width) ? shapeEl.shapeData.width : 220;
  const shapeHeight = Number.isFinite(shapeEl.shapeData.height) ? shapeEl.shapeData.height : 132;
  const clampedX = clamp(Number.isFinite(x) ? x : 24, 0, Math.max(0, canvasState.width - shapeWidth));
  const clampedY = clamp(Number.isFinite(y) ? y : 24, 0, Math.max(0, canvasState.height - shapeHeight));

  shapeEl.shapeData.x = clampedX;
  shapeEl.shapeData.y = clampedY;
  shapeEl.style.left = `${clampedX}px`;
  shapeEl.style.top = `${clampedY}px`;
}

function applyCanvasShapeRect(shapeEl, x, y, width, height) {
  shapeEl.shapeData.x = x;
  shapeEl.shapeData.y = y;
  shapeEl.shapeData.width = width;
  shapeEl.shapeData.height = height;
  shapeEl.style.left = `${x}px`;
  shapeEl.style.top = `${y}px`;
  shapeEl.style.width = `${width}px`;
  shapeEl.style.height = `${height}px`;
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

  if (imageData.isGrouped === true && typeof imageData.groupId === "string" && imageData.groupId.trim()) {
    imageEl.imageData.groupId = imageData.groupId.trim();
    imageEl.imageData.isGrouped = true;
    imageEl.dataset.groupId = imageEl.imageData.groupId;
    imageEl.dataset.isGrouped = "true";
  }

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

    event.preventDefault();
    event.stopPropagation();
    if (startGroupedDrag(imageEl, event.clientX, event.clientY)) return;

    const resizeDirection = getResizeDirection(imageEl, event);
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

function positionShapeEditControls(shapeEl, controlsEl) {
  if (!shapeEl || !controlsEl) return;

  const controlsHeight = Math.max(52, controlsEl.offsetHeight || 64);
  const shapeY = Number.isFinite(shapeEl.shapeData?.y) ? shapeEl.shapeData.y : 0;
  const shapeHeight = Number.isFinite(shapeEl.shapeData?.height) ? shapeEl.shapeData.height : shapeEl.offsetHeight;
  const spaceAbove = shapeY;
  const spaceBelow = Math.max(0, canvasState.height - (shapeY + shapeHeight));

  controlsEl.style.bottom = "auto";

  if (spaceAbove >= controlsHeight + 10) {
    controlsEl.style.left = "8px";
    controlsEl.style.right = "8px";
    controlsEl.style.top = `-${controlsHeight + 8}px`;
    return;
  }

  if (spaceBelow >= controlsHeight + 10) {
    controlsEl.style.left = "8px";
    controlsEl.style.right = "8px";
    controlsEl.style.top = `${shapeHeight + 8}px`;
    return;
  }

  controlsEl.style.left = `${(Number.isFinite(shapeEl.shapeData?.width) ? shapeEl.shapeData.width : shapeEl.offsetWidth) + 8}px`;
  controlsEl.style.right = "auto";
  controlsEl.style.top = "0px";
}

function finishShapeLabelEdit(shapeEl, labelEl, controlsEl, { restorePrevious = false } = {}) {
  if (!shapeEl || !labelEl) return;

  const previousLabelHtml = labelEl.dataset.previousLabelHtml || "";
  const nextLabelHtml = restorePrevious ? previousLabelHtml : (labelEl.innerHTML || "").trim();

  shapeEl.classList.remove("is-editing");
  labelEl.contentEditable = "false";
  labelEl.innerHTML = nextLabelHtml;
  shapeEl.shapeData.label = nextLabelHtml;
  if (controlsEl) {
    controlsEl.classList.add("hidden");
    controlsEl.style.left = "8px";
    controlsEl.style.right = "8px";
    controlsEl.style.top = "-78px";
  }

  if (currentEditingShapeElement === shapeEl) {
    currentEditingShapeElement = null;
    currentEditingShapeLabel = null;
    currentEditingShapeControls = null;
  }

  saveCurrentSpaceState();
}

function enterShapeLabelEdit(shapeEl, labelEl, controlsEl) {
  if (!shapeEl || !labelEl) return;

  if (currentEditingShapeElement && currentEditingShapeElement !== shapeEl) {
    finishShapeLabelEdit(currentEditingShapeElement, currentEditingShapeLabel, currentEditingShapeControls);
  }

  shapeEl.classList.add("is-editing");
  labelEl.dataset.previousLabelHtml = labelEl.innerHTML || "";
  labelEl.contentEditable = "true";
  if (controlsEl) {
    controlsEl.classList.remove("hidden");
    requestAnimationFrame(() => positionShapeEditControls(shapeEl, controlsEl));
  }

  currentEditingShapeElement = shapeEl;
  currentEditingShapeLabel = labelEl;
  currentEditingShapeControls = controlsEl || null;

  labelEl.focus();

  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(labelEl);
  selection.removeAllRanges();
  selection.addRange(range);
}

function createCanvasShapeElement(shapeData) {
  const template = getShapeTemplate(shapeData.type);
  const shapeEl = document.createElement("div");
  shapeEl.className = `canvas-shape-item canvas-shape-type-${shapeData.type || "rectangle"}`;
  shapeEl.shapeData = {
    ...shapeData,
    type: shapeData.type || "rectangle",
    label: typeof shapeData.label === "string" ? shapeData.label.trim() : "",
    x: Number.isFinite(shapeData.x) ? shapeData.x : 24,
    y: Number.isFinite(shapeData.y) ? shapeData.y : 24,
    width: Number.isFinite(shapeData.width) ? shapeData.width : template.width,
    height: Number.isFinite(shapeData.height) ? shapeData.height : template.height,
    zIndex: Number.isFinite(shapeData.zIndex) ? shapeData.zIndex : null
  };

  if (shapeData.isGrouped === true && typeof shapeData.groupId === "string" && shapeData.groupId.trim()) {
    shapeEl.shapeData.groupId = shapeData.groupId.trim();
    shapeEl.shapeData.isGrouped = true;
    shapeEl.dataset.groupId = shapeEl.shapeData.groupId;
    shapeEl.dataset.isGrouped = "true";
  }

  if (Number.isFinite(shapeEl.shapeData.zIndex)) {
    highestNoteZIndex = Math.max(highestNoteZIndex, shapeEl.shapeData.zIndex);
    shapeEl.style.zIndex = String(shapeEl.shapeData.zIndex);
  }

  const shapeSvg = createShapeSVG(shapeData.type || "rectangle");
  shapeEl.appendChild(shapeSvg);

  const shapeSurface = document.createElement("div");
  shapeSurface.className = "canvas-shape-surface";

  const shapeLabel = document.createElement("div");
  shapeLabel.className = "canvas-shape-label";
  shapeLabel.innerHTML = shapeEl.shapeData.label || "";
  shapeSurface.appendChild(shapeLabel);
  shapeEl.appendChild(shapeSurface);

  const shapeEditControls = document.createElement("div");
  shapeEditControls.className = "format-toolbar note-edit-controls shape-edit-controls hidden";
  shapeEditControls.innerHTML = `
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
      <option value="'Times New Roman'">Times New Roman</option>
      <option value="'Trebuchet MS'">Trebuchet MS</option>
      <option value="Impact">Impact</option>
      <option value="'Comic Sans MS'">Comic Sans</option>
      <option value="Tahoma">Tahoma</option>
      <option value="Garamond">Garamond</option>
    </select>
    <select class="font-size-select format-select" title="Tamaño">
      <option value="8px">8</option>
      <option value="10px">10</option>
      <option value="12px">12</option>
      <option value="14px" selected>14</option>
      <option value="16px">16</option>
      <option value="18px">18</option>
      <option value="22px">22</option>
      <option value="28px">28</option>
      <option value="36px">36</option>
      <option value="48px">48</option>
      <option value="72px">72</option>
    </select>
  `;
  setupFormatToolbar(shapeEditControls, shapeLabel);
  shapeEl.appendChild(shapeEditControls);

  shapeEl.addEventListener("dblclick", (event) => {
    event.preventDefault();
    event.stopPropagation();
    enterShapeLabelEdit(shapeEl, shapeLabel, shapeEditControls);
  });

  shapeLabel.addEventListener("blur", (event) => {
    if (shapeLabel.contentEditable !== "true") return;

    const nextFocusTarget = event.relatedTarget;
    if (nextFocusTarget && (shapeEl.contains(nextFocusTarget) || shapeEditControls.contains(nextFocusTarget))) {
      return;
    }

    // Let focus settle so toolbar interactions (especially selects) do not close edit mode.
    setTimeout(() => {
      if (!shapeEl.classList.contains("is-editing")) return;
      const activeEl = document.activeElement;
      if (activeEl && (shapeEl.contains(activeEl) || shapeEditControls.contains(activeEl))) {
        return;
      }
      finishShapeLabelEdit(shapeEl, shapeLabel, shapeEditControls);
    }, 0);
  });

  shapeLabel.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      shapeLabel.blur();
    }

    if (event.key === "Escape") {
      event.preventDefault();
      finishShapeLabelEdit(shapeEl, shapeLabel, shapeEditControls, { restorePrevious: true });
      shapeLabel.blur();
    }
  });

  shapeEl.addEventListener("mousedown", (event) => {
    if (event.button !== 0) return;
    if (canvasState.spacePressed) return;
    if (event.detail > 1) return;

    const editableTarget = event.target.closest("[contenteditable='true']");
    if (editableTarget) return;
    const toolbarTarget = event.target.closest("button, input, select, textarea, .shape-edit-controls");
    if (toolbarTarget) return;

    const resizeDirection = getResizeDirection(shapeEl, event);

    event.preventDefault();
    event.stopPropagation();
    if (startGroupedDrag(shapeEl, event.clientX, event.clientY)) return;

    bringCanvasShapeToFront(shapeEl);

    if (resizeDirection) {
      shapeResizeState.active = true;
      shapeResizeState.shapeEl = shapeEl;
      shapeResizeState.startClientX = event.clientX;
      shapeResizeState.startClientY = event.clientY;
      shapeResizeState.startX = shapeEl.shapeData.x || 0;
      shapeResizeState.startY = shapeEl.shapeData.y || 0;
      shapeResizeState.startWidth = shapeEl.shapeData.width || template.width;
      shapeResizeState.startHeight = shapeEl.shapeData.height || template.height;
      shapeResizeState.direction = resizeDirection;
      shapeResizeState.moved = false;
      shapeEl.style.cursor = getResizeCursor(resizeDirection);
      return;
    }

    shapeDragState.active = true;
    shapeDragState.shapeEl = shapeEl;
    shapeDragState.startClientX = event.clientX;
    shapeDragState.startClientY = event.clientY;
    shapeDragState.startX = shapeEl.shapeData.x || 0;
    shapeDragState.startY = shapeEl.shapeData.y || 0;
    shapeDragState.moved = false;
    draggedCanvasShapeElement = shapeEl;
    shapeEl.classList.add("dragging");
  });

  shapeEl.addEventListener("mousemove", (event) => {
    if (shapeResizeState.active || shapeDragState.active || shapeEl.classList.contains("is-editing")) return;
    const resizeDirection = getResizeDirection(shapeEl, event);
    shapeEl.style.cursor = resizeDirection ? getResizeCursor(resizeDirection) : "grab";
  });

  shapeEl.addEventListener("mouseleave", () => {
    if (shapeResizeState.active || shapeDragState.active || shapeEl.classList.contains("is-editing")) return;
    shapeEl.style.cursor = "grab";
  });

  applyCanvasShapeRect(
    shapeEl,
    shapeEl.shapeData.x,
    shapeEl.shapeData.y,
    shapeEl.shapeData.width,
    shapeEl.shapeData.height
  );

  if (!Number.isFinite(shapeEl.shapeData.zIndex)) {
    bringCanvasShapeToFront(shapeEl);
  }

  return shapeEl;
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
    if (startGroupedDrag(noteDiv, event.clientX, event.clientY)) return;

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

if (canvasZoomInBtn) {
  canvasZoomInBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    applyZoomAtViewportCenter(1.16);
  });
}

if (canvasZoomOutBtn) {
  canvasZoomOutBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    applyZoomAtViewportCenter(1 / 1.16);
  });
}

document.addEventListener("mousedown", (event) => {
  if (!spacesList) return;
  if (event.target.closest(".space-actions-menu")) return;
  if (event.target.closest(".space-list-row")) return;
  closeAllSpaceActionMenus();
});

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

if (addShapeBtn && shapePickerPanel) {
  initializeShapePickerPreviews();

  const setShapePickerOpen = (isOpen) => {
    shapePickerPanel.classList.toggle("hidden", !isOpen);
    addShapeBtn.setAttribute("aria-expanded", String(isOpen));

    if (!isOpen) {
      if (shapePickerSearchInput) {
        shapePickerSearchInput.value = "";
      }
      filterShapePickerOptions("");
    }
  };

  addShapeBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    if (!getActiveSpace()) return;
    const willOpen = shapePickerPanel.classList.contains("hidden");
    setShapePickerOpen(willOpen);
    if (willOpen && shapePickerSearchInput) {
      shapePickerSearchInput.focus();
    }
  });

  shapePickerPanel.addEventListener("mousedown", (event) => {
    event.stopPropagation();
  });

  if (shapePickerSearchInput) {
    shapePickerSearchInput.addEventListener("input", (event) => {
      filterShapePickerOptions(event.target.value || "");
    });
  }

  shapeOptions.forEach((option) => {
    option.addEventListener("mousedown", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!getActiveSpace()) return;
      startShapePaletteDrag(option.dataset.shapeType || "rectangle", event.clientX, event.clientY);
    });
  });

  document.addEventListener("mousedown", (event) => {
    if (shapePickerPanel.classList.contains("hidden")) return;
    if (shapePickerPanel.contains(event.target)) return;
    if (addShapeBtn.contains(event.target)) return;
    setShapePickerOpen(false);
  });
}

document.addEventListener("mousedown", (event) => {
  if (!currentEditingNoteElement) return;
  if (noteDragState.active || noteResizeState.active) return;

  if (!currentEditingNoteElement.contains(event.target)) {
    exitInlineEditMode(currentEditingNoteElement, true);
  }
}, true);

document.addEventListener("mousedown", (event) => {
  if (!currentEditingShapeElement || !currentEditingShapeLabel) return;
  if (shapeDragState.active || shapeResizeState.active || groupedDragState.active) return;

  if (!currentEditingShapeElement.contains(event.target)) {
    finishShapeLabelEdit(currentEditingShapeElement, currentEditingShapeLabel, currentEditingShapeControls);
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

  if (noteData.isGrouped === true && typeof noteData.groupId === "string" && noteData.groupId.trim()) {
    noteDiv.noteData.groupId = noteData.groupId.trim();
    noteDiv.noteData.isGrouped = true;
    noteDiv.dataset.groupId = noteDiv.noteData.groupId;
    noteDiv.dataset.isGrouped = "true";
  }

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
      <option value="'Times New Roman'">Times New Roman</option>
      <option value="'Trebuchet MS'">Trebuchet MS</option>
      <option value="Impact">Impact</option>
      <option value="'Comic Sans MS'">Comic Sans</option>
      <option value="Tahoma">Tahoma</option>
      <option value="Garamond">Garamond</option>
    </select>
    <select class="font-size-select format-select" title="Tamaño">
      <option value="8px">8</option>
      <option value="10px">10</option>
      <option value="12px">12</option>
      <option value="14px" selected>14</option>
      <option value="16px">16</option>
      <option value="18px">18</option>
      <option value="22px">22</option>
      <option value="28px">28</option>
      <option value="36px">36</option>
      <option value="48px">48</option>
      <option value="72px">72</option>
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
  favoriteImg.src = "styles/images/icons/bookmark.png";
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
