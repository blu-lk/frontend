import type { SVGProps } from 'react';

export interface BluLogoProps {
  variant?: 'horizontal' | 'stacked' | 'mark';
  theme?: 'light' | 'dark';
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
}

/**
 * Geometric twin-peak BLU wing monogram traced directly from the official brand sheet.
 * Light theme: #3268C6 | Dark theme: #DAEAFE
 */
export function BluMarkSvg({
  theme = 'light',
  className = 'h-9 w-9',
  ...props
}: SVGProps<SVGSVGElement> & { theme?: 'light' | 'dark' }) {
  const fill = theme === 'dark' ? '#DAEAFE' : '#3268C6';
  return (
    <svg
      viewBox="0 0 120 116"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {/* Left architectural wing peak */}
      <path
        d="M23.2 2.2C23.8 1.2 25.1 1.1 25.9 1.9L47.3 23.3C48 24 47.9 25.1 47.2 25.7L3.3 68.7C2.1 69.8 0.2 68.6 0.8 67.1L23.2 2.2Z"
        fill={fill}
      />
      {/* Right sweeping architectural wing peak */}
      <path
        d="M71.5 1.9C72.3 1.1 73.6 1.3 74.2 2.3L118.9 113.1C119.5 114.6 117.6 115.9 116.5 114.7L49.7 25.7C49.1 25 49.1 23.9 49.8 23.3L71.5 1.9Z"
        fill={fill}
      />
    </svg>
  );
}

/**
 * Geometric BLU wordmark featuring the signature curved L-to-U interlock from the brand sheet.
 */
function BluWordmarkSvg({
  fill,
  className,
}: {
  fill: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 162 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* B */}
      <path
        d="M2 4H29.5C40.4 4 47.4 9.5 47.4 18C47.4 23.4 44.1 27.3 39.2 28.9C45.3 30.4 49.2 35 49.2 41.3C49.2 50.4 41.8 55.6 29.8 55.6H2V4ZM16.4 14.6V24.2H26.9C30.8 24.2 33.1 22.4 33.1 19.4C33.1 16.4 30.8 14.6 26.9 14.6H16.4ZM16.4 34.4V45H28.1C32.4 45 34.9 43 34.9 39.7C34.9 36.4 32.4 34.4 28.1 34.4H16.4Z"
        fill={fill}
      />
      {/* L with curved bottom arm nestled into U */}
      <path
        d="M57 4H71.6V44.4H93.2C94.9 49 97.6 52.8 101.6 55.6H57V4Z"
        fill={fill}
      />
      {/* U */}
      <path
        d="M99.2 4H113.8V33.2C113.8 40.3 118.2 44.5 125.1 44.5C132 44.5 136.4 40.3 136.4 33.2V4H151V33.8C151 47.9 140.4 56.4 125.1 56.4C109.8 56.4 99.2 47.9 99.2 33.8V4Z"
        fill={fill}
      />
    </svg>
  );
}

const HORIZONTAL_SIZES = {
  sm: { mark: 'h-6 w-[25px]', word: 'h-[22px] w-auto' },
  md: { mark: 'h-8 w-[33px]', word: 'h-[28px] w-auto' },
  lg: { mark: 'h-10 w-[41px]', word: 'h-[34px] w-auto' },
  xl: { mark: 'h-12 w-[50px]', word: 'h-[40px] w-auto' },
};

export function BluLogo({
  variant = 'horizontal',
  theme = 'light',
  size = 'md',
  className = '',
}: BluLogoProps) {
  if (variant === 'mark') {
    const dim =
      size === 'sm'
        ? 'h-6 w-6'
        : size === 'lg'
          ? 'h-10 w-10'
          : size === 'xl'
            ? 'h-12 w-12'
            : 'h-8 w-8';
    return (
      <span translate="no" className={`inline-flex items-center justify-center ${className}`}>
        <BluMarkSvg theme={theme} className={dim} />
      </span>
    );
  }

  if (variant === 'stacked') {
    const wingFill = theme === 'dark' ? '#DAEAFE' : '#3268C6';
    const wordFill = theme === 'dark' ? '#8CB7EE' : '#1A335D';
    return (
      <span
        translate="no"
        className={`inline-flex items-center ${className}`}
        aria-label="BLU"
      >
        <svg
          viewBox="0 0 184 176"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-auto"
          aria-hidden="true"
        >
          {/* Left wing */}
          <path
            d="M35.5 3.3C36.4 1.8 38.4 1.7 39.6 2.9L72.3 35.6C73.4 36.7 73.3 38.4 72.2 39.4L5.1 105.1C3.2 106.8 0.3 105 1.2 102.7L35.5 3.3Z"
            fill={wingFill}
          />
          {/* Right sweeping wing extending beside BLU */}
          <path
            d="M109.4 2.9C110.6 1.7 112.6 2 113.5 3.5L181.9 173C182.8 175.3 179.9 177.2 178.2 175.4L76 39.4C75.1 38.3 75.2 36.6 76.2 35.6L109.4 2.9Z"
            fill={wingFill}
          />
          {/* Stacked BLU nested under the left wing */}
          <g transform="translate(2, 110) scale(0.84)">
            <path
              d="M2 4H29.5C40.4 4 47.4 9.5 47.4 18C47.4 23.4 44.1 27.3 39.2 28.9C45.3 30.4 49.2 35 49.2 41.3C49.2 50.4 41.8 55.6 29.8 55.6H2V4ZM16.4 14.6V24.2H26.9C30.8 24.2 33.1 22.4 33.1 19.4C33.1 16.4 30.8 14.6 26.9 14.6H16.4ZM16.4 34.4V45H28.1C32.4 45 34.9 43 34.9 39.7C34.9 36.4 32.4 34.4 28.1 34.4H16.4Z"
              fill={wordFill}
            />
            <path
              d="M57 4H71.6V44.4H93.2C94.9 49 97.6 52.8 101.6 55.6H57V4Z"
              fill={wordFill}
            />
            <path
              d="M99.2 4H113.8V33.2C113.8 40.3 118.2 44.5 125.1 44.5C132 44.5 136.4 40.3 136.4 33.2V4H151V33.8C151 47.9 140.4 56.4 125.1 56.4C109.8 56.4 99.2 47.9 99.2 33.8V4Z"
              fill={wordFill}
            />
          </g>
        </svg>
      </span>
    );
  }

  // Horizontal lockup: Wing + BLU in matching brand hue
  const color = theme === 'dark' ? '#DAEAFE' : '#3268C6';
  const sz = HORIZONTAL_SIZES[size];
  return (
    <span
      translate="no"
      className={`inline-flex items-center gap-1.5 ${className}`}
      aria-label="BLU"
    >
      <BluMarkSvg theme={theme} className={`${sz.mark} shrink-0`} />
      <BluWordmarkSvg fill={color} className={`${sz.word} shrink-0`} />
    </span>
  );
}
