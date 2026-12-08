// Dữ liệu case #JusticeForHimassTanVuu (slide 19). Đây là dữ liệu MÔ PHỎNG theo đề bài,
// không phải log anti-cheat thật. Giờ ghi theo UTC+7 (giờ thi đấu).

/** Mốc ban chính thức: mỗi người chơi một bản ghi, cùng ngày 23/09/2026. */
export const BAN_TIMELINE = [
  {
    player: 'Himass',
    bannedAt: '2026-09-23T21:42:10+07:00',
    source: 'Official anti-cheat log',
    reason: 'Abnormal vertical recoil pattern',
  },
  {
    player: 'TanVuu',
    bannedAt: '2026-09-23T21:58:37+07:00',
    source: 'Official anti-cheat log',
    reason: 'Abnormal vertical recoil pattern',
  },
];

/**
 * Clip handcam 60fps. fps trải đủ 3 mức badge của HUD:
 * NOMINAL >= 59.4, MARGINAL 55–59.4, DESYNC < 55.
 * videoUrl trỏ tới file tĩnh client/public/reels/clip-N.mp4.
 */
export const CASE_REELS = [
  {
    title: 'Himass handcam: M416 spray, Erangel',
    player: 'Himass', stage: 'Grand Final', videoUrl: '/reels/clip-1.mp4',
    recordedAt: '2026-09-23T21:41:58+07:00',
    telemetry: { fps: 60.0, verticalRecoilDeg: 14.2, syncOffsetMs: 0 },
  },
  {
    title: 'TanVuu handcam: Beryl full-auto, Miramar',
    player: 'TanVuu', stage: 'Grand Final', videoUrl: '/reels/clip-2.mp4',
    recordedAt: '2026-09-23T21:58:20+07:00',
    telemetry: { fps: 59.8, verticalRecoilDeg: 16.1, syncOffsetMs: 4 },
  },
  {
    title: 'Himass handcam: AKM tap fire, Taego',
    player: 'Himass', stage: 'Group Stage', videoUrl: '/reels/clip-3.mp4',
    recordedAt: '2026-09-21T19:12:05+07:00',
    telemetry: { fps: 58.2, verticalRecoilDeg: 12.7, syncOffsetMs: 18 },
  },
  {
    title: 'TanVuu handcam: ACE32 burst, Taego',
    player: 'TanVuu', stage: 'Group Stage', videoUrl: '/reels/clip-4.mp4',
    recordedAt: '2026-09-21T19:30:44+07:00',
    telemetry: { fps: 54.8, verticalRecoilDeg: 13.9, syncOffsetMs: 41 },
  },
  {
    title: 'Himass handcam: SLR single fire, Vikendi',
    player: 'Himass', stage: 'Qualifier', videoUrl: '/reels/clip-1.mp4',
    recordedAt: '2026-09-14T15:05:31+07:00',
    telemetry: { fps: 59.6, verticalRecoilDeg: 11.4, syncOffsetMs: 2 },
  },
  {
    title: 'TanVuu handcam: AUG spray, Erangel',
    player: 'TanVuu', stage: 'Qualifier', videoUrl: '/reels/clip-2.mp4',
    recordedAt: '2026-09-14T15:22:09+07:00',
    telemetry: { fps: 57.1, verticalRecoilDeg: 15.3, syncOffsetMs: 9 },
  },
];
