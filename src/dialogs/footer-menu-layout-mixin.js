/** @typedef {new (...args: any[]) => import('lit').LitElement} LitElementConstructor */

/**
 * @typedef {new (...args: any[]) => {
 *     _footerMenuResizeObserver: ResizeObserver | null,
 *     _observedFooterMenu: HTMLElement | null,
 *     _observeFooterMenu: () => void,
 *     _updateFooterMenuLayout: () => void,
 * }} FooterMenuLayoutHostConstructor
 */

/**
 * @template {LitElementConstructor} T
 * @param {T} Base
 * @returns {T & FooterMenuLayoutHostConstructor}
 */
export const FooterMenuLayoutMixin = (Base) =>
    class extends Base {
        /** @type {ResizeObserver | null} */
        _footerMenuResizeObserver = null;

        /** @type {HTMLElement | null} */
        _observedFooterMenu = null;

        connectedCallback() {
            super.connectedCallback();
            this._observeFooterMenu();
        }

        firstUpdated(changedProperties) {
            super.firstUpdated(changedProperties);
            this._footerMenuResizeObserver ??= new ResizeObserver(() =>
                this._updateFooterMenuLayout(),
            );
            this._observeFooterMenu();
        }

        updated(changedProperties) {
            super.updated(changedProperties);
            this._observeFooterMenu();
            this._updateFooterMenuLayout();
        }

        disconnectedCallback() {
            this._footerMenuResizeObserver?.disconnect();
            this._observedFooterMenu = null;
            super.disconnectedCallback();
        }

        _observeFooterMenu() {
            if (!this.isConnected) {
                return;
            }

            const footerMenu = /** @type {HTMLElement | null} */ (
                this.renderRoot?.querySelector('.footer-menu') ?? null
            );
            if (footerMenu !== this._observedFooterMenu) {
                this._footerMenuResizeObserver?.disconnect();
                this._observedFooterMenu = footerMenu;
            }

            if (footerMenu && this._footerMenuResizeObserver) {
                this._footerMenuResizeObserver.observe(footerMenu);
            }
        }

        _updateFooterMenuLayout() {
            if (!this.isConnected) {
                return;
            }

            const footerMenu = /** @type {HTMLElement | null} */ (
                this.renderRoot?.querySelector('.footer-menu') ?? null
            );
            if (!footerMenu?.clientWidth) {
                return;
            }

            const buttons = Array.from(footerMenu.children).filter((child) =>
                child.matches('.button'),
            );
            if (buttons.length < 2) {
                footerMenu.classList.remove('footer-menu--wrapped');
                return;
            }

            // Measure natural button sizes first so the wrapped state clears when space returns.
            footerMenu.classList.remove('footer-menu--wrapped');
            const firstButtonTop = buttons[0].getBoundingClientRect().top;
            const isWrapped = buttons.some(
                (button) => button.getBoundingClientRect().top > firstButtonTop + 1,
            );
            footerMenu.classList.toggle('footer-menu--wrapped', isWrapped);
        }
    };
