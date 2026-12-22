import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

export function WorkshopLoadingScreen({ message = 'Preparing 3D Workshop Environment…' }) {
  return (
    <div className="bg-automotive-grid flex h-full min-h-[540px] w-full flex-col items-center justify-center bg-[#061D3D] px-6 text-center text-white">
      <div className="relative h-20 w-20">
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-white/15 border-t-gujappa-orange" />
        <img
          src="/logos/gujappa-g-mark.png"
          alt="GUJAPPA"
          className="h-full w-full p-3.5 object-contain"
        />
      </div>
      <p className="mt-5 font-heading text-sm font-bold uppercase tracking-[0.18em] text-white">
        Virtual Workshop
      </p>
      <p className="mt-2 text-xs text-slate-300">{message}</p>
    </div>
  );
}

export function WebGLFallback() {
  return (
    <div className="flex min-h-[520px] w-full flex-col items-center justify-center rounded-xl border border-gujappa-border bg-gujappa-navy p-8 text-center text-white">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gujappa-orange/20 text-gujappa-orange">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h2 className="mt-5 font-heading text-2xl font-bold">
        3D WebGL View Unavailable on This Device
      </h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
        Your browser or graphics driver temporarily paused or does not support WebGL 3D
        rendering. Try clicking Retry 3D View below, or continue browsing all GUJAPPA
        facilities from our business pages.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="btn-primary"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Retry 3D View</span>
        </button>
        <Link to="/motors" className="btn-outline-light">
          <span>Go to Motors Page</span>
        </Link>
      </div>
    </div>
  );
}
