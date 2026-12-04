document.addEventListener("DOMContentLoaded", function () {
    const OWNER_EMAIL = "tammyhoang3711@gmail.com";

    let sfxEnabled = localStorage.getItem("bobtubeSfx") !== "off";
    const sfxToggleBtn = document.getElementById("sfx-toggle");
    const flipSound = document.getElementById("flip-sound");
    const likeSound = document.getElementById("like-sound");

    function updateSfxButton() {
        if (sfxToggleBtn) {
            sfxToggleBtn.textContent = sfxEnabled ? "🔊 SFX: On" : "🔇 SFX: Off";
        }
    }
    updateSfxButton();

    if (sfxToggleBtn) {
        sfxToggleBtn.addEventListener("click", function () {
            sfxEnabled = !sfxEnabled;
            localStorage.setItem("bobtubeSfx", sfxEnabled ? "on" : "off");
            updateSfxButton();
        });
    }

    function playSound(audioElement) {
        if (sfxEnabled && audioElement) {
            audioElement.currentTime = 0;
            audioElement.play().catch(function () {});
        }
    }

    document.querySelectorAll("nav a").forEach(function (link) {
        link.addEventListener("click", function () {
            playSound(tabSound);
        });
    });

    const themeToggleBtn = document.getElementById("theme-toggle");
    if (localStorage.getItem("bobtubeTheme") === "light") {
        document.body.classList.add("light-mode");
        if (themeToggleBtn) themeToggleBtn.textContent = "🌙 Dark Mode";
    } else {
        if (themeToggleBtn) themeToggleBtn.textContent = "☀️ Light Mode";
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener("click", function () {
            document.body.classList.toggle("light-mode");
            const isLight = document.body.classList.contains("light-mode");
            localStorage.setItem("bobtubeTheme", isLight ? "light" : "dark");
            themeToggleBtn.textContent = isLight ? "🌙 Dark Mode" : "☀️ Light Mode";
            playSound(tabSound);
        });
    }

    let accounts = JSON.parse(localStorage.getItem("bobtubeAccounts")) || [];
    let customRoles = JSON.parse(localStorage.getItem("bobtubeRoles")) || ["User", "Admin", "Owner"];
    let currentUserEmailOrName = localStorage.getItem("bobtubeCurrentUser") || "";

    function getCurrentUser() {
        return accounts.find(function (acc) {
            return acc.id === currentUserEmailOrName;
        }) || null;
    }

    function saveAccountsData() {
        localStorage.setItem("bobtubeAccounts", JSON.stringify(accounts));
        localStorage.setItem("bobtubeRoles", JSON.stringify(customRoles));
    }

    function applyUserAutoFill() {
        const user = getCurrentUser();
        const accountBtn = document.getElementById("account-btn");
        const posterNameInput = document.getElementById("poster-name");
        const contactNameInputs = document.querySelectorAll('form input[type="text"]');

        if (user) {
            if (accountBtn) {
                accountBtn.textContent = "👤 " + user.username + " (" + user.role + ")";
            }
            if (posterNameInput) {
                posterNameInput.value = user.username;
                posterNameInput.readOnly = true;
            }
            contactNameInputs.forEach(function (inp) {
                if (
                    inp.id !== "gallery-search" &&
                    inp.id !== "clip-title" &&
                    inp.id !== "clip-url" &&
                    inp.id !== "acc-username" &&
                    inp.id !== "acc-photo-url" &&
                    inp.id !== "new-role-name"
                ) {
                    inp.value = user.username;
                    inp.readOnly = true;
                }
            });
        } else {
            if (accountBtn) accountBtn.textContent = "👤 Account";
            if (posterNameInput) {
                posterNameInput.value = "";
                posterNameInput.readOnly = false;
            }
            contactNameInputs.forEach(function (inp) {
                if (inp.id !== "gallery-search") {
                    inp.readOnly = false;
                }
            });
        }
    }

    const accountModal = document.getElementById("account-modal");
    const accountBtn = document.getElementById("account-btn");
    const closeAccountModal = document.getElementById("close-account-modal");
    const accountForm = document.getElementById("account-form");
    const authView = document.getElementById("account-auth-view");
    const profileView = document.getElementById("account-profile-view");
    const ownerPanel = document.getElementById("owner-admin-panel");
    const logoutBtn = document.getElementById("logout-btn");
    const createRoleForm = document.getElementById("create-role-form");

    function renderAccountModal() {
        const user = getCurrentUser();
        if (!authView || !profileView) return;

        if (!user) {
            authView.style.display = "block";
            profileView.style.display = "none";
        } else {
            authView.style.display = "none";
            profileView.style.display = "block";

            document.getElementById("profile-display-name").textContent = user.username;
            document.getElementById("profile-display-email").textContent = user.email || "Not linked";
            document.getElementById("profile-display-role").textContent = user.role + (user.isAdmin ? " • Admin" : "");
            document.getElementById("profile-avatar-preview").src = user.photo || "images/logo.jpg";

            if (user.email && user.email.toLowerCase() === OWNER_EMAIL) {
                ownerPanel.style.display = "block";
                renderOwnerAccountList();
            } else {
                ownerPanel.style.display = "none";
            }
        }
    }

    function renderOwnerAccountList() {
        const listContainer = document.getElementById("accounts-management-list");
        if (!listContainer) return;
        listContainer.innerHTML = "";

        accounts.forEach(function (acc) {
            const row = document.createElement("div");
            row.className = "managed-user-row";

            const roleOptions = customRoles.map(function (r) {
                const selected = acc.role === r ? "selected" : "";
                return '<option value="' + r + '" ' + selected + ">" + r + "</option>";
            }).join("");

            const isOwnerAcc = acc.email && acc.email.toLowerCase() === OWNER_EMAIL;
            const adminBtnText = acc.isAdmin ? "Remove Admin" : "Give Admin";

            row.innerHTML =
                "<div><strong>" + acc.username + "</strong><br><small>" + (acc.email || "No email") + "</small></div>" +
                '<div class="inline-row">' +
                    '<select class="role-select" data-id="' + acc.id + '">' + roleOptions + "</select>" +
                    (isOwnerAcc
                        ? '<span class="role-badge">Owner</span>'
                        : '<button type="button" class="control-btn toggle-admin-btn" data-id="' + acc.id + '">' + adminBtnText + "</button>") +
                "</div>";

            listContainer.appendChild(row);
        });

        listContainer.querySelectorAll(".role-select").forEach(function (selectEl) {
            selectEl.addEventListener("change", function () {
                const target = accounts.find(function (a) {
                    return a.id === selectEl.getAttribute("data-id");
                });
                if (target) {
                    target.role = selectEl.value;
                    saveAccountsData();
                    applyUserAutoFill();
                    renderAccountModal();
                }
            });
        });

        listContainer.querySelectorAll(".toggle-admin-btn").forEach(function (btn) {
            btn.addEventListener("click", function () {
                const target = accounts.find(function (a) {
                    return a.id === btn.getAttribute("data-id");
                });
                if (target) {
                    target.isAdmin = !target.isAdmin;
                    if (target.isAdmin && target.role === "User") target.role = "Admin";
                    if (!target.isAdmin && target.role === "Admin") target.role = "User";
                    saveAccountsData();
                    renderAccountModal();
                }
            });
        });
    }

    if (accountBtn && accountModal) {
        accountBtn.addEventListener("click", function () {
            playSound(tabSound);
            renderAccountModal();
            accountModal.style.display = "flex";
        });
    }

    if (closeAccountModal && accountModal) {
        closeAccountModal.addEventListener("click", function () {
            accountModal.style.display = "none";
        });
    }

    if (accountForm) {
        accountForm.addEventListener("submit", function (event) {
            event.preventDefault();
            const username = document.getElementById("acc-username").value.trim();
            const email = document.getElementById("acc-email").value.trim();
            const photoUrl = document.getElementById("acc-photo-url").value.trim();
            const photoFile = document.getElementById("acc-photo-file").files[0];

            function finalizeLogin(photoData) {
                const isOwner = email.toLowerCase() === OWNER_EMAIL;
                const accountId = email ? email.toLowerCase() : username.toLowerCase();
                let existing = accounts.find(function (a) {
                    return a.id === accountId;
                });

                if (existing) {
                    existing.username = username;
                    if (email) existing.email = email;
                    if (photoData) existing.photo = photoData;
                } else {
                    existing = {
                        id: accountId,
                        username: username,
                        email: email,
                        photo: photoData || "images/logo.jpg",
                        role: isOwner ? "Owner" : "User",
                        isAdmin: isOwner
                    };
                    accounts.push(existing);
                }

                currentUserEmailOrName = existing.id;
                localStorage.setItem("bobtubeCurrentUser", currentUserEmailOrName);
                saveAccountsData();
                applyUserAutoFill();
                renderAccountModal();
                playSound(tabSound);
            }

            if (photoFile) {
                const reader = new FileReader();
                reader.onload = function (e) {
                    finalizeLogin(e.target.result);
                };
                reader.readAsDataURL(photoFile);
            } else {
                finalizeLogin(photoUrl);
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            currentUserEmailOrName = "";
            localStorage.removeItem("bobtubeCurrentUser");
            applyUserAutoFill();
            renderAccountModal();
            playSound(tabSound);
        });
    }

    if (createRoleForm) {
        createRoleForm.addEventListener("submit", function (event) {
            event.preventDefault();
            const newRole = document.getElementById("new-role-name").value.trim();
            if (newRole && !customRoles.includes(newRole)) {
                customRoles.push(newRole);
                saveAccountsData();
                renderOwnerAccountList();
            }
            createRoleForm.reset();
        });
    }

    applyUserAutoFill();

    const flipCards = document.querySelectorAll(".flip-card");
    flipCards.forEach(function (card) {
        card.addEventListener("click", function () {
            card.classList.toggle("flipped");
            playSound(flipSound);
        });
    });

    const searchInput = document.getElementById("gallery-search");
    if (searchInput) {
        searchInput.addEventListener("input", function () {
            const query = searchInput.value.toLowerCase();
            flipCards.forEach(function (card) {
                const text = card.textContent.toLowerCase();
                card.style.display = text.includes(query) ? "" : "none";
            });
        });
    }

    const likesTableBody = document.getElementById("likes-table-body");
    const likeButtons = document.querySelectorAll(".like-btn");

    if (likesTableBody && likeButtons.length > 0) {
        let characterLikes = JSON.parse(localStorage.getItem("bobtubeLikes")) || {
            "Iris Tang": 0,
            "Azrael Griffin": 0,
            "Ivan": 0
        };

        let likedByUser = JSON.parse(localStorage.getItem("bobtubeUserLiked")) || {};

        function renderLeaderboard() {
            likeButtons.forEach(function (btn) {
                const charName = btn.getAttribute("data-character");
                const count = characterLikes[charName] || 0;
                const alreadyLiked = Boolean(likedByUser[charName]);

                btn.innerHTML = (alreadyLiked ? "💖 Liked (" : "❤️ Like (") + '<span class="like-count">' + count + "</span>)";
                btn.classList.toggle("liked-active", alreadyLiked);
            });

            const sortedCharacters = Object.keys(characterLikes).sort(function (a, b) {
                return characterLikes[b] - characterLikes[a];
            });

            likesTableBody.innerHTML = "";
            likesTableBody.innerHTML = "";
            sortedCharacters.forEach(function (name, index) {
                const row = document.createElement("tr");
                let rankDisplay = "#" + (index + 1);

                if (index === 0) {
                    rankDisplay = "🥇 #1";
                    row.className = "rank-1";
                } else if (index === 1) {
                    rankDisplay = "🥈 #2";
                    row.className = "rank-2";
                } else if (index === 2) {
                    rankDisplay = "🥉 #3";
                    row.className = "rank-3";
                }

                row.innerHTML =
                    '<td class="rank-cell">' + rankDisplay + "</td>" +
                    '<td class="char-cell"><strong>' + name + "</strong></td>" +
                    "<td>Jujutsu N Dragons</td>" +
                    '<td class="likes-cell"><span class="likes-pill">' + characterLikes[name] + "</span></td>";
                likesTableBody.appendChild(row);
            });
        }

        likeButtons.forEach(function (btn) {
            btn.addEventListener("click", function (event) {
                event.stopPropagation();
                const charName = btn.getAttribute("data-character");

                if (likedByUser[charName]) {
                    characterLikes[charName] = Math.max(0, (characterLikes[charName] || 1) - 1);
                    delete likedByUser[charName];
                } else {
                    characterLikes[charName] = (characterLikes[charName] || 0) + 1;
                    likedByUser[charName] = true;
                    playSound(likeSound);
                }

                localStorage.setItem("bobtubeLikes", JSON.stringify(characterLikes));
                localStorage.setItem("bobtubeUserLiked", JSON.stringify(likedByUser));
                renderLeaderboard();
            });
        });

        renderLeaderboard();
    }

    const clipForm = document.getElementById("clip-upload-form");
    const clipsGrid = document.getElementById("clips-grid");

    if (clipForm && clipsGrid) {
        clipForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const user = getCurrentUser();
            const author = user ? user.username : document.getElementById("poster-name").value.trim();
            const roleBadge = user ? '<span class="role-badge">' + user.role + "</span> " : "";
            const title = document.getElementById("clip-title").value.trim();

            const fileInput = document.getElementById("clip-file");
            const selectedFile = fileInput && fileInput.files ? fileInput.files[0] : null;
            let url = document.getElementById("clip-url").value.trim();

            if (!selectedFile && !url) {
                alert("Please select a video file from your computer or paste a YouTube URL.");
                return;
            }

            let mediaHtml = "";

            if (selectedFile) {
                const localVideoUrl = URL.createObjectURL(selectedFile);
                mediaHtml = '<video controls><source src="' + localVideoUrl + '" type="' + (selectedFile.type || "video/mp4") + '">Your browser does not support the video tag.</video>';
            } else {
                if (url.includes("watch?v=")) {
                    const videoId = url.split("watch?v=")[1].split("&")[0];
                    url = "https://youtube.com" + videoId;
                } else if (url.includes("youtu.be/")) {
                    const videoId = url.split("youtu.be/")[1].split("?")[0];
                    url = "https://youtube.com" + videoId;
                } else if (url.includes("/shorts/")) {
                    const videoId = url.split("/shorts/")[1].split("?")[0];
                    url = "https://youtube.com" + videoId;
                }

                const isVideoFile =
                    url.toLowerCase().endsWith(".mp4") ||
                    url.toLowerCase().endsWith(".webm") ||
                    url.toLowerCase().endsWith(".ogg");

                mediaHtml = isVideoFile
                    ? '<video controls><source src="' + url + '" type="video/mp4">Your browser does not support the video tag.</video>'
                    : '<iframe src="' + url + '" title="' + title + '" allowfullscreen></iframe>';
            }

            const newCard = document.createElement("article");
            newCard.className = "clip-card";
            newCard.innerHTML =
                roleBadge +
                "<h4>" + title + "</h4>" +
                '<p class="clip-author">Posted by ' + author + "</p>" +
                '<div class="video-wrapper">' + mediaHtml + "</div>";

            clipsGrid.prepend(newCard);
            playSound(tabSound);
            clipForm.reset();
            applyUserAutoFill();
        });
    }
});
