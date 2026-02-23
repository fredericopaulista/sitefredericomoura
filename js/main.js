// Função utilitária para capturar elementos
const qs = (selector) => document.querySelector(selector);
const qsa = (selector) => document.querySelectorAll(selector);

// 1. Animações de Scroll (Intersection Observer)
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target); // Anima apenas com a primeira entrada
        }
    });
}, observerOptions);

document.addEventListener('DOMContentLoaded', () => {
    // Observar elementos para animações genéricas
    const animatedElements = qsa('.fade-in, .slide-in-left, .slide-in-right');
    animatedElements.forEach(el => observer.observe(el));

    // 2. Interatividade dos Serviços (Expandir)
    const serviceCards = qsa('.service-card');
    serviceCards.forEach(card => {
        const btn = card.querySelector('.expand-btn');
        if (btn) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                // Fecha as outras
                serviceCards.forEach(c => {
                    if (c !== card) c.classList.remove('expanded');
                });
                // Alterna a atual
                card.classList.toggle('expanded');
            });
        }
    });

    // 3. Contadores Animados (Resultados)
    const counters = qsa('.counter-value');
    let counted = false;

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !counted) {
                counted = true;
                counters.forEach(counter => {
                    const target = +counter.getAttribute('data-target');
                    const duration = 2000; // 2 segundos
                    const increment = target / (duration / 16); // 60fps

                    let current = 0;
                    const updateCounter = () => {
                        current += increment;
                        if (current < target) {
                            counter.innerText = Math.ceil(current) + (counter.getAttribute('data-plus') ? '+' : '');
                            requestAnimationFrame(updateCounter);
                        } else {
                            counter.innerText = target + (counter.getAttribute('data-plus') ? '+' : '');
                        }
                    };
                    updateCounter();
                });
            }
        });
    }, { threshold: 0.5 });

    const resultsSection = qs('#resultados');
    if (resultsSection) {
        counterObserver.observe(resultsSection);
    }

    // 4. Slider de Cases (simples)
    const track = qs('.slider-track');
    const slides = qsa('.slider-slide');
    const prevBtn = qs('.slider-prev');
    const nextBtn = qs('.slider-next');
    let currentSlide = 0;

    if (track && slides.length > 0 && prevBtn && nextBtn) {
        const updateSlider = () => {
            track.style.transform = `translateX(-${currentSlide * 100}%)`;
        };

        nextBtn.addEventListener('click', () => {
            currentSlide = (currentSlide + 1) % slides.length;
            updateSlider();
        });

        prevBtn.addEventListener('click', () => {
            currentSlide = (currentSlide - 1 + slides.length) % slides.length;
            updateSlider();
        });
    }

    // 5. Filtro do Blog Dinâmico
    const filterBtns = qsa('.filter-btn');
    const blogCards = qsa('.blog-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remover active de todos os botões
            filterBtns.forEach(b => b.classList.remove('bg-blue-600', 'text-white'));
            filterBtns.forEach(b => b.classList.add('bg-white', 'text-slate-600'));

            // Adicionar active no clicado
            btn.classList.remove('bg-white', 'text-slate-600');
            btn.classList.add('bg-blue-600', 'text-white');

            const filter = btn.getAttribute('data-filter');

            blogCards.forEach(card => {
                const category = card.getAttribute('data-category');
                if (filter === 'all' || filter === category) {
                    card.style.display = 'block';
                    setTimeout(() => card.style.opacity = '1', 10);
                } else {
                    card.style.opacity = '0';
                    setTimeout(() => card.style.display = 'none', 300);
                }
            });
        });
    });

    // 6. Accordion do FAQ
    const faqItems = qsa('.faq-item');
    faqItems.forEach(item => {
        const header = item.querySelector('.faq-header');
        header.addEventListener('click', () => {
            const isActive = item.classList.contains('accordion-active');

            // Fechar todos
            faqItems.forEach(faq => {
                faq.classList.remove('accordion-active');
                faq.querySelector('.accordion-content').style.maxHeight = null;
            });

            // Se não estava ativo, abre.
            if (!isActive) {
                item.classList.add('accordion-active');
                const content = item.querySelector('.accordion-content');
                content.style.maxHeight = content.scrollHeight + "px";
            }
        });
    });

    // 7. Formulário de Contato e Integração com WhatsApp
    const contactForm = qs('#contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const btn = contactForm.querySelector('button[type="submit"]');
            const originalText = btn.innerHTML;
            btn.innerHTML = 'Processando...';
            btn.disabled = true;

            const name = qs('#name').value;
            const email = qs('#email').value;
            const phone = qs('#phone').value;
            const message = qs('#message').value;

            // Formatar mensagem para WhatsApp
            const phoneNumb = "5531998955912";
            const sourceUrl = window.location.href;
            const waMessage = `Olá Frederico, me chamo ${name}.%0A%0AEmail: ${email}%0ATelefone: ${phone}%0A%0AMensagem:%0A${message}%0A%0AOrigem do Contato: ${sourceUrl}`;
            const waUrl = `https://wa.me/${phoneNumb}?text=${waMessage}`;

            // Simular um breve delay de "envio" (feedback visual)
            setTimeout(() => {
                const formStatus = qs('#form-status');
                formStatus.classList.remove('hidden');
                formStatus.textContent = 'Redirecionando para o WhatsApp...';
                formStatus.classList.add('text-green-600', 'bg-green-100', 'p-3', 'rounded-lg', 'mt-4');

                // Limpar btn e formulário
                btn.innerHTML = originalText;
                btn.disabled = false;
                contactForm.reset();

                // Abrir wa
                window.open(waUrl, '_blank');

                setTimeout(() => {
                    formStatus.classList.add('hidden');
                }, 5000);

            }, 800);
        });
    }

    // 8. Interceptar Cliques em Links do WhatsApp para inserir Origem Dinâmica
    const waLinks = document.querySelectorAll('a[href*="wa.me"], a[href*="api.whatsapp.com"]');
    waLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const originalHref = this.getAttribute('href');
            const currentUrl = window.location.href;
            const appendText = `\n\n[Origem do Contato: ${currentUrl}]`;

            let newHref = originalHref;
            if (originalHref.includes('?text=')) {
                newHref = originalHref + encodeURIComponent(appendText);
            } else if (originalHref.includes('&text=')) {
                newHref = originalHref + encodeURIComponent(appendText);
            } else {
                const separator = originalHref.includes('?') ? '&' : '?';
                newHref = originalHref + separator + 'text=' + encodeURIComponent(`Olá! Gostaria de falar sobre os serviços.\n\n[Origem do Contato: ${currentUrl}]`);
            }

            window.open(newHref, '_blank');
        });
    });
});
