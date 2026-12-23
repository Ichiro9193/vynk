
        const GITHUB_USER = "Ichiro9193";
        const GITHUB_URL = `https://github.com/${GITHUB_USER}`;
        const THEMES = ["cyan", "green", "amber"];
        const sessionStart = Date.now();


        /* =================================
           1. TEMA PERSISTENTE
        ================================= */

        const themeToggleBtn = document.getElementById("theme-toggle");

        function applyTheme(name) {
            const valid = THEMES.includes(name) ? name : "cyan";
            document.body.setAttribute("data-theme", valid);
            themeToggleBtn.textContent = valid.toUpperCase();
            localStorage.setItem("vynk_theme", valid);
            updateMonitorCharts();
        }

        const savedTheme = localStorage.getItem("vynk_theme") || "cyan";
        document.body.setAttribute("data-theme", savedTheme);
        themeToggleBtn.textContent = savedTheme.toUpperCase();

        themeToggleBtn.addEventListener("click", () => {
            const current = document.body.getAttribute("data-theme") || "cyan";
            const next = THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
            applyTheme(next);
        });


        /* =================================
           2. BOOT SEQUENCE (1 vez por sesión)
        ================================= */

        const bootScreen = document.getElementById("boot-screen");
        const bootFill = document.getElementById("boot-fill");
        const bootLog = document.getElementById("boot-log");
        const bootSkip = document.getElementById("boot-skip");
        let bootFinished = false;

        function finishBoot() {
            if (bootFinished) return;
            bootFinished = true;
            bootScreen.classList.add("hidden");
            sessionStorage.setItem("vynk_booted", "1");
        }

        if (sessionStorage.getItem("vynk_booted")) {
            bootScreen.style.display = "none";
            bootFinished = true;
        } else {
            const steps = [
                { p: 30, text: "LOADING UI MODULES..." },
                { p: 65, text: "SYNCING TELEMETRY & CLOCK..." },
                { p: 100, text: "SYSTEM READY // WELCOME" }
            ];
            steps.forEach((step, idx) => {
                setTimeout(() => {
                    if (bootFinished) return;
                    bootFill.style.width = step.p + "%";
                    bootLog.textContent = step.text;
                }, (idx + 1) * 220);
            });
            setTimeout(finishBoot, 920);
            bootSkip.addEventListener("click", finishBoot);
            window.addEventListener("keydown", e => {
                if (e.key === "Escape" && !bootFinished) finishBoot();
            });
        }


        /* =================================
           3. MENÚ MÓVIL Y VOLVER ARRIBA
        ================================= */

        const menuToggle = document.getElementById("menu-toggle");
        const mainNav = document.getElementById("main-nav");

        menuToggle.addEventListener("click", () => {
            const isOpen = mainNav.classList.toggle("open");
            menuToggle.setAttribute("aria-expanded", String(isOpen));
            menuToggle.textContent = isOpen ? "CLOSE" : "MENU";
        });

        mainNav.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                mainNav.classList.remove("open");
                menuToggle.setAttribute("aria-expanded", "false");
                menuToggle.textContent = "MENU";
            });
        });

        const backToTop = document.getElementById("back-to-top");
        window.addEventListener("scroll", () => {
            backToTop.classList.toggle("show", window.scrollY > 420);
        });
        backToTop.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });


        /* =================================
           4. RELOJ Y TIEMPO DE SESIÓN
        ================================= */

        function formatDuration(ms) {
            const totalSeconds = Math.floor(ms / 1000);
            const h = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
            const m = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
            const s = String(totalSeconds % 60).padStart(2, "0");
            return `${h}:${m}:${s}`;
        }

        function updateClock() {
            const now = new Date();
            const time = new Intl.DateTimeFormat("es-NI", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false
            }).format(now);

            const date = new Intl.DateTimeFormat("es-NI", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }).format(now);

            document.getElementById("clock").textContent = time;
            document.getElementById("date").textContent =
                date.charAt(0).toUpperCase() + date.slice(1);

            const uptime = formatDuration(Date.now() - sessionStart);
            document.getElementById("session-uptime").textContent = uptime;
            document.getElementById("uptime-mini").textContent = `UP ${uptime}`;
        }

        updateClock();
        setInterval(updateClock, 1000);


        /* =================================
           5. TELEMETRÍA Y GRÁFICOS CANVAS
        ================================= */

        const maxPoints = 20;
        const cpuHistory = Array(maxPoints).fill(32);
        const ramHistory = Array(maxPoints).fill(64);

        function drawMiniChart(canvasId, data, strokeColor, fillColor) {
            const canvas = document.getElementById(canvasId);
            if (!canvas) return;
            const ctx = canvas.getContext("2d");
            const w = canvas.width;
            const h = canvas.height;

            ctx.clearRect(0, 0, w, h);
            ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, h * 0.5);
            ctx.lineTo(w, h * 0.5);
            ctx.stroke();

            const step = w / (data.length - 1);
            ctx.beginPath();
            data.forEach((val, idx) => {
                const x = idx * step;
                const y = h - (val / 100) * (h - 6) - 3;
                if (idx === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.lineTo(w, h);
            ctx.lineTo(0, h);
            ctx.closePath();
            ctx.fillStyle = fillColor;
            ctx.fill();
        }

        function updateMonitorCharts() {
            const styles = getComputedStyle(document.body);
            const cyan = styles.getPropertyValue("--cyan").trim();
            const blue = styles.getPropertyValue("--blue").trim();
            const fill = styles.getPropertyValue("--chart-fill").trim();
            drawMiniChart("cpu-chart", cpuHistory, cyan, fill);
            drawMiniChart("ram-chart", ramHistory, blue, fill);
        }

        function updateMonitor() {
            const cpu = Math.floor(Math.random() * 45) + 15;
            const ram = Math.floor(Math.random() * 28) + 50;

            cpuHistory.push(cpu);
            cpuHistory.shift();
            ramHistory.push(ram);
            ramHistory.shift();

            document.getElementById("cpu-value").textContent = cpu;
            document.getElementById("ram-value").textContent = ram;
            document.getElementById("cpu-bar").style.width = cpu + "%";
            document.getElementById("ram-bar").style.width = ram + "%";
            updateMonitorCharts();
        }

        function updateClientInfo() {
            const online = navigator.onLine;
            const statusEl = document.getElementById("network-status");
            const indicatorEl = document.getElementById("network-indicator");
            const labelEl = document.getElementById("network-label");
            const netPulse = document.getElementById("net-pulse");
            const headerPulse = document.getElementById("header-pulse");
            const protoEl = document.getElementById("net-protocol");

            statusEl.textContent = online ? "CONNECTED" : "OFFLINE";
            statusEl.style.color = online ? "var(--cyan)" : "#ff4d6d";
            labelEl.textContent = online ? "CONNECTION ACTIVE" : "NO CONNECTION";
            protoEl.textContent = online ? "ONLINE" : "DISCONNECTED";
            indicatorEl.classList.toggle("offline", !online);
            netPulse.classList.toggle("offline", !online);
            headerPulse.classList.toggle("offline", !online);

            document.getElementById("viewport-size").textContent =
                `${window.innerWidth} × ${window.innerHeight}`;
            document.getElementById("browser-lang").textContent =
                (navigator.language || "es").toUpperCase();
        }

        updateMonitor();
        setInterval(updateMonitor, 2000);
        updateClientInfo();
        window.addEventListener("resize", updateClientInfo);
        window.addEventListener("online", updateClientInfo);
        window.addEventListener("offline", updateClientInfo);


        /* =================================
           6. REPOSITORIOS GITHUB API
        ================================= */

        async function loadGitHubRepos() {
            const container = document.getElementById("repo-container");
            try {
                const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=6`);
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const repos = await res.json();

                if (!Array.isArray(repos) || repos.length === 0) {
                    container.innerHTML = `<div class="repo-status-msg">No se encontraron repositorios públicos todavía.</div>`;
                    return;
                }

                container.innerHTML = "";
                repos.forEach(repo => {
                    const card = document.createElement("a");
                    card.className = "repo-card";
                    card.href = repo.html_url;
                    card.target = "_blank";
                    card.rel = "noopener noreferrer";

                    const updated = new Intl.DateTimeFormat("es-NI", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric"
                    }).format(new Date(repo.updated_at));

                    const desc = repo.description || "Repositorio sin descripción.";
                    const lang = repo.language || "CODE";

                    card.innerHTML = `
                        <div>
                            <div class="repo-name">${repo.name}</div>
                            <p class="repo-desc" style="margin-top: 8px;"></p>
                        </div>
                        <div class="repo-meta">
                            <span class="repo-lang">${lang}</span>
                            <span>${updated}</span>
                        </div>
                    `;
                    card.querySelector(".repo-desc").textContent = desc;
                    container.appendChild(card);
                });
            } catch (err) {
                container.innerHTML = `<div class="repo-status-msg">No se pudieron cargar los repositorios ahora mismo. Visita ${GITHUB_URL}</div>`;
            }
        }

        loadGitHubRepos();


        /* =================================
           7. FILTROS Y MODAL DE PROYECTOS
        ================================= */

        const projectData = {
            prj001: {
                id: "ID // PRJ-001",
                title: "Vynk Desktop",
                category: "UI / DESKTOP SYSTEM",
                status: "ACTIVE",
                code: "MODULE // VYNK_DSK_01",
                desc: "Colección de personalizaciones visuales para Windows diseñadas para mantener una estética consistente en tonos oscuros y acentos luminosos.",
                items: [
                    "Skins de reloj y paneles de información para el escritorio.",
                    "Iconos personalizados con bordes luminosos en formato .ico.",
                    "Cursores y accesos directos alineados con la identidad VYNK."
                ],
                tags: ["WINDOWS", "WIDGETS", "UI DESIGN"]
            },
            prj002: {
                id: "ID // PRJ-002",
                title: "Python Lab",
                category: "SCRIPTING / LOGIC",
                status: "IN LAB",
                code: "MODULE // VYNK_PY_02",
                desc: "Laboratorio de pruebas enfocado en automatización de tareas cotidianas, procesamiento de datos y desarrollo de pequeñas utilidades.",
                items: [
                    "Scripts para organizar y limpiar archivos de forma automática.",
                    "Pruebas de lógica, funciones y estructuras de datos.",
                    "Herramientas ligeras ejecutables desde la terminal."
                ],
                tags: ["PYTHON", "AUTOMATION", "SCRIPTS"]
            },
            prj003: {
                id: "ID // PRJ-003",
                title: "Web Development",
                category: "FRONTEND / WEB",
                status: "ACTIVE",
                code: "MODULE // VYNK_WEB_03",
                desc: "Desarrollo de interfaces digitales con HTML, CSS y JavaScript puros, priorizando velocidad, legibilidad y adaptabilidad en cualquier pantalla.",
                items: [
                    "Diseño responsivo con CSS Grid y Flexbox.",
                    "Interactividad nativa con APIs del navegador y Canvas.",
                    "Interfaz VYNK en iteración continua (versión 1.6)."
                ],
                tags: ["HTML5", "CSS3", "JAVASCRIPT"]
            }
        };

        const filterBtns = document.querySelectorAll(".filter-btn");
        const projectCards = document.querySelectorAll(".project-card");

        filterBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                filterBtns.forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                const filter = btn.dataset.filter;
                projectCards.forEach(card => {
                    const match = filter === "all" || card.dataset.status === filter;
                    card.classList.toggle("hidden", !match);
                });
            });
        });

        const modal = document.getElementById("project-modal");
        const modalClose = document.getElementById("modal-close");

        function openProjectModal(key) {
            const data = projectData[key];
            if (!data) return;

            document.getElementById("modal-id").textContent = data.id;
            document.getElementById("modal-title").textContent = data.title;
            document.getElementById("modal-category").textContent = data.category;
            document.getElementById("modal-desc").textContent = data.desc;
            document.getElementById("modal-code").textContent = data.code;
            document.getElementById("modal-status").textContent = `STATUS: ${data.status}`;

            const listEl = document.getElementById("modal-list");
            listEl.innerHTML = "";
            data.items.forEach(item => {
                const li = document.createElement("li");
                li.textContent = item;
                listEl.appendChild(li);
            });

            const tagsEl = document.getElementById("modal-tags");
            tagsEl.innerHTML = "";
            data.tags.forEach(tag => {
                const span = document.createElement("span");
                span.className = "project-tag";
                span.textContent = tag;
                tagsEl.appendChild(span);
            });

            modal.classList.add("open");
        }

        function closeProjectModal() {
            modal.classList.remove("open");
        }

        projectCards.forEach(card => {
            card.addEventListener("click", () => openProjectModal(card.dataset.project));
            card.addEventListener("keydown", e => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openProjectModal(card.dataset.project);
                }
            });
        });

        modalClose.addEventListener("click", closeProjectModal);
        modal.addEventListener("click", e => {
            if (e.target === modal) closeProjectModal();
        });
        window.addEventListener("keydown", e => {
            if (e.key === "Escape" && modal.classList.contains("open")) {
                closeProjectModal();
            }
        });


        /* =================================
           8. EFECTO MATRIX (CANVAS)
        ================================= */

        const matrixCanvas = document.getElementById("matrix-canvas");
        const mCtx = matrixCanvas.getContext("2d");
        let matrixTimer = null;
        let matrixDrops = [];
        const matrixChars = "01VYNKアイウエオカキクケコ";

        function resizeMatrix() {
            matrixCanvas.width = window.innerWidth;
            matrixCanvas.height = window.innerHeight;
            const cols = Math.floor(matrixCanvas.width / 18);
            matrixDrops = Array(cols).fill(1);
        }

        function drawMatrix() {
            mCtx.fillStyle = "rgba(5, 12, 25, 0.08)";
            mCtx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
            const color = getComputedStyle(document.body).getPropertyValue("--cyan").trim();
            mCtx.fillStyle = color;
            mCtx.font = "14px Consolas, monospace";

            matrixDrops.forEach((y, i) => {
                const ch = matrixChars[Math.floor(Math.random() * matrixChars.length)];
                mCtx.fillText(ch, i * 18, y * 18);
                if (y * 18 > matrixCanvas.height && Math.random() > 0.975) {
                    matrixDrops[i] = 0;
                }
                matrixDrops[i]++;
            });
        }

        function toggleMatrix() {
            if (matrixTimer) {
                clearInterval(matrixTimer);
                matrixTimer = null;
                matrixCanvas.classList.remove("active");
                mCtx.clearRect(0, 0, matrixCanvas.width, matrixCanvas.height);
                return false;
            }
            resizeMatrix();
            matrixCanvas.classList.add("active");
            matrixTimer = setInterval(drawMatrix, 55);
            return true;
        }

        window.addEventListener("resize", () => {
            if (matrixTimer) resizeMatrix();
        });


        /* =================================
           9. TERMINAL INTERACTIVA
        ================================= */

        const termForm = document.getElementById("terminal-form");
        const termInput = document.getElementById("terminal-input");
        const termOutput = document.getElementById("terminal-output");

        function printLine(text, type = "") {
            const line = document.createElement("div");
            line.className = `term-line ${type}`.trim();
            line.textContent = text;
            termOutput.appendChild(line);
            termOutput.scrollTop = termOutput.scrollHeight;
        }

        termForm.addEventListener("click", () => termInput.focus());

        termForm.addEventListener("submit", e => {
            e.preventDefault();
            const raw = termInput.value.trim();
            if (!raw) return;

            const cmd = raw.toLowerCase();
            printLine(`vynk@core:~$ ${raw}`, "cmd");
            termInput.value = "";

            if (cmd === "help") {
                printLine("Comandos: help | projects | repos | open 1..3 | status | date | whoami | theme cyan|green|amber | matrix | github | repo | clear", "ok");
            } else if (cmd === "projects") {
                document.getElementById("proyectos").scrollIntoView({ behavior: "smooth" });
                printLine("Navegando a PROJECT DATABASE...", "ok");
            } else if (cmd === "repos") {
                document.getElementById("repos").scrollIntoView({ behavior: "smooth" });
                printLine("Navegando a GITHUB REPOSITORIES...", "ok");
            } else if (cmd === "open 1") {
                openProjectModal("prj001");
                printLine("Abriendo PRJ-001 // Vynk Desktop", "ok");
            } else if (cmd === "open 2") {
                openProjectModal("prj002");
                printLine("Abriendo PRJ-002 // Python Lab", "ok");
            } else if (cmd === "open 3") {
                openProjectModal("prj003");
                printLine("Abriendo PRJ-003 // Web Development", "ok");
            } else if (cmd === "status") {
                const net = navigator.onLine ? "ONLINE" : "OFFLINE";
                const up = formatDuration(Date.now() - sessionStart);
                const t = (document.body.getAttribute("data-theme") || "cyan").toUpperCase();
                printLine(`CORE: v1.6.0 | THEME: ${t} | NET: ${net} | UPTIME: ${up}`, "ok");
            } else if (cmd === "date") {
                const now = new Date().toLocaleString("es-NI");
                printLine(`SYSTEM TIME: ${now}`, "ok");
            } else if (cmd === "whoami") {
                printLine(`VIEWPORT: ${window.innerWidth}×${window.innerHeight} | LANG: ${(navigator.language || "es").toUpperCase()} | HOST: ${location.host || "local"}`, "ok");
            } else if (cmd.startsWith("theme ")) {
                const chosen = cmd.replace("theme ", "").trim();
                if (THEMES.includes(chosen)) {
                    applyTheme(chosen);
                    printLine(`Tema actualizado a '${chosen.toUpperCase()}'.`, "ok");
                } else {
                    printLine("Temas disponibles: cyan | green | amber", "err");
                }
            } else if (cmd === "matrix") {
                const active = toggleMatrix();
                printLine(active ? "Matrix mode: ON" : "Matrix mode: OFF", "ok");
            } else if (cmd === "github") {
                window.open(GITHUB_URL, "_blank", "noopener,noreferrer");
                printLine(`Abriendo ${GITHUB_URL}`, "ok");
            } else if (cmd === "repo") {
                const url = `${GITHUB_URL}?tab=repositories`;
                window.open(url, "_blank", "noopener,noreferrer");
                printLine(`Abriendo ${url}`, "ok");
            } else if (cmd === "clear") {
                termOutput.innerHTML = "";
            } else {
                printLine(`Comando no reconocido: '${raw}'. Escribe 'help'.`, "err");
            }
        });


        /* =================================
           10. SCROLL REVEAL Y NAV ACTIVO
        ================================= */

        const revealSections = document.querySelectorAll(".reveal");
        const revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) entry.target.classList.add("visible");
            });
        }, { threshold: 0.12 });

        revealSections.forEach(sec => revealObserver.observe(sec));

        const navLinks = document.querySelectorAll("nav a");
        const pageSections = document.querySelectorAll("main section[id]");

        const navObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute("id");
                    navLinks.forEach(link => {
                        link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
                    });
                }
            });
        }, { rootMargin: "-35% 0px -55% 0px" });

        pageSections.forEach(sec => navObserver.observe(sec));
