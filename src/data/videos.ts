// Studio videos filmed at Van Baerlestraat (720×1280, no audio). Files live in public/videos/.
// Copy (title, text and the schema name/description) is in the common namespace under `videos.<id>`.

export type VideoId = 'homeHero' | 'reformerGroup' | 'privatePilates' | 'academy' | 'strength';

export interface StudioVideoFile {
  file: string;
  poster: string;
  /** ISO 8601 duration, for VideoObject. */
  duration: string;
  uploadDate: string;
  width: number;
  height: number;
}

const UPLOADED = '2026-12-02T00:00:00+01:00';

const video = (name: string, duration: string): StudioVideoFile => ({
  file: `/videos/${name}.mp4`,
  poster: `/videos/${name}-poster.webp`,
  duration,
  uploadDate: UPLOADED,
  width: 720,
  height: 1280,
});

export const studioVideos: Record<VideoId, StudioVideoFile> = {
  homeHero: video('pt7-home-hero', 'PT14S'),
  reformerGroup: video('pt7-reformer-group-class', 'PT18S'),
  privatePilates: video('pt7-private-pilates', 'PT14S'),
  academy: video('pt7-academy-teacher-training', 'PT15S'),
  strength: video('pt7-strength-training', 'PT14S'),
};
