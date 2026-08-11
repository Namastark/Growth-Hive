import React from 'react';

interface HexagonLogoProps {
  className?: string;
  height?: number;
  variant?: 'dark' | 'light' | 'auto';
}

export const HexagonLogo: React.FC<HexagonLogoProps> = ({
  className = '',
  height = 42,
  variant = 'auto',
}) => {
  const isLight = variant === 'light';
  const textColor = isLight ? '#FFFFFF' : '#1A1A1A';
  const maskColor = isLight ? '#1A1A1A' : '#FDFCFB';

  return (
    <div className={`inline-flex items-center shrink-0 ${className}`}>
      <svg
        viewBox="0 0 320 100"
        style={{ height, width: 'auto' }}
        preserveAspectRatio="xMinYMid meet"
        className="transition-opacity duration-200"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Unskewed Regular Hexagon Frame (all sides equal length = 40) */}
        <polygon
          points="30,15.36 70,15.36 90,50 70,84.64 30,84.64 10,50"
          stroke={textColor}
          strokeWidth="3.2"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Clean background cutout mask behind GROWTH text so frame line breaks cleanly under text */}
        <rect
          x="34"
          y="46"
          width="122"
          height="36"
          fill={maskColor}
        />

        {/* "GROWTH" - Montserrat Black / Heavy */}
        <text
          x="36"
          y="71"
          fill={textColor}
          fontFamily="Montserrat, sans-serif"
          fontWeight="900"
          fontSize="26"
          letterSpacing="-0.5px"
        >
          GROWTH
        </text>

        {/* "HIVE" - Montserrat Light */}
        <text
          x="162"
          y="71"
          fill={textColor}
          fontFamily="Montserrat, sans-serif"
          fontWeight="300"
          fontSize="26"
          letterSpacing="0.5px"
        >
          HIVE
        </text>

        {/* "SWEAT EQUITY STUDIO" - Sub-brand Tagline in Poppins */}
        <text
          x="132"
          y="86"
          fill={textColor}
          fontFamily="Poppins, sans-serif"
          fontWeight="500"
          fontSize="9.5"
          letterSpacing="1.4px"
        >
          SWEAT EQUITY STUDIO
        </text>
      </svg>
    </div>
  );
};
