/* ============================================================
   script.js — Portfólio camila fernandes
   Módulos: tipagem, nav, scroll-spy, métricas, filtros, form
============================================================ */

'use strict';

// ─── Aguarda o DOM estar pronto ────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initTypewriter();
  initNav();
  initScrollSpy();
  initMetrics();
  initFilters();
  initContactForm();
  initFooterYear();
});


/* ============================================================
   1. EFEITO DE DIGITAÇÃO (Hero)
============================================================ */
function initTypewriter() {
  const target = document.getElementById('typed-name');
  if (!target) return;

  const text   = 'camila fernandes.';
  const speed  = 90; // ms por caractere
  const delay  = 600; // ms antes de começar

  let i = 0;

  function type() {
    if (i < text.length) {
      target.textContent += text[i];
      i++;
      setTimeout(type, speed);
    }
  }

  setTimeout(type, delay);
}


/* ============================================================
   2. NAVEGAÇÃO — scroll + hamburger
============================================================ */
function initNav() {
  const header = document.getElementById('nav-header');
  const toggle = document.getElementById('nav-toggle');
  const links  = document.getElementById('nav-links');

  // Adiciona classe quando o usuário rola a página
  function handleScroll() {
    const scrolled = window.scrollY > 20;
    header.classList.toggle('scrolled', scrolled);
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // estado inicial

  // Hambúrguer — abre/fecha menu mobile
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!isOpen));
      links.classList.toggle('open', !isOpen);
    });

    // Fecha o menu ao clicar em um link
    links.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        toggle.setAttribute('aria-expanded', 'false');
        links.classList.remove('open');
      });
    });

    // Fecha o menu ao clicar fora
    document.addEventListener('click', (e) => {
      if (!header.contains(e.target)) {
        toggle.setAttribute('aria-expanded', 'false');
        links.classList.remove('open');
      }
    });

    // Fecha com Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        toggle.setAttribute('aria-expanded', 'false');
        links.classList.remove('open');
      }
    });
  }
}


/* ============================================================
   3. SCROLL SPY — destaca link ativo no nav
============================================================ */
function initScrollSpy() {
  const navLinks = document.querySelectorAll('.nav-link[data-section]');
  const sections = document.querySelectorAll('section[id]');

  if (!navLinks.length || !sections.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          const isActive = link.dataset.section === entry.target.id;
          link.classList.toggle('active', isActive);
        });
      }
    });
  }, {
    rootMargin: '-40% 0px -55% 0px',
    threshold: 0
  });

  sections.forEach(section => observer.observe(section));
}


/* ============================================================
   4. ANIMAÇÃO DAS MÉTRICAS
   Contador que sobe até o valor alvo ao entrar na viewport
============================================================ */
function initMetrics() {
  const numbers = document.querySelectorAll('.metric-number[data-target]');
  if (!numbers.length) return;

  function easeOut(t) {
    return 1 - Math.pow(1 - t, 3); // cúbica
  }

  function animateCounter(el) {
    const target   = parseInt(el.dataset.target, 10);
    const duration = 1400; // ms
    const start    = performance.now();

    function step(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const value    = Math.round(easeOut(progress) * target);
      el.textContent = value;
      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  // Dispara a animação quando o elemento entra na tela
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  numbers.forEach(el => observer.observe(el));
}


/* ============================================================
   5. FILTROS DE PROJETOS
============================================================ */
function initFilters() {
  const filterBtns  = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  if (!filterBtns.length || !projectCards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      // Atualiza botões
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Filtra cards
      projectCards.forEach(card => {
        const match = filter === 'todos' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
      });
    });
  });
}


/* ============================================================
   6. FORMULÁRIO DE CONTATO — validação + feedback
============================================================ */
function initContactForm() {
  const form       = document.getElementById('contact-form');
  const successMsg = document.getElementById('form-success');
  if (!form) return;

  // Validação de campo individual
  function validateField(field) {
    const group = field.closest('.form-group');
    const error = group.querySelector('.form-error');
    let   msg   = '';

    if (!field.value.trim()) {
      msg = 'Este campo é obrigatório.';
    } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
      msg = 'Informe um email válido.';
    } else if (field.tagName === 'TEXTAREA' && field.value.trim().length < 10) {
      msg = 'Mensagem muito curta. Escreva pelo menos 10 caracteres.';
    }

    field.classList.toggle('error', !!msg);
    if (error) error.textContent = msg;
    return !msg;
  }

  // Validação ao sair do campo
  form.querySelectorAll('input, textarea').forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('error')) validateField(field);
    });
  });

  // Submissão
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const fields  = [...form.querySelectorAll('input, textarea')];
    const isValid = fields.every(f => validateField(f));

    if (!isValid) return;

    // Simula envio (troque por fetch real para seu backend)
    form.classList.add('submitting');

    try {
      await simulateSend(1800); // Remove em produção

      form.classList.remove('submitting');
      form.reset();
      if (successMsg) {
        successMsg.classList.add('visible');
        setTimeout(() => successMsg.classList.remove('visible'), 6000);
      }
    } catch (err) {
      form.classList.remove('submitting');
      console.error('Erro ao enviar:', err);
      // Em produção: exibir mensagem de erro global
    }
  });
}

/**
 * Simula latência de envio para demonstração.
 * Em produção, substitua por:
 *
 *   await fetch('/api/contact', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify({ nome, email, mensagem })
 *   });
 */
function simulateSend(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}


/* ============================================================
   7. ANO ATUAL NO RODAPÉ
============================================================ */
function initFooterYear() {
  const el = document.getElementById('footer-year');
  if (el) el.textContent = new Date().getFullYear();
}
