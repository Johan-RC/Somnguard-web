// ===== Logo Animation =====
        class LogoAnimator {
            constructor(svgId) {
                this.svg = document.getElementById(svgId);
                if (!this.svg) return;

                this.pupil = this.svg.querySelector('[id$="Pupil"]');
                this.pill = this.svg.querySelector('[id$="Pill"]');
                this.pillClip = this.svg.querySelector('[id$="PillClip"]');
                this.mouth = this.svg.querySelector('[id$="Mouth"]');

                this.CX = 50;
                this.CY = 50;
                this.ALTO = 24;
                this.RADIO = 12;
                this.LX = 16;
                this.LY = 4;

                this.running = true;
                this.animate();
            }

            lerp(start, end, t) {
                return start + (end - start) * t;
            }

            easeInOutQuad(t) {
                return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            }

            async animateValue(callback, from, to, duration) {
                const start = Date.now();
                return new Promise(resolve => {
                    const tick = () => {
                        const elapsed = Date.now() - start;
                        const progress = Math.min(elapsed / duration, 1);
                        const eased = this.easeInOutQuad(progress);
                        const value = this.lerp(from, to, eased);
                        callback(value);
                        if (progress < 1) {
                            requestAnimationFrame(tick);
                        } else {
                            resolve();
                        }
                    };
                    tick();
                });
            }

            async movePupil(tx, ty, duration) {
                const startX = parseFloat(this.pupil.getAttribute('cx'));
                const startY = parseFloat(this.pupil.getAttribute('cy'));
                await Promise.all([
                    this.animateValue(v => this.pupil.setAttribute('cx', v), startX, tx, duration),
                    this.animateValue(v => this.pupil.setAttribute('cy', v), startY, ty, duration)
                ]);
            }

            async animatePill(newHeight, duration) {
                const startHeight = parseFloat(this.pill.getAttribute('height'));
                const startY = parseFloat(this.pill.getAttribute('y'));
                const startRx = parseFloat(this.pill.getAttribute('rx'));

                const newY = this.CY - newHeight / 2;
                const newRx = Math.min(this.RADIO, newHeight / 2);

                await Promise.all([
                    this.animateValue(v => {
                        this.pill.setAttribute('height', v);
                        this.pillClip.setAttribute('height', v);
                    }, startHeight, newHeight, duration),
                    this.animateValue(v => {
                        this.pill.setAttribute('y', v);
                        this.pillClip.setAttribute('y', v);
                    }, startY, newY, duration),
                    this.animateValue(v => {
                        this.pill.setAttribute('rx', v);
                        this.pill.setAttribute('ry', v);
                        this.pillClip.setAttribute('rx', v);
                        this.pillClip.setAttribute('ry', v);
                    }, startRx, newRx, duration)
                ]);
            }

            async animateMouth(targetCY, duration) {
                const startCY = 78;
                await this.animateValue(v => {
                    const path = `M41 73 Q50 ${v} 59 73`;
                    this.mouth.setAttribute('d', path);
                }, startCY, targetCY, duration);
            }

            rand(a, b) {
                return Math.random() * (b - a) + a;
            }

            randPos() {
                return {
                    x: this.CX + this.rand(-this.LX, this.LX),
                    y: this.CY + this.rand(-this.LY, this.LY)
                };
            }

            sleep(ms) {
                return new Promise(resolve => setTimeout(resolve, ms));
            }

            async vigilar() {
                this.animateMouth(78, 500);
                const n = Math.floor(this.rand(2, 5));
                for (let i = 0; i < n; i++) {
                    const d = this.randPos();
                    await this.movePupil(d.x, d.y, this.rand(400, 800));
                    await this.sleep(this.rand(300, 900));
                }
            }

            async parpadear() {
                this.animateMouth(81, 200);
                await this.animatePill(3, 120);
                await this.sleep(80);
                await this.animatePill(this.ALTO, 160);
            }

            async sospechar() {
                this.animateMouth(65, 300);
                await this.animatePill(10, 200);
                await this.sleep(100);
                const lx = Math.random() > 0.5 ? this.CX + 13 : this.CX - 13;
                await this.movePupil(lx, this.CY, this.rand(600, 1000));
                await this.sleep(this.rand(400, 900));
                await this.movePupil(this.CX, this.CY, 400);
                await this.sleep(150);
                await Promise.all([this.animatePill(this.ALTO, 250), this.animateMouth(78, 350)]);
            }

            async alerta() {
                this.animateMouth(86, 150);
                const n = Math.floor(this.rand(3, 6));
                for (let i = 0; i < n; i++) {
                    const d = this.randPos();
                    await this.movePupil(d.x, d.y, this.rand(80, 200));
                    await this.sleep(this.rand(50, 150));
                }
                await this.movePupil(this.CX, this.CY, 300);
                this.animateMouth(78, 400);
            }

            async centrar() {
                this.animateMouth(73, 400);
                await this.movePupil(this.CX, this.CY, 400);
                await this.sleep(this.rand(200, 600));
                this.animateMouth(78, 500);
            }

            pickBehavior() {
                const behaviors = [
                    { fn: () => this.vigilar(), w: 40 },
                    { fn: () => this.parpadear(), w: 25 },
                    { fn: () => this.sospechar(), w: 20 },
                    { fn: () => this.alerta(), w: 10 },
                    { fn: () => this.centrar(), w: 5 }
                ];
                const totalW = behaviors.reduce((s, b) => s + b.w, 0);
                let pt = this.rand(0, totalW);
                for (const b of behaviors) {
                    pt -= b.w;
                    if (pt <= 0) return b.fn;
                }
                return behaviors[0].fn;
            }

            async animate() {
                while (this.running) {
                    await this.pickBehavior()();
                    await this.sleep(this.rand(200, 800));
                }
            }

            stop() {
                this.running = false;
            }
        }

        const heroAnimator = new LogoAnimator('heroLogo');
        const headerAnimator = new LogoAnimator('headerLogo');

        // ===== Modal Functions =====
        function openModal(modalName) {
            const modal = document.getElementById(modalName + 'Modal');
            if (modal) {
                modal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        }

        function closeModal(modalName) {
            const modal = document.getElementById(modalName + 'Modal');
            if (modal) {
                modal.classList.remove('active');
                document.body.style.overflow = '';
            }
        }

        function switchModal(fromModal, toModal) {
            closeModal(fromModal);
            setTimeout(() => openModal(toModal), 200);
        }

        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    const modalId = modal.id.replace('Modal', '');
                    closeModal(modalId);
                }
            });
        });

        // ===== Validation Helpers =====
        const nameRegex = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s]{3,60}$/;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        function setFieldError(inputId, errorId, message) {
            const input = document.getElementById(inputId);
            const error = document.getElementById(errorId);

            if (input) {
                input.classList.add('input-invalid');
                input.classList.remove('input-valid');
            }
            if (error) error.textContent = message || '';
        }

        function clearFieldError(inputId, errorId) {
            const input = document.getElementById(inputId);
            const error = document.getElementById(errorId);

            if (input) {
                input.classList.remove('input-invalid');
                input.classList.add('input-valid');
            }
            if (error) error.textContent = '';
        }

        function isValidEmail(email) {
            return emailRegex.test(String(email).trim().toLowerCase());
        }

        function isValidName(name) {
            return nameRegex.test(String(name).trim());
        }

        function isStrongPassword(password) {
            const value = String(password);
            return (
                value.length >= 8 &&
                value.length <= 20 &&
                /[a-z]/.test(value) &&
                /[A-Z]/.test(value) &&
                /\d/.test(value) &&
                /[^A-Za-z0-9]/.test(value) &&
                !/\s/.test(value)
            );
        }

        function sanitizeName(value) {
            return value.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s]/g, '');
        }

        function sanitizeEmail(value) {
            return value.replace(/\s/g, '').toLowerCase();
        }

        // ===== Real-Time Restrictions =====
        document.getElementById('registerName')?.addEventListener('input', (e) => {
            e.target.value = sanitizeName(e.target.value);
        });

        document.getElementById('loginEmail')?.addEventListener('input', (e) => {
            e.target.value = sanitizeEmail(e.target.value);
        });

        document.getElementById('registerEmail')?.addEventListener('input', (e) => {
            e.target.value = sanitizeEmail(e.target.value);
        });

        document.getElementById('forgotEmail')?.addEventListener('input', (e) => {
            e.target.value = sanitizeEmail(e.target.value);
        });

        document.querySelectorAll('input[type="password"]').forEach(input => {
            input.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/\s/g, '');
            });
        });

        // ===== Dashboard Functions =====
        function showDashboard(user) {
            document.querySelector('.hero')?.classList.add('hidden');
            document.querySelector('.features')?.classList.add('hidden');
            document.getElementById('dashboardSection')?.classList.remove('hidden');

            const authButtons = document.getElementById('authButtons');
            const logoutBtn = document.getElementById('logoutBtn');

            if (authButtons) authButtons.classList.add('hidden');
            if (logoutBtn) logoutBtn.classList.remove('hidden');

            document.getElementById('dashboardUserName').textContent = `Bienvenido, ${user.name}`;
            document.getElementById('dashboardUserEmail').textContent = user.email;

            renderDashboardStats();
            setTimeout(() => {
                document.getElementById('dashboardStatsSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        }

        function logout() {
            document.getElementById('dashboardSection')?.classList.add('hidden');
            document.querySelector('.hero')?.classList.remove('hidden');
            document.querySelector('.features')?.classList.remove('hidden');

            const authButtons = document.getElementById('authButtons');
            const logoutBtn = document.getElementById('logoutBtn');

            if (authButtons) authButtons.classList.remove('hidden');
            if (logoutBtn) logoutBtn.classList.add('hidden');

            document.getElementById('loginForm')?.reset();
            document.getElementById('registerForm')?.reset();
            document.getElementById('forgotForm')?.reset();

            ['loginEmail', 'loginPassword', 'registerName', 'registerEmail', 'registerPassword', 'registerPasswordConfirm', 'forgotEmail']
                .forEach(id => {
                    const input = document.getElementById(id);
                    if (input) input.classList.remove('input-invalid', 'input-valid');
                });

            ['loginEmailError', 'loginPasswordError', 'registerNameError', 'registerEmailError', 'registerPasswordError', 'registerPasswordConfirmError', 'forgotEmailError']
                .forEach(id => {
                    const el = document.getElementById(id);
                    if (el) el.textContent = '';
                });

            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        // ===== Form Validation =====
        function validateLoginForm() {
            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPassword').value;
            let valid = true;

            clearFieldError('loginEmail', 'loginEmailError');
            clearFieldError('loginPassword', 'loginPasswordError');

            if (!email) {
                setFieldError('loginEmail', 'loginEmailError', 'El correo es obligatorio.');
                valid = false;
            } else if (!isValidEmail(email)) {
                setFieldError('loginEmail', 'loginEmailError', 'Ingresa un correo válido.');
                valid = false;
            }

            if (!password) {
                setFieldError('loginPassword', 'loginPasswordError', 'La contraseña es obligatoria.');
                valid = false;
            } else if (/\s/.test(password)) {
                setFieldError('loginPassword', 'loginPasswordError', 'No se permiten espacios.');
                valid = false;
            }

            return valid;
        }

        function validateRegisterForm() {
            const name = document.getElementById('registerName').value.trim();
            const email = document.getElementById('registerEmail').value.trim();
            const password = document.getElementById('registerPassword').value;
            const confirm = document.getElementById('registerPasswordConfirm').value;

            let valid = true;

            clearFieldError('registerName', 'registerNameError');
            clearFieldError('registerEmail', 'registerEmailError');
            clearFieldError('registerPassword', 'registerPasswordError');
            clearFieldError('registerPasswordConfirm', 'registerPasswordConfirmError');

            if (!name) {
                setFieldError('registerName', 'registerNameError', 'El nombre es obligatorio.');
                valid = false;
            } else if (!isValidName(name)) {
                setFieldError('registerName', 'registerNameError', 'Solo letras y espacios. Mínimo 3 caracteres.');
                valid = false;
            }

            if (!email) {
                setFieldError('registerEmail', 'registerEmailError', 'El correo es obligatorio.');
                valid = false;
            } else if (!isValidEmail(email)) {
                setFieldError('registerEmail', 'registerEmailError', 'Ingresa un correo válido.');
                valid = false;
            }

            if (!password) {
                setFieldError('registerPassword', 'registerPasswordError', 'La contraseña es obligatoria.');
                valid = false;
            } else if (!isStrongPassword(password)) {
                setFieldError(
                    'registerPassword',
                    'registerPasswordError',
                    'Debe tener 8-20 caracteres, mayúscula, minúscula, número y símbolo.'
                );
                valid = false;
            }

            if (!confirm) {
                setFieldError('registerPasswordConfirm', 'registerPasswordConfirmError', 'Confirma la contraseña.');
                valid = false;
            } else if (password !== confirm) {
                setFieldError('registerPasswordConfirm', 'registerPasswordConfirmError', 'Las contraseñas no coinciden.');
                valid = false;
            }

            return valid;
        }

        function validateForgotForm() {
            const email = document.getElementById('forgotEmail').value.trim();
            let valid = true;

            clearFieldError('forgotEmail', 'forgotEmailError');

            if (!email) {
                setFieldError('forgotEmail', 'forgotEmailError', 'El correo es obligatorio.');
                valid = false;
            } else if (!isValidEmail(email)) {
                setFieldError('forgotEmail', 'forgotEmailError', 'Ingresa un correo válido.');
                valid = false;
            }

            return valid;
        }

        // ===== Form Handlers =====
        async function handleLogin(e) {
            e.preventDefault();

            const btn = document.getElementById('loginBtn');
            const error = document.getElementById('loginError');

            error.style.display = 'none';
            error.textContent = '';

            if (!validateLoginForm()) return;

            const email = document.getElementById('loginEmail').value.trim().toLowerCase();
            const password = document.getElementById('loginPassword').value;

            if (email !== 'admin@somnguard.com' || password !== '1234') {
                error.textContent = 'Credenciales incorrectas. Usa admin@somnguard.com y 1234.';
                error.style.display = 'block';
                return;
            }

            btn.disabled = true;
            btn.textContent = 'Validando...';

            await new Promise(resolve => setTimeout(resolve, 700));

            const name = email.split('@')[0].replace(/[._-]/g, ' ');
            const normalizedName = name
                .split(' ')
                .filter(Boolean)
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');

            closeModal('login');
            document.getElementById('loginForm').reset();
            showDashboard({
                name: normalizedName || 'Usuario',
                email
            });

            btn.disabled = false;
            btn.textContent = 'Iniciar sesión';
        }

        async function handleRegister(e) {
            e.preventDefault();

            const btn = document.getElementById('registerBtn');
            const error = document.getElementById('registerError');

            error.style.display = 'none';
            error.textContent = '';

            if (!validateRegisterForm()) return;

            btn.disabled = true;
            btn.textContent = 'Creando cuenta...';

            await new Promise(resolve => setTimeout(resolve, 900));

            alert('Cuenta creada correctamente. Ahora puedes iniciar sesión.');
            closeModal('register');
            document.getElementById('registerForm').reset();

            ['registerName', 'registerEmail', 'registerPassword', 'registerPasswordConfirm']
                .forEach(id => {
                    const input = document.getElementById(id);
                    if (input) input.classList.remove('input-valid', 'input-invalid');
                });

            btn.disabled = false;
            btn.textContent = 'Registrarse';
        }

        async function handleForgotPassword(e) {
            e.preventDefault();

            const btn = document.getElementById('forgotBtn');
            const error = document.getElementById('forgotError');
            const success = document.getElementById('forgotSuccess');

            error.style.display = 'none';
            error.textContent = '';
            success.style.display = 'none';
            success.textContent = '';

            if (!validateForgotForm()) return;

            btn.disabled = true;
            btn.textContent = 'Enviando...';

            await new Promise(resolve => setTimeout(resolve, 900));

            success.textContent = 'Enlace enviado. Revisa tu correo electrónico.';
            success.style.display = 'block';

            setTimeout(() => {
                closeModal('forgot');
                document.getElementById('forgotForm').reset();
                success.style.display = 'none';
            }, 1800);

            btn.disabled = false;
            btn.textContent = 'Enviar enlace';
        }
        // ===== Dashboard Stats =====
        const dashboardStats = {
            somnolenceWeek: [18, 24, 20, 33, 28, 16, 11],
            alertsMonth: [2, 4, 3, 6],
            history: [
                { date: '18 Jun', text: 'Somnolencia leve detectada en trayecto nocturno', level: 'Leve' },
                { date: '17 Jun', text: 'Alerta de fatiga activada por cierre de ojos prolongado', level: 'Media' },
                { date: '16 Jun', text: 'Conducción normal sin incidencias', level: 'Normal' },
                { date: '15 Jun', text: 'Pico de cansancio con respuesta tardía del usuario', level: 'Alta' },
                { date: '14 Jun', text: 'Sesión estable sin alertas críticas', level: 'Normal' }
            ]
        };

        function getVar(name) {
            return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        }

        function resizeCanvas(canvas) {
            if (!canvas) return null;
            const rect = canvas.getBoundingClientRect();
            const dpr = window.devicePixelRatio || 1;
            canvas.width = Math.max(1, Math.floor(rect.width * dpr));
            canvas.height = Math.max(1, Math.floor(rect.height * dpr));
            const ctx = canvas.getContext('2d');
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            return { ctx, width: rect.width, height: rect.height };
        }

        function drawGrid(ctx, width, height, margin) {
            ctx.strokeStyle = getVar('--border');
            ctx.lineWidth = 1;
            ctx.globalAlpha = 0.7;
            const rows = 4;
            for (let i = 0; i <= rows; i++) {
                const y = margin + ((height - margin * 2) / rows) * i;
                ctx.beginPath();
                ctx.moveTo(margin, y);
                ctx.lineTo(width - margin, y);
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
        }

        function drawLineChart(canvas, labels, values) {
            const resized = resizeCanvas(canvas);
            if (!resized) return;
            const { ctx, width, height } = resized;
            const margin = 34;
            const accent = getVar('--accent');
            const accentLight = getVar('--accent-light');
            const textMuted = getVar('--text-muted');
            const bg = getVar('--bg-surface');

            ctx.clearRect(0, 0, width, height);
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, width, height);
            drawGrid(ctx, width, height, margin);

            const max = Math.max(...values, 1);
            const stepX = (width - margin * 2) / (values.length - 1);
            const points = values.map((value, index) => ({
                x: margin + stepX * index,
                y: height - margin - ((height - margin * 2) * value) / max,
                value
            }));

            ctx.beginPath();
            ctx.moveTo(points[0].x, height - margin);
            points.forEach(p => ctx.lineTo(p.x, p.y));
            ctx.lineTo(points[points.length - 1].x, height - margin);
            ctx.closePath();
            ctx.fillStyle = accentLight;
            ctx.fill();

            ctx.beginPath();
            points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
            ctx.strokeStyle = accent;
            ctx.lineWidth = 3;
            ctx.stroke();

            points.forEach(p => {
                ctx.beginPath();
                ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
                ctx.fillStyle = accent;
                ctx.fill();
                ctx.fillStyle = accent;
                ctx.font = '12px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(`${p.value}%`, p.x, p.y - 10);
            });

            ctx.fillStyle = textMuted;
            ctx.font = '12px sans-serif';
            ctx.textAlign = 'center';
            labels.forEach((label, index) => {
                const x = margin + stepX * index;
                ctx.fillText(label, x, height - 10);
            });
        }

        function drawBarChart(canvas, labels, values) {
            const resized = resizeCanvas(canvas);
            if (!resized) return;
            const { ctx, width, height } = resized;
            const margin = 34;
            const accent = getVar('--accent');
            const accentLight = getVar('--accent-light');
            const textMuted = getVar('--text-muted');
            const bg = getVar('--bg-surface');

            ctx.clearRect(0, 0, width, height);
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, width, height);
            drawGrid(ctx, width, height, margin);

            const max = Math.max(...values, 1);
            const innerW = width - margin * 2;
            const innerH = height - margin * 2;
            const gap = 14;
            const barWidth = (innerW - gap * (values.length - 1)) / values.length;

            values.forEach((value, index) => {
                const barH = (innerH * value) / max;
                const x = margin + index * (barWidth + gap);
                const y = height - margin - barH;
                ctx.fillStyle = accentLight;
                ctx.fillRect(x, y, barWidth, barH);
                ctx.strokeStyle = accent;
                ctx.lineWidth = 2;
                ctx.strokeRect(x, y, barWidth, barH);
                ctx.fillStyle = accent;
                ctx.font = '12px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(`${value}`, x + barWidth / 2, y - 8);
                ctx.fillStyle = textMuted;
                ctx.fillText(labels[index], x + barWidth / 2, height - 10);
            });
        }

        function renderDashboardStats() {
            const avgSleep = document.getElementById('avgSleep');
            const monthAlerts = document.getElementById('monthAlerts');
            const sessionCount = document.getElementById('sessionCount');
            const historyList = document.getElementById('historyList');
            const sleepCanvas = document.getElementById('somnolenceChart');
            const alertsCanvas = document.getElementById('alertsChart');

            if (avgSleep) {
                const avg = dashboardStats.somnolenceWeek.reduce((a, b) => a + b, 0) / dashboardStats.somnolenceWeek.length;
                avgSleep.textContent = `${Math.round(avg)}%`;
            }

            if (monthAlerts) {
                const total = dashboardStats.alertsMonth.reduce((a, b) => a + b, 0);
                monthAlerts.textContent = total;
            }

            if (sessionCount) {
                sessionCount.textContent = '12';
            }

            if (historyList) {
                historyList.innerHTML = dashboardStats.history.map(item => `
                    <div class="history-item">
                        <div class="history-meta">
                            <strong>${item.text}</strong>
                            <span>${item.date}</span>
                        </div>
                        <div class="badge">${item.level}</div>
                    </div>
                `).join('');
            }

            drawLineChart(sleepCanvas, ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'], dashboardStats.somnolenceWeek);
            drawBarChart(alertsCanvas, ['S1', 'S2', 'S3', 'S4'], dashboardStats.alertsMonth);
        }

        window.addEventListener('resize', () => {
            const dashboardSection = document.getElementById('dashboardSection');
            if (dashboardSection && !dashboardSection.classList.contains('hidden')) {
                renderDashboardStats();
            }
        });

        // ===== Download Functions =====
        function downloadApp(platform) {
            const pdfPath = 'SOMNGUARD_APK_EN_PROCESO.pdf';
            const link = document.createElement('a');
            link.href = pdfPath;
            link.download = pdfPath;
            document.body.appendChild(link);
            link.click();
            link.remove();
        }


        // Close modal with ESC key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal.active').forEach(modal => {
                    const modalId = modal.id.replace('Modal', '');
                    closeModal(modalId);
                });
            }
        });