/**
 * Showreel Folder Studio:
 * - Mode 1: Create a new Project Folder with a main Video or Image.
 * - Mode 2: Add extra Videos or Images into an existing Project Folder.
 */
(function () {
  const { slugify, showToast, escapeHtml } = window.AppUtils;

  let isLocalServer = false;
  let pendingMediaFile = null;
  let currentMode = "new-folder";

  const modeBtns = document.querySelectorAll(".mode-btn");
  const folderPickerWrap = document.getElementById("folder-picker-wrap");
  const folderSelect = document.getElementById("target-folder-select");
  const folderOnlyFields = document.querySelectorAll(".folder-only-field");
  const importBoxTitle = document.getElementById("import-box-title");
  const importMediaInput = document.getElementById("import-video-file");
  const selectedMediaInfo = document.getElementById("selected-video-info");
  const selectedImagePreview = document.getElementById("selected-image-preview");
  const reelTitleInput = document.getElementById("reel-title");
  const reelCategorySelect = document.getElementById("reel-category");
  const reelYearInput = document.getElementById("reel-year");
  const reelSoftwareInput = document.getElementById("reel-software");
  const reelUrlInput = document.getElementById("reel-url");
  const reelDescInput = document.getElementById("reel-description");
  const saveReelBtn = document.getElementById("save-reel-btn");

  function setMode(mode) {
    currentMode = mode;
    modeBtns.forEach((b) => b.classList.toggle("active", b.getAttribute("data-mode") === mode));

    const isAddMode = mode === "add-to-folder";
    folderPickerWrap.style.display = isAddMode ? "block" : "none";
    folderOnlyFields.forEach((el) => {
      el.style.display = isAddMode ? "none" : "block";
    });

    if (isAddMode) {
      importBoxTitle.textContent = "Import Ảnh / Video phụ để thêm vào Folder dự án";
      saveReelBtn.textContent = "Lưu vào Folder đã chọn";
    } else {
      importBoxTitle.textContent = "Import Video hoặc Ảnh CHÍNH cho Folder Dự án mới";
      saveReelBtn.textContent = "Tạo Folder Dự án";
    }
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => setMode(btn.getAttribute("data-mode")));
  });

  async function loadExistingFolders(preselectId) {
    try {
      const res = await fetch("data/showreels.json", { cache: "no-cache" });
      if (!res.ok) throw new Error();
      const folders = await res.json();
      if (!Array.isArray(folders) || !folders.length) {
        folderSelect.innerHTML = `<option value="">Chưa có folder dự án nào</option>`;
        return;
      }
      folderSelect.innerHTML = folders
        .map((f) => {
          const count = Array.isArray(f.items) ? f.items.length : 0;
          const cat = String(f.category || "3D").toUpperCase();
          return `<option value="${escapeHtml(f.id)}">[${escapeHtml(cat)}] ${escapeHtml(f.title)} (${count} media phụ)</option>`;
        })
        .join("");

      if (preselectId && folders.some((f) => f.id === preselectId)) {
        folderSelect.value = preselectId;
      }
    } catch {
      folderSelect.innerHTML = `<option value="">Không tải được danh sách folder</option>`;
    }
  }

  async function checkLocalServer() {
    const badge = document.getElementById("server-status");
    const lockNotice = document.getElementById("admin-lock-notice");
    const studioWrap = document.getElementById("admin-studio-wrap");
    const isLocalHost = location.hostname === "localhost" || location.hostname === "127.0.0.1";

    if (isLocalHost) {
      try {
        const res = await fetch("/api/ping", { cache: "no-cache" });
        if (res.ok) {
          const data = await res.json();
          if (data && data.ok) {
            isLocalServer = true;
            badge.innerHTML = `<span class="status-dot"></span><span>Localhost: Lưu &amp; Import trực tiếp</span>`;
            return;
          }
        }
      } catch {
        // Fallback below
      }
    }

    isLocalServer = false;
    if (studioWrap) studioWrap.style.display = "none";
    if (lockNotice) lockNotice.style.display = "block";
  }

  importMediaInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    pendingMediaFile = file;
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
    const isImg = file.type.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(file.name);

    selectedMediaInfo.style.display = "block";
    selectedMediaInfo.textContent = `Đã chọn ${isImg ? "ảnh" : "video"}: ${file.name} (${sizeMB} MB)`;

    if (isImg && selectedImagePreview) {
      selectedImagePreview.src = URL.createObjectURL(file);
      selectedImagePreview.style.display = "block";
    } else if (selectedImagePreview) {
      selectedImagePreview.style.display = "none";
    }

    if (!reelTitleInput.value.trim()) {
      reelTitleInput.value = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
    }
    showToast(`Đã chọn ${isImg ? "ảnh" : "video"} ${file.name}`);
  });

  saveReelBtn.addEventListener("click", async () => {
    const title = reelTitleInput.value.trim();
    const description = reelDescInput.value.trim();
    let mediaUrl = reelUrlInput.value.trim();
    let mediaType = /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(mediaUrl) ? "image" : "video";

    if (currentMode === "add-to-folder" && !folderSelect.value) {
      showToast("Vui lòng chọn Folder Dự án muốn thêm vào!");
      return;
    }

    if (!title) {
      showToast("Vui lòng nhập Tiêu đề!");
      reelTitleInput.focus();
      return;
    }

    if (!pendingMediaFile && !mediaUrl) {
      showToast("Vui lòng chọn file video/ảnh hoặc dán link!");
      return;
    }

    if (!isLocalServer) {
      showToast("Mở web trên localhost (start-localhost.bat) để lưu trực tiếp.");
      return;
    }

    saveReelBtn.disabled = true;
    saveReelBtn.textContent = "Đang lưu...";

    try {
      if (pendingMediaFile) {
        const upRes = await fetch(`/api/upload-media?filename=${encodeURIComponent(pendingMediaFile.name)}`, {
          method: "POST",
          body: pendingMediaFile
        });
        const upData = await upRes.json();
        if (!upRes.ok || !upData.ok) throw new Error("Upload media failed");
        mediaUrl = upData.mediaUrl || upData.videoUrl;
        mediaType = upData.mediaType || mediaType;
      }

      if (currentMode === "add-to-folder") {
        const folderId = folderSelect.value;
        const payload = {
          folderId,
          id: slugify(title) + "-" + Date.now().toString().slice(-4),
          title,
          description,
          mediaUrl,
          mediaType
        };
        const res = await fetch("/api/add-folder-item", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error("Add folder item failed");

        showToast(`Đã thêm "${title}" vào folder thành công!`);
        await loadExistingFolders(folderId);
      } else {
        const payload = {
          id: slugify(title) + "-" + Date.now().toString().slice(-4),
          category: reelCategorySelect ? reelCategorySelect.value : "3D",
          title,
          description,
          videoUrl: mediaUrl,
          mediaUrl,
          mediaType,
          software: (reelSoftwareInput.value || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          year: reelYearInput.value.trim() || String(new Date().getFullYear())
        };
        const res = await fetch("/api/save-showreel", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error("Save showreel failed");

        showToast(`Đã tạo Folder Dự án "${title}" thành công!`);
        await loadExistingFolders(data.id);
      }

      pendingMediaFile = null;
      selectedMediaInfo.style.display = "none";
      if (selectedImagePreview) selectedImagePreview.style.display = "none";
      reelTitleInput.value = "";
      reelDescInput.value = "";
      reelUrlInput.value = "";
    } catch {
      showToast("Lỗi khi lưu dữ liệu.");
    } finally {
      saveReelBtn.disabled = false;
      setMode(currentMode);
    }
  });

  document.addEventListener("DOMContentLoaded", async () => {
    reelYearInput.value = String(new Date().getFullYear());
    const params = new URLSearchParams(window.location.search);
    const folderId = params.get("folder");

    await checkLocalServer();
    await loadExistingFolders(folderId);

    if (folderId) {
      setMode("add-to-folder");
    } else {
      setMode("new-folder");
    }
  });
})();
