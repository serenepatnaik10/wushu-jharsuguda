import { PlayCircle, ZoomIn } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getGallery } from '../../services/publicApi.js';
import { LoadState } from '../../shared/LoadState.jsx';
import { Modal } from '../../shared/Modal.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';
import { DemoLabel } from '../../shared/DemoLabel.jsx';
import { safeUrl } from '../../shared/safeUrl.js';
import { useAsyncData } from '../../shared/useAsyncData.js';

export function GalleryPage() {
  const { openLightbox, siteData } = useOutletContext() || {};
  const seo = siteData?.seo || {};
  const { data, loading, error, retry } = useAsyncData(getGallery, []);
  const [albumCat, setAlbumCat] = useState('All');
  const [selectedVideo, setSelectedVideo] = useState(null);

  const filteredPhotos = useMemo(() => {
    return (data?.photos || []).filter((p) => albumCat === 'All' || p.albumCategory === albumCat);
  }, [data, albumCat]);

  const lightboxList = useMemo(
    () =>
      filteredPhotos.map((p) => ({
        src: p.photograph || '/images/photos/manilajf9831-07.jpg',
        title: `${p.albumCategory} — ${p.title}`,
        description: p.lightboxDescription,
        alt: p.altText,
      })),
    [filteredPhotos],
  );

  if (loading || error) {
    return <LoadState loading={loading} error={error} retry={retry} loadingMessage="Loading gallery…" errorMessage="Unable to load the gallery. Please try again." />;
  }

  const videos = data?.videos || [];

  return (
    <div>
      <SEOHead title={seo.galleryTitle || ''} description={seo.galleryDescription || ''} />

      <section className="py-16 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">MOMENTS THAT MOVE US</span>
              <h1 className="font-display text-3xl sm:text-4xl text-[var(--text-primary)] mt-1">Beyond the medals.</h1>
            </div>
            <div className="flex flex-wrap gap-2">
              {['All', 'Championships', 'Training', 'Awards'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setAlbumCat(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
                    albumCat === cat ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]' : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  {cat === 'All' ? 'All albums' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Photographs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredPhotos.map((p, idx) => (
              <button key={p._id} type="button" onClick={() => openLightbox(lightboxList[idx], lightboxList)} className="jdwa-surface rounded-xl overflow-hidden text-left group flex flex-col">
                <div className="w-full h-52 overflow-hidden border-b border-[var(--border-subtle)]">
                  <img
                    src={safeUrl(p.photograph) || '/images/photos/manilajf9831-07.jpg'}
                    alt={p.altText}
                    loading="lazy"
                    decoding="async"
                    width={1200}
                    height={675}
                    className="w-full h-full object-contain bg-[var(--bg-band)] transition-transform duration-200"
                  />
                </div>
                <div className="p-4 flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase text-[var(--accent)]">{p.albumCategory}</span>
                    <ZoomIn className="w-4 h-4 text-[var(--accent)]" />
                  </div>
                  {p.isDemo && <DemoLabel />}
                  <h2 className="text-base font-bold text-[var(--text-primary)]">{p.title}</h2>
                  <p className="text-xs text-[var(--text-muted)]">{p.shortSubtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Videos */}
      <section className="jdwa-band py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">VIDEO HIGHLIGHTS</span>
            <h2 className="font-display text-3xl text-[var(--text-primary)] mt-1">Videos ({videos.length})</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {videos.map((v) => (
              <button key={v._id} type="button" onClick={() => setSelectedVideo(v)} className="jdwa-surface rounded-xl overflow-hidden text-left group flex flex-col">
                <div className="relative aspect-video overflow-hidden border-b border-[var(--border-subtle)]">
                  <img
                    src={safeUrl(v.thumbnail) || '/images/photos/manilajf9831-08.jpg'}
                    alt={v.title}
                    loading="lazy"
                    decoding="async"
                    width={800}
                    height={450}
                    className="w-full h-full object-contain bg-[var(--bg-band)] transition-transform duration-200"
                  />
                  <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                    <PlayCircle className="w-12 h-12 text-[#E7C7A5]" />
                  </div>
                </div>
                <div className="p-4 flex flex-col gap-1">
                  <span className="text-xs font-bold uppercase text-[var(--accent)]">VIDEO • {v.duration}</span>
                  {v.isDemo && <DemoLabel />}
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">{v.title}</h3>
                  <p className="text-xs text-[var(--text-muted)]">{v.shortSubtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <Modal open={Boolean(selectedVideo)} onClose={() => setSelectedVideo(null)} eyebrow={`VIDEO • ${selectedVideo?.duration}`} title={selectedVideo?.title}>
        {selectedVideo && (
          <div className="flex flex-col gap-4">
            {selectedVideo.videoUrl ? (
              <video controls className="w-full rounded-lg border border-[var(--border-subtle)]" poster={selectedVideo.thumbnail}>
                <source src={safeUrl(selectedVideo.videoUrl) || undefined} />
                Your browser does not support video playback.
              </video>
            ) : (
              <div className="relative rounded-lg overflow-hidden border border-[var(--border-subtle)]">
                <img
                  loading="eager"
                  width={1280}
                  height={720}
                  src={safeUrl(selectedVideo.thumbnail) || '/images/photos/manilajf9831-08.jpg'}
                  alt={selectedVideo.title}
                  className="w-full aspect-video object-contain bg-[var(--bg-band)]"
                />
                <div className="p-3 bg-[var(--bg-band)] text-xs text-[var(--text-muted)]">Video preview placeholder.</div>
              </div>
            )}
            <p className="text-sm text-[var(--text-muted)]">{selectedVideo.description}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
