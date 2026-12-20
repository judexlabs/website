declare namespace astroHTML.JSX {
  interface HamurElementAttributes extends HTMLAttributes {
    align?: 'start' | 'center' | 'end' | undefined | null;
    'align-offset'?: number | string | undefined | null;
    'close-on-click'?: boolean | string | undefined | null;
    'default-open'?: boolean | string | undefined | null;
    disabled?: boolean | string | undefined | null;
    href?: string | undefined | null;
    'loop-focus'?: boolean | string | undefined | null;
    modal?: boolean | string | undefined | null;
    open?: boolean | string | undefined | null;
    orientation?: 'horizontal' | 'vertical' | undefined | null;
    side?: 'top' | 'right' | 'bottom' | 'left' | 'inline-start' | 'inline-end' | undefined | null;
    'side-offset'?: number | string | undefined | null;
    value?: string | undefined | null;
  }

  interface IntrinsicElements {
    'hamur-menu': HamurElementAttributes;
    'hamur-menu-trigger': HamurElementAttributes;
    'hamur-menu-positioner': HamurElementAttributes;
    'hamur-menu-popup': HamurElementAttributes;
    'hamur-menu-radio-group': HamurElementAttributes;
    'hamur-menu-radio-item': HamurElementAttributes;
    'hamur-menu-radio-item-indicator': HamurElementAttributes;
    'hamur-menu-link-item': HamurElementAttributes;
    'hamur-menu-item': HamurElementAttributes;
  }
}
