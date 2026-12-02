import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StructuredData } from './StructuredData';
import { BASE_URL } from '../data/business';
import { studioVideos, type VideoId } from '../data/videos';
import { isPrerender } from '../utils/prerender';
import '../styles/StudioVideo.css';

type StudioVideoProps = {
  id: VideoId;
  className?: string;
};

/**
 * A short, silent studio clip beside a heading and a line of copy, with VideoObject schema.
 * Nothing downloads until the clip scrolls into view (preload="none", no autoplay attribute);
 * then it plays muted and loops, and pauses again off screen. With reduced motion it waits for the button.
 */
export const StudioVideo = ({ id, className = '' }: StudioVideoProps) => {
  const { t } = useTranslation('common');
  const video = studioVideos[id];
  const ref = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  useEffect(() => {
    if (isPrerender()) return;
    const el = ref.current;
    if (!el) return;
    // React sets `muted` as a property only; browsers allow autoplay only for muted video, so make sure.
    el.muted = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (userPaused) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.play().catch(() => setPlaying(false));
        } else {
          el.pause();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [userPaused]);

  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    if (el.paused) {
      el.muted = true;
      setUserPaused(false);
      el.play().catch(() => setPlaying(false));
    } else {
      setUserPaused(true);
      el.pause();
    }
  };

  const title = t(`videos.${id}.title`);
  const name = t(`videos.${id}.name`);

  return (
    <section className={`studio-video ${className}`.trim()}>
      <StructuredData
        type="VideoObject"
        data={{
          video: {
            name,
            description: t(`videos.${id}.description`),
            thumbnailUrl: `${BASE_URL}${video.poster}`,
            contentUrl: `${BASE_URL}${video.file}`,
            uploadDate: video.uploadDate,
            duration: video.duration,
          },
        }}
      />
      <div className="studio-video-inner">
        <figure className="studio-video-frame">
          <video
            ref={ref}
            muted
            loop
            playsInline
            preload="none"
            poster={video.poster}
            width={video.width}
            height={video.height}
            aria-label={name}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          >
            <source src={video.file} type="video/mp4" />
          </video>
          <button
            type="button"
            className="studio-video-toggle"
            onClick={toggle}
            aria-label={playing ? t('videos.pause') : t('videos.play')}
          >
            <span aria-hidden="true">{playing ? '❚❚' : '►'}</span>
          </button>
        </figure>
        <div className="studio-video-copy">
          <p className="studio-video-kicker">{t('videos.kicker')}</p>
          <h2>{title}</h2>
          <p>{t(`videos.${id}.text`)}</p>
        </div>
      </div>
    </section>
  );
};
