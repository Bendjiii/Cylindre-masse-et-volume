import {useId, useState, type ReactNode} from 'react';

interface TooltipProps {
  content: string;
  children: ReactNode;
  position?: 'top' | 'bottom';
  align?: 'center' | 'left' | 'right';
  className?: string;
}

export function Tooltip({
  content,
  children,
  position = 'top',
  align = 'center',
  className = '',
}: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const tooltipId = useId();

  const positionClasses =
    position === 'top' ? 'bottom-full mb-2' : 'top-full mt-2';

  const alignClasses =
    align === 'left'
      ? 'left-0'
      : align === 'right'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';

  const arrowPositionClasses =
    position === 'top'
      ? 'top-full border-t-slate-900 border-x-transparent border-b-transparent'
      : 'bottom-full border-b-slate-900 border-x-transparent border-t-transparent';

  const arrowAlignClasses =
    align === 'left'
      ? 'left-4'
      : align === 'right'
        ? 'right-4'
        : 'left-1/2 -translate-x-1/2';

  return (
    <div
      className={`relative inline-flex ${className}`}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      aria-describedby={visible ? tooltipId : undefined}
    >
      {children}
      <div
        id={tooltipId}
        role="tooltip"
        aria-hidden={!visible}
        className={`pointer-events-none absolute z-50 w-max max-w-[230px] rounded-lg bg-slate-900 px-3 py-2 text-left text-xs font-normal leading-snug text-white shadow-md transition-opacity duration-150 ${positionClasses} ${alignClasses} ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {content}
        <span
          aria-hidden="true"
          className={`absolute h-0 w-0 border-4 ${arrowPositionClasses} ${arrowAlignClasses}`}
        />
      </div>
    </div>
  );
}
