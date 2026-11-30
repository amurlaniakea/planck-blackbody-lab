# Radiación del Cuerpo Negro de Max Planck — Laboratorio Interactivo (ES / EN / FR)

[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Live%20Demo-00f3ff?style=for-the-badge&logo=github)](https://amurlaniakea.github.io/planck-blackbody-lab/)
[![License: AGPL-3.0-or-later](https://img.shields.io/badge/License-AGPL--3.0--or--later-ff007f?style=for-the-badge)](LICENSE)

Aplicación web didáctica, visual e interactiva diseñada para aulas de **Bachillerato** y **Universidad** sobre el nacimiento de la física cuántica en 1900: **la Ley de Radiación del Cuerpo Negro de Max Planck**.

---

## Características Principales

1. **Simulador Interactivo de la Ley de Planck vs. Catástrofe Ultravioleta:**
   - Control deslizante de Temperatura ($300\text{ K}$ a $12\,000\text{ K}$) con preajustes astronómicos y físicos (Cuerpo humano, Bombilla incandescente, Superficie del Sol, Estrella azul Rigel, Fondo Cósmico de Microondas).
   - Comparación en tiempo real entre **Ley de Planck (Cuántica)**, **Aproximación de Rayleigh-Jeans (Clásica / Catástrofe UV)** y **Ley de Wien**.
   - Cálculo dinámico del pico de emisión $\lambda_{\max}$ (Ley de Desplazamiento de Wien), Potencia Total Irradiada (Ley de Stefan-Boltzmann) y percepción real del color emitido por el cuerpo negro.
   - Renderizado en **HTML5 Canvas** con curvas geodésicas iluminadas mediante efecto neón (`shadowBlur`).

2. **Deducción Paso a Paso de la Ecuación de Planck (1900):**
   - Explicación pedagógica estructurada en 4 etapas: el problema de la cavidad resonante, la interpolación termodinámica de la entropía, la hipótesis de cuantización $E = n h \nu$ y la fórmula final $B_\lambda(T)$.
   - Selector de nivel didáctico: **Nivel Bachillerato** (conceptual y algebraico) vs. **Nivel Universitario** (mecánica estadística, modos de cavidad y función de partición).

3. **Laboratorios Cuánticos Complementarios:**
   - **Experimento de la Doble Rendija (Young / Dualidad Onda-Partícula):** Simulación interactiva con haz de fotones/electrones, detector de camino (colapso de función de onda) y patrón de interferencia con efecto neón.
   - **Efecto Fotoeléctrico (Einstein, 1905):** Demostración directa de la cuantización de Planck $E = h\nu - \Phi$ con distintos metales (Cesio, Sodio, Cobre, Platino).

4. **Biografía Completa y Contexto Histórico (Sección Plegable):**
   - Acordeón cerrado por defecto con la biografía detallada de **Max Karl Ernst Ludwig Planck (1858–1947)**, el Berlín científico de finales del siglo XIX (Physikalisch-Technische Reichsanstalt), su tragedia personal y su legado.

5. **Internacionalización y Accesibilidad Visual:**
   - Selector instantáneo de idioma: **Español (ES)**, **English (EN)** y **Français (FR)**.
   - Tema oscuro de alta fidelidad por defecto con tipografía monoespaciada (`JetBrains Mono` / `Fira Code`) y selector de **Modo Oscuro / Modo Claro**.

---

## Despliegue en GitHub Pages

Este repositorio incluye un flujo de trabajo automático en `.github/workflows/pages.yml` listo para desplegarse en `https://amurlaniakea.github.io/planck-blackbody-lab/`.

---

## 📧 Contacto

- **Autor**: Pedro Sordo Martínez
- **e-mail**: amurlaniakea@gmail.com
- **Hugging Face**: [MagoPredator](https://huggingface.co/MagoPredator)

---

## Licencia

Este proyecto está licenciado bajo la **GNU Affero General Public License v3.0 or later** — ver el archivo [LICENSE](LICENSE) para el texto completo.