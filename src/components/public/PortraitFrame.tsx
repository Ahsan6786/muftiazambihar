import React from "react";

interface PortraitFrameProps {
  portraitUrl?: string;
  scholarName: string;
}

export function PortraitFrame({ portraitUrl, scholarName }: PortraitFrameProps) {
  const src = portraitUrl || "/media/profile.webp";

  return (
    <div className="w-full max-w-[360px] sm:max-w-[400px] md:max-w-full mx-auto border border-[#E2DFD7] bg-white p-2.5">
      <div className="bg-[#F3F1EC] aspect-[4/5] w-full overflow-hidden pt-2 px-1 flex items-end justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={scholarName}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-contain object-bottom"
        />
      </div>
    </div>
  );
}
