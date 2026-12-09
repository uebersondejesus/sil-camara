import React, { useState } from 'react';
import { useSystemLogo } from '../utils/systemLogo';

interface ItapurangaLogoProps {
  className?: string;
  size?: number;
  showTitle?: boolean;
}

export const ItapurangaLogo: React.FC<ItapurangaLogoProps> = ({
  className = "w-12 h-12",
  size,
  showTitle = false,
}) => {
  const { logoUrl } = useSystemLogo();
  const [hasError, setHasError] = useState(false);

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`} style={size ? { width: size, height: size } : undefined}>
      <img
        key={logoUrl}
        src={hasError ? '/itapuranga.png' : logoUrl}
        alt="Brasão da Câmara Municipal de Itapuranga"
        className="w-full h-full object-contain shrink-0"
        loading="eager"
        decoding="sync"
        onError={() => setHasError(true)}
      />

      {showTitle && (
        <div className="flex flex-col">
          <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-slate-900 leading-tight">
            Câmara Municipal
          </span>
          <span className="text-[10px] sm:text-xs font-bold text-blue-700 uppercase tracking-widest">
            Itapuranga - GO
          </span>
        </div>
      )}
    </div>
  );
};
