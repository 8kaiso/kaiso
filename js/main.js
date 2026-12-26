/**
 * Renders the VFX portfolio, Showreel (videos & images), and CV timeline on index.html.
 */
(function () {
  const { escapeHtml } = window.AppUtils;
  const cfg = window.SITE_CONFIG || {};

  function renderProfile() {
    document.title = `${cfg.name || "VFX Portfolio"} — ${cfg.role || "Showreel & CV"}`;

    const statusBadge = document.getElementById("hero-status");
    if (statusBadge) {
      if (cfg.availableForWork) {
        statusBadge.innerHTML = `<span class="status-dot"></span><span>${escapeHtml(cfg.availableText || "Available")}</span>`;
      } else {
        statusBadge.style.display = "none";
      }
    }

    const nameEl = document.getElementById("hero-name");
    if (nameEl) nameEl.textContent = cfg.name || "VFX Artist";

    const roleEl = document.getElementById("hero-role");
    if (roleEl) roleEl.textContent = cfg.role || "";

    const bioEl = document.getElementById("hero-bio");
    if (bioEl) bioEl.textContent = cfg.bio || "";

    const avatarEl = document.getElementById("hero-avatar");
    if (avatarEl && cfg.avatar) {
      avatarEl.src = cfg.avatar;
      avatarEl.alt = cfg.name || "Avatar";
    }

    const socialsEl = document.getElementById("hero-socials");
    if (socialsEl && cfg.socials) {
      const labels = {
        artstation: "ArtStation",
        vimeo: "Vimeo",
        youtube: "YouTube",
        linkedin: "LinkedIn",
        github: "GitHub",
        email: "Email"
      };
      socialsEl.innerHTML = Object.entries(cfg.socials)
        .filter(([, url]) => Boolean(url))
        .map(([key, url]) => {
          const isExternal = !url.startsWith("mailto:");
          return `<a class="social-pill" href="${escapeHtml(url)}" ${
            isExternal ? 'target="_blank" rel="noopener noreferrer"' : ""
          }>${escapeHtml(labels[key] || key)}</a>`;
        })
        .join("");
    }
  }

  function isImageUrl(url, mediaType) {
    if (mediaType === "image") return true;
    return /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(String(url || "").trim());
  }

  function buildMediaHtml(item) {
    const raw = String(item.mediaUrl || item.videoUrl || "").trim();
    const title = item.title || "Showreel";
    if (!raw) return `<div class="empty-state">Chưa có video hoặc ảnh.</div>`;

    if (isImageUrl(raw, item.mediaType)) {
      return `<img class="showreel-img" src="${escapeHtml(raw)}" alt="${escapeHtml(title)}" loading="lazy" data-lightbox-src="${escapeHtml(raw)}" data-lightbox-title="${escapeHtml(title)}" />`;
    }

    // YouTube
    const ytMatch = raw.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    if (ytMatch) {
      return `<iframe src="https://www.youtube.com/embed/${escapeHtml(ytMatch[1])}" title="${escapeHtml(title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
    }

    // Vimeo
    const vimeoMatch = raw.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeoMatch) {
      return `<iframe src="https://player.vimeo.com/video/${escapeHtml(vimeoMatch[1])}" title="${escapeHtml(title)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
    }

    // Direct MP4 / WebM / local video file
    return `<video controls preload="metadata" playsinline><source src="${escapeHtml(raw)}" />Trình duyệt của bạn không hỗ trợ phát video.</video>`;
  }

  function openLightbox(src, title) {
    let modal = document.getElementById("showreel-lightbox");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "showreel-lightbox";
      modal.className = "lightbox-modal";
      modal.innerHTML = `
        <button type="button" class="lightbox-close" aria-label="Đóng">✕</button>
        <img class="lightbox-img" src="" alt="" />
        <div class="lightbox-caption"></div>
      `;
      document.body.appendChild(modal);
      modal.addEventListener("click", (e) => {
        if (e.target === modal || e.target.classList.contains("lightbox-close")) {
          modal.classList.remove("open");
        }
      });
    }
    modal.querySelector(".lightbox-img").src = src;
    modal.querySelector(".lightbox-img").alt = title || "";
    modal.querySelector(".lightbox-caption").textContent = title || "";
    modal.classList.add("open");
  }

  let allReels = [];
  let activeCategory = "ALL";
  let activeView = localStorage.getItem("showreel-view") || "grid";
  const isLocalAdmin = location.hostname === "localhost" || location.hostname === "127.0.0.1";

  function renderReelCardHtml(item, idx) {
    const tagsHtml = (item.software || [])
      .map((s) => `<span class="tag">${escapeHtml(s)}</span>`)
      .join("");
    const extraCount = Array.isArray(item.items) ? item.items.length : 0;
    const countLabel = extraCount > 0 ? `+${extraCount} ảnh / video trong folder` : "Folder dự án";
    const cat = String(item.category || "3D").toUpperCase();
    return `
      <article class="video-card ma-reveal" style="transition-delay: ${Math.min(idx * 0.12, 0.36)}s">
        <span class="sr-corner sr-tl" aria-hidden="true"></span>
        <span class="sr-corner sr-tr" aria-hidden="true"></span>
        <span class="sr-corner sr-bl" aria-hidden="true"></span>
        <span class="sr-corner sr-br" aria-hidden="true"></span>
        <div class="video-wrapper">
          ${buildMediaHtml(item)}
        </div>
        <div class="video-body">
          <div class="video-meta">
            <span>${escapeHtml(cat)}${item.year ? ` • ${escapeHtml(item.year)}` : ""}</span>
            <span class="folder-count-badge">${escapeHtml(countLabel)}</span>
          </div>
          <h3 class="folder-open-trigger" data-folder-id="${escapeHtml(item.id)}">${escapeHtml(item.title)}</h3>
          <p class="video-desc">${escapeHtml(item.description)}</p>
          <div class="tag-row">${tagsHtml}</div>
          <div class="folder-card-footer">
            <button type="button" class="btn btn-outline btn-sm folder-open-trigger" data-folder-id="${escapeHtml(item.id)}">
              Mở Folder Dự án (${extraCount + 1}) →
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderShowreels() {
    const container = document.getElementById("showreel-sections");
    if (!container) return;

    if (!allReels.length) {
      container.innerHTML = `<div class="empty-state">Chưa có folder dự án nào. Bấm <strong>+ Thêm Video / Ảnh</strong> để tạo mới.</div>`;
      return;
    }

    const normalizeCat = (c) => String(c || "3D").trim().toUpperCase();
    const categories = [
      { key: "3D", label: "3D", empty: "Chưa có dự án 3D nào." },
      { key: "2D", label: "2D", empty: "Chưa có dự án 2D nào." },
      { key: "STYLE LIST", label: "Style List", empty: "Chưa có dự án Style List nào." }
    ];

    const listClass = activeView === "list" ? "is-list" : "";
    const blocks = [];
    categories.forEach(({ key, label, empty }) => {
      if (activeCategory === "ALL" || activeCategory === key) {
        const list = allReels.filter((r) => normalizeCat(r.category) === key);
        blocks.push(`
          <div class="showreel-cat-block">
            <h3 class="showreel-cat-heading ma-reveal">${escapeHtml(label)} <span>(${list.length} dự án)</span></h3>
            ${
              list.length
                ? `<div class="showreel-grid ${listClass}">${list.map((item, idx) => renderReelCardHtml(item, idx)).join("")}</div>`
                : `<div class="empty-state">${escapeHtml(empty)}</div>`
            }
          </div>
        `);
      }
    });

    container.innerHTML = blocks.join("");

    container.querySelectorAll(".showreel-img").forEach((img) => {
      img.addEventListener("click", () => {
        openLightbox(img.getAttribute("data-lightbox-src"), img.getAttribute("data-lightbox-title"));
      });
    });

    container.querySelectorAll(".folder-open-trigger").forEach((el) => {
      el.addEventListener("click", () => {
        openFolderModal(el.getAttribute("data-folder-id"));
      });
    });

    if (window.MaMotion) window.MaMotion.refreshReveals();
  }

  function initShowreelFilters() {
    const filterBar = document.getElementById("showreel-filter");
    if (filterBar) {
      filterBar.querySelectorAll(".filter-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCategory = btn.getAttribute("data-cat") || "ALL";
          filterBar.querySelectorAll(".filter-tab").forEach((b) => {
            b.classList.toggle("active", b === btn);
          });
          renderShowreels();
        });
      });
    }

    const viewToggle = document.getElementById("showreel-view-toggle");
    if (viewToggle) {
      const updateViewBtns = () => {
        viewToggle.querySelectorAll(".view-btn").forEach((b) => {
          b.classList.toggle("active", b.getAttribute("data-view") === activeView);
        });
      };
      updateViewBtns();
      viewToggle.querySelectorAll(".view-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeView = btn.getAttribute("data-view") || "grid";
          localStorage.setItem("showreel-view", activeView);
          updateViewBtns();
          document.querySelectorAll(".showreel-grid").forEach((grid) => {
            grid.classList.toggle("is-list", activeView === "list");
          });
        });
      });
    }
  }

  function openFolderModal(folderId) {
    const folder = allReels.find((r) => r.id === folderId);
    if (!folder) return;

    let modal = document.getElementById("project-folder-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "project-folder-modal";
      modal.className = "folder-modal";
      modal.innerHTML = `<div class="folder-dialog" role="dialog" aria-modal="true"></div>`;
      document.body.appendChild(modal);

      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeFolderModal();
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("open")) {
          closeFolderModal();
        }
      });
    }

    const dialog = modal.querySelector(".folder-dialog");
    const items = Array.isArray(folder.items) ? folder.items : [];
    const tagsHtml = (folder.software || [])
      .map((s) => `<span class="tag">${escapeHtml(s)}</span>`)
      .join("");

    const galleryHtml = items.length
      ? `<div class="folder-gallery">
          ${items
            .map(
              (sub) => `
              <article class="folder-sub-card">
                <div class="video-wrapper">
                  ${buildMediaHtml(sub)}
                </div>
                <div class="folder-sub-body">
                  <h4>${escapeHtml(sub.title || "Media")}</h4>
                  ${sub.description ? `<p>${escapeHtml(sub.description)}</p>` : ""}
                </div>
              </article>
            `
            )
            .join("")}
        </div>`
      : `<div class="empty-state">Folder này chưa có ảnh hoặc video phụ nào. Bấm <strong>+ Thêm vào folder này</strong> để tải lên.</div>`;

    dialog.innerHTML = `
      <div class="folder-header">
        <div>
          <div class="video-meta" style="margin-bottom: 6px;">
            <span>PROJECT FOLDER ${folder.year ? `• ${escapeHtml(folder.year)}` : ""}</span>
          </div>
          <h2 class="folder-title">${escapeHtml(folder.title)}</h2>
          <p class="folder-desc">${escapeHtml(folder.description)}</p>
          <div class="tag-row" style="margin-bottom:0">${tagsHtml}</div>
        </div>
        <div class="folder-header-actions">
          ${isLocalAdmin ? `<a href="editor.html?folder=${encodeURIComponent(folder.id)}" class="btn btn-outline btn-sm">+ Thêm vào folder này</a>` : ""}
          <button type="button" class="folder-close-btn" aria-label="Đóng">✕</button>
        </div>
      </div>

      <div class="folder-section-label">Tác phẩm chính (Main Showreel)</div>
      <div class="folder-main-media">
        <div class="video-wrapper">
          ${buildMediaHtml(folder)}
        </div>
      </div>

      <div class="folder-section-label">Ảnh &amp; Video trong Folder (${items.length})</div>
      ${galleryHtml}
    `;

    dialog.querySelector(".folder-close-btn").addEventListener("click", closeFolderModal);
    dialog.querySelectorAll(".showreel-img").forEach((img) => {
      img.addEventListener("click", (e) => {
        e.stopPropagation();
        openLightbox(img.getAttribute("data-lightbox-src"), img.getAttribute("data-lightbox-title"));
      });
    });

    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeFolderModal() {
    const modal = document.getElementById("project-folder-modal");
    if (!modal) return;
    modal.querySelectorAll("video").forEach((v) => v.pause());
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }

  async function loadShowreels() {
    const container = document.getElementById("showreel-sections");
    if (!container) return;

    try {
      const res = await fetch("data/showreels.json", { cache: "no-cache" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const reels = await res.json();
      allReels = Array.isArray(reels) ? reels : [];
      renderShowreels();
    } catch {
      container.innerHTML = `<div class="empty-state">Không thể tải danh sách showreel (<code>data/showreels.json</code>).</div>`;
    }
  }

  function getSoftwareIcon(name) {
    const key = String(name || "").toLowerCase();
    if (key.includes("blender")) {
      return `<svg class="software-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13" cy="14" r="5"/><circle cx="13" cy="14" r="2" fill="currentColor"/><path d="M9.5 10.5L5 6M13 9V4M7.5 14H3"/></svg>`;
    }
    if (key.includes("unreal")) {
      return `<svg class="software-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 8v6.5a3 3 0 0 0 6 0V8"/></svg>`;
    }
    if (key.includes("after effects")) {
      return `<span class="software-badge-icon" aria-hidden="true">Ae</span>`;
    }
    if (key.includes("illustrator")) {
      return `<span class="software-badge-icon" aria-hidden="true">Ai</span>`;
    }
    if (key.includes("photoshop")) {
      return `<span class="software-badge-icon" aria-hidden="true">Ps</span>`;
    }
    if (key.includes("substance")) {
      return `<span class="software-badge-icon" aria-hidden="true">Pt</span>`;
    }
    if (key.includes("zbrush")) {
      return `<span class="software-badge-icon" aria-hidden="true">Zb</span>`;
    }
    return `<svg class="software-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/></svg>`;
  }

  function renderCV() {
    const actionsEl = document.getElementById("cv-actions");
    if (actionsEl) {
      if (cfg.cvPdfUrl) {
        actionsEl.innerHTML = `<a href="${escapeHtml(cfg.cvPdfUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Tải CV (PDF)</a>`;
      } else {
        actionsEl.innerHTML = `<button type="button" id="print-cv-btn" class="btn btn-outline btn-sm">In / Lưu CV PDF</button>`;
        const printBtn = document.getElementById("print-cv-btn");
        if (printBtn) printBtn.addEventListener("click", () => window.print());
      }
    }

    const softwareEl = document.getElementById("software-list");
    if (softwareEl && Array.isArray(cfg.software)) {
      softwareEl.innerHTML = cfg.software
        .map((item) => `<span class="skill-tag software-tag">${getSoftwareIcon(item)}<span>${escapeHtml(item)}</span></span>`)
        .join("");
    }

    const skillsEl = document.getElementById("skills-list");
    if (skillsEl && Array.isArray(cfg.skills)) {
      skillsEl.innerHTML = cfg.skills
        .map((skill) => `<span class="skill-tag">${escapeHtml(skill)}</span>`)
        .join("");
    }

    const frameMarkup = `
      <span class="g-corner g-tl" aria-hidden="true"></span>
      <span class="g-corner g-tr" aria-hidden="true"></span>
      <span class="g-corner g-bl" aria-hidden="true"></span>
      <span class="g-corner g-br" aria-hidden="true"></span>
      <span class="g-crest g-ct" aria-hidden="true"></span>
      <span class="g-crest g-cb" aria-hidden="true"></span>
      <span class="g-crest g-cl" aria-hidden="true"></span>
      <span class="g-crest g-cr" aria-hidden="true"></span>
      <span class="g-edge g-top" aria-hidden="true"></span>
      <span class="g-edge g-bottom" aria-hidden="true"></span>
      <span class="g-edge g-left" aria-hidden="true"></span>
      <span class="g-edge g-right" aria-hidden="true"></span>
    `;

    const personalEl = document.getElementById("cv-personal");
    if (personalEl && Array.isArray(cfg.personalInfo)) {
      personalEl.classList.add("cv-exp-list");
      const rowsHtml = cfg.personalInfo
        .map(
          (row) => `
            <div class="personal-row">
              <span class="personal-label">${escapeHtml(row.label)}</span>
              <span class="personal-value">${escapeHtml(row.value)}</span>
            </div>
          `
        )
        .join("");

      personalEl.innerHTML = `
        <div class="cv-item cv-exp-frame">
          ${frameMarkup}
          <div class="cv-exp-content">
            <div class="personal-info-grid">${rowsHtml}</div>
          </div>
        </div>
      `;
    }

    const expEl = document.getElementById("cv-experience");
    if (expEl && Array.isArray(cfg.experience)) {
      expEl.classList.add("cv-exp-list");
      expEl.innerHTML = cfg.experience
        .map((job) => {
          const bullets = (job.highlights || [])
            .map((h) => `<li>${escapeHtml(h)}</li>`)
            .join("");
          return `
            <div class="cv-item cv-exp-frame">
              ${frameMarkup}
              <div class="cv-exp-content">
                <span class="cv-period">${escapeHtml(job.period)}</span>
                <h4>${escapeHtml(job.role)}</h4>
                <div class="cv-company">${escapeHtml(job.company)}${job.location ? ` • ${escapeHtml(job.location)}` : ""}</div>
                ${bullets ? `<ul class="cv-highlights">${bullets}</ul>` : ""}
              </div>
            </div>
          `;
        })
        .join("");
    }

    const eduEl = document.getElementById("cv-education");
    if (eduEl && Array.isArray(cfg.education)) {
      eduEl.classList.add("cv-exp-list");
      eduEl.innerHTML = cfg.education
        .map((edu) => {
          return `
            <div class="cv-item cv-exp-frame">
              ${frameMarkup}
              <div class="cv-exp-content">
                <span class="cv-period">${escapeHtml(edu.period)}</span>
                <h4>${escapeHtml(edu.degree)}</h4>
                <div class="cv-company">${escapeHtml(edu.school)}</div>
                ${edu.details ? `<p class="card-desc" style="margin:0">${escapeHtml(edu.details)}</p>` : ""}
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (isLocalAdmin) {
      document.body.classList.add("is-admin");
    }
    renderProfile();
    initShowreelFilters();
    loadShowreels();
    renderCV();
  });
})();
