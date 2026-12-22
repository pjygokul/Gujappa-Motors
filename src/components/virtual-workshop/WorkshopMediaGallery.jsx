import React, { useState } from 'react';
import { ImageIcon, Video, FolderOpen } from 'lucide-react';

function ZonePhotoItem({ photo }) {
  const [failed, setFailed] = useState(false);

  if (!failed) {
    return (
      <figure className="overflow-hidden rounded-lg border border-gujappa-border bg-gujappa-silver">
        <img
          src={photo.src}
          alt={photo.caption}
          loading="lazy"
          onError={() => setFailed(true)}
          className="aspect-[16/10] w-full object-cover"
        />
        <figcaption className="px-3 py-2 text-[11px] font-medium text-gujappa-muted">
          {photo.caption}
        </figcaption>
      </figure>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gujappa-navy/20 bg-gujappa-silver/70 p-4 text-center">
      <ImageIcon className="h-6 w-6 text-gujappa-navy/40" />
      <p className="mt-2 font-heading text-[11px] font-semibold text-gujappa-navy">
        {photo.caption}
      </p>
      <code className="mt-1 break-all rounded bg-white px-2 py-0.5 text-[10px] text-gujappa-muted">
        /public{photo.src}
      </code>
    </div>
  );
}

function ZoneVideoItem({ video }) {
  const [failed, setFailed] = useState(false);

  if (!failed) {
    return (
      <div className="overflow-hidden rounded-lg border border-gujappa-border bg-black">
        <video
          src={video.src}
          controls
          preload="none"
          onError={() => setFailed(true)}
          className="aspect-video w-full object-cover"
        />
        <p className="bg-gujappa-navy px-3 py-2 text-[11px] font-medium text-slate-200">
          {video.caption}
        </p>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border border-dashed border-gujappa-navy/20 bg-gujappa-silver/70 p-3.5 text-left">
      <Video className="h-5 w-5 shrink-0 text-gujappa-orange" />
      <div>
        <p className="font-heading text-[11px] font-semibold text-gujappa-navy">
          {video.caption}
        </p>
        <code className="text-[10px] text-gujappa-muted">/public{video.src}</code>
      </div>
    </div>
  );
}

export function WorkshopMediaGallery({ zone }) {
  const hasMedia = (zone.photos && zone.photos.length > 0) || (zone.videos && zone.videos.length > 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-heading text-[11px] font-bold uppercase tracking-[0.14em] text-gujappa-navy">
          Workshop Photos &amp; Videos
        </span>
        <span className="inline-flex items-center gap-1 rounded bg-gujappa-orange-soft px-2 py-0.5 text-[10px] font-semibold text-gujappa-orange">
          <FolderOpen className="h-3 w-3" />
          Placeholder Slots
        </span>
      </div>

      {!hasMedia ? (
        <div className="rounded-lg border border-dashed border-gujappa-border bg-gujappa-silver/50 p-4 text-xs text-gujappa-muted">
          Drop real zone photos into <code>/public{zone.mediaFolder}</code> to display them here.
        </div>
      ) : (
        <div className="space-y-3">
          {zone.photos?.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {zone.photos.map((photo) => (
                <ZonePhotoItem key={photo.src} photo={photo} />
              ))}
            </div>
          )}

          {zone.videos?.length > 0 && (
            <div className="space-y-2.5">
              {zone.videos.map((video) => (
                <ZoneVideoItem key={video.src} video={video} />
              ))}
            </div>
          )}
        </div>
      )}

      <p className="text-[10px] leading-relaxed text-gujappa-muted">
        Media paths load on demand and display genuine workshop assets automatically once
        uploaded to <code>/public{zone.mediaFolder}</code>.
      </p>
    </div>
  );
}
