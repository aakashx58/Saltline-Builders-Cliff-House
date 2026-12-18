'use client';

import {useEffect, useRef} from 'react';

const CDN =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';
const H = (u: string, w: number) =>
  'https://images.higgs.ai/?default=1&output=webp&url=' +
  encodeURIComponent(u) +
  '&w=' +
  w +
  '&q=85';

const ASSETS = {
  plate: H(
    CDN + 'hf_20261211_091429_cd32b187-b886-487e-a3bd-445c4f4c09cf.png',
    2560
  ),
  gallery: H(
    CDN + 'hf_20261211_091400_d96c2f2d-88e6-4e09-8dca-34af356060e3.png',
    1600
  ),
  process: H(
    CDN + 'hf_20261211_091403_907c1310-d2e2-4d83-9f67-623cd096170e.png',
    1600
  ),
  band: H(
    CDN + 'hf_20261211_091407_3a5e19ff-1859-45a5-9215-a92b39bdf22b.png',
    2560
  ),
  build: CDN + 'hf_20261211_103652_486a9bb0-be56-46eb-802b-06dc5a156977.mp4',
};

const CELL = 0.494;
const PITCH = 0.506;
const TOTAL_FRAMES = 250;
const GLYPHS = '!<>-_\\/[]{}=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ';

interface ProjectItem {
  title: [string, string];
  value: number;
  text: string;
  cell: [number, number];
}

const PROJECTS: ProjectItem[] = [
  {
    title: ['Cliff', 'House'],
    value: 2140000,
    text: 'A modern coastal villa with panoramic sea views, natural textures and seamless indoor-outdoor living on a dramatic clifftop site.',
    cell: [0, 0],
  },
  {
    title: ['Sun', 'Terrace'],
    value: 3480000,
    text: 'A low limestone house stepping down the headland, built around an infinity pool that faces the evening sun.',
    cell: [1, 0],
  },
  {
    title: ['Olive', 'Steps'],
    value: 1760000,
    text: 'Two stacked whitewashed floors with deep shaded balconies, set among old olive trees and dry-stone terraces.',
    cell: [0, 1],
  },
  {
    title: ['Cypress', 'Court'],
    value: 1290000,
    text: 'A quiet courtyard villa with blue-grey shutters and hand-laid stone walls, restored and extended for a family.',
    cell: [1, 1],
  },
];

interface StageItem {
  badge: string;
  label: string;
  heading: [string, string];
  text: string;
  items: [string, string, string];
  cell: [number, number];
  cap: string;
}

const STAGES: StageItem[] = [
  {
    badge: '01',
    label: 'Stage / Design',
    heading: ['It starts on paper,', 'not on the cliff.'],
    text: 'Surveys, structure and permits come first. We draw the house around the rock, the wind and the view before a single stake goes in.',
    items: ['Site survey', 'Design & permits', 'Fixed price'],
    cell: [0, 0],
    cap: 'Site survey 2022',
  },
  {
    badge: '02',
    label: 'Stage / Structure',
    heading: ['We get the bones', 'right first.'],
    text: 'Foundations anchored into the limestone, a concrete frame poured in stages and inspected at every floor.',
    items: ['Foundations', 'Concrete frame', 'Roof & shell'],
    cell: [1, 0],
    cap: 'Shell complete 2023',
  },
  {
    badge: '03',
    label: 'Stage / Build',
    heading: ['From foundation', 'to final detail.'],
    text: 'We manage every stage with precision and care — from site preparation and structural work to finishes that bring your home to life.',
    items: ['Structure & shell', 'Interiors & finishes', 'Final handover'],
    cell: [0, 1],
    cap: 'Completed 2024',
  },
  {
    badge: '04',
    label: 'Stage / Handover',
    heading: ['Done means', 'signed off.'],
    text: 'Snagging closed, certificates filed, keys handed over — and a ten-year structural warranty that starts the day you move in.',
    items: ['Snagging & sign-off', 'Certificates & docs', 'Warranty & aftercare'],
    cell: [1, 1],
    cap: 'Handed over 2024',
  },
];

const STATS = [
  {val: '€24,000,000+', label: 'Value delivered'},
  {val: '140+', label: 'Homes completed'},
  {val: '22 yrs', label: 'On the coast'},
  {val: '98%', label: 'On-time handover'},
];

interface LenisInstance {
  raf: (time: number) => void;
  scrollTo: (
    target: number | string | HTMLElement,
    options?: {duration?: number}
  ) => void;
  destroy: () => void;
}

declare global {
  interface Window {
    Lenis?: new (options?: {
      lerp?: number;
      wheelMultiplier?: number;
    }) => LenisInstance;
  }
}

function clamp(v: number, min = 0, max = 1) {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(x: number) {
  return x * x * (3 - 2 * x);
}

function easeIO(x: number) {
  return 0.5 - 0.5 * Math.cos(Math.PI * clamp(x, 0, 1));
}

function isSmallScreen() {
  return (
    window.innerWidth <= 820 || window.innerHeight > window.innerWidth
  );
}

function sizeSheet(el: HTMLElement, col: number, row: number) {
  const w = el.clientWidth;
  const h = el.clientHeight;
  if (!w || !h) return;
  const S = Math.max(w, h) / CELL;
  const x = -(col * PITCH * S) - (S * CELL - w) / 2;
  const y = -(row * PITCH * S) - (S * CELL - h) / 2;
  el.style.backgroundRepeat = 'no-repeat';
  el.style.backgroundSize = `${S}px ${S}px`;
  el.style.backgroundPosition = `${x}px ${y}px`;
}

function splitChars(text: string) {
  return Array.from(text).map((ch, idx) => (
    <span key={idx} className="ch">
      {ch}
    </span>
  ));
}

function createWorkerSource() {
  return `
    self.onmessage = async (ev) => {
      const { url, w, h } = ev.data;
      if (typeof VideoDecoder === 'undefined') {
        self.postMessage({ err: true });
        return;
      }

      try {
        importScripts('https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js');
      } catch (e) {
        self.postMessage({ err: true });
        return;
      }

      const encSrc = \`
        const cv = new OffscreenCanvas(\${w}, \${h});
        const ctx = cv.getContext('2d');
        self.onmessage = async (e) => {
          const { idx, bmp } = e.data;
          try {
            ctx.drawImage(bmp, 0, 0, \${w}, \${h});
            bmp.close();
            const blob = await cv.convertToBlob({ type: 'image/jpeg', quality: 0.88 });
            self.postMessage({ idx, blob });
          } catch (err) {
            try { bmp.close(); } catch (_) {}
            self.postMessage({ idx, err: true });
          }
        };
      \`;

      let encoders = null;
      let encUrl = null;
      let localCv = null;
      let localCtx = null;

      if (typeof Worker !== 'undefined') {
        try {
          encUrl = URL.createObjectURL(new Blob([encSrc], { type: 'text/javascript' }));
          encoders = [
            new Worker(encUrl),
            new Worker(encUrl),
            new Worker(encUrl),
            new Worker(encUrl)
          ];
        } catch (e) {
          encoders = null;
        }
      }

      if (!encoders && typeof OffscreenCanvas !== 'undefined') {
        localCv = new OffscreenCanvas(w, h);
        localCtx = localCv.getContext('2d');
      }

      const mp4 = MP4Box.createFile();
      const queue = [];
      let qHead = 0;
      let decoder = null;
      let trackId = null;
      let outIdx = 0;
      let outstanding = 0;
      let fetchDone = false;
      let flushing = false;
      let flushed = false;
      let aborted = false;

      function checkDone() {
        if (flushed && outstanding === 0 && !aborted) {
          aborted = true;
          if (encoders) {
            for (const enc of encoders) enc.terminate();
            if (encUrl) URL.revokeObjectURL(encUrl);
          }
          self.postMessage({ done: true });
        }
      }

      function checkFlush() {
        if (fetchDone && qHead >= queue.length && decoder && !flushing && !aborted) {
          flushing = true;
          decoder.flush()
            .then(() => {
              flushed = true;
              checkDone();
            })
            .catch(() => {
              aborted = true;
              self.postMessage({ err: true });
            });
        }
      }

      function pump() {
        if (aborted || !decoder || decoder.state !== 'configured') return;
        while (
          qHead < queue.length &&
          outstanding <= 16 &&
          decoder.decodeQueueSize <= 6
        ) {
          const s = queue[qHead++];
          try {
            decoder.decode(new EncodedVideoChunk({
              type: s.is_sync ? 'key' : 'delta',
              timestamp: Math.round((s.cts * 1e6) / s.timescale),
              duration: Math.round((s.duration * 1e6) / s.timescale),
              data: s.data
            }));
          } catch (e) {
            aborted = true;
            self.postMessage({ err: true });
            return;
          }
        }
        checkFlush();
      }

      if (encoders) {
        for (const enc of encoders) {
          enc.onmessage = (e) => {
            outstanding--;
            if (e.data && e.data.blob) {
              self.postMessage({ idx: e.data.idx, blob: e.data.blob });
            }
            pump();
            checkDone();
          };
        }
      }

      mp4.onError = () => {
        if (!aborted) {
          aborted = true;
          self.postMessage({ err: true });
        }
      };

      mp4.onReady = (info) => {
        const track = info.videoTracks && info.videoTracks[0];
        if (!track) {
          aborted = true;
          self.postMessage({ err: true });
          return;
        }
        trackId = track.id;
        const trak = mp4.getTrackById(track.id);
        let description;
        if (trak && trak.mdia && trak.mdia.minf && trak.mdia.minf.stbl && trak.mdia.minf.stbl.stsd) {
          for (const entry of trak.mdia.minf.stbl.stsd.entries) {
            const box = entry.avcC || entry.hvcC || entry.vpcC || entry.av1C;
            if (box) {
              const DS = typeof DataStream !== 'undefined' ? DataStream : MP4Box.DataStream;
              const stream = new DS(undefined, 0, DS.BIG_ENDIAN);
              box.write(stream);
              description = new Uint8Array(stream.buffer, 8);
              break;
            }
          }
        }

        decoder = new VideoDecoder({
          output: (frame) => {
            const idx = outIdx++;
            outstanding++;
            createImageBitmap(frame).then((bmp) => {
              frame.close();
              if (encoders) {
                encoders[idx % 4].postMessage({ idx, bmp }, [bmp]);
              } else if (localCtx && localCv) {
                localCtx.drawImage(bmp, 0, 0, w, h);
                bmp.close();
                localCv.convertToBlob({ type: 'image/jpeg', quality: 0.88 }).then((blob) => {
                  outstanding--;
                  self.postMessage({ idx, blob });
                  pump();
                  checkDone();
                });
              } else {
                bmp.close();
                outstanding--;
                pump();
                checkDone();
              }
              pump();
            }).catch(() => {
              try { frame.close(); } catch (_) {}
              outstanding--;
              pump();
              checkDone();
            });
          },
          error: () => {
            if (!aborted) {
              aborted = true;
              self.postMessage({ err: true });
            }
          }
        });

        try {
          const cfg = {
            codec: track.codec,
            codedWidth: track.video.width,
            codedHeight: track.video.height
          };
          if (description) cfg.description = description;
          decoder.configure(cfg);
        } catch (e) {
          aborted = true;
          self.postMessage({ err: true });
          return;
        }

        mp4.setExtractionOptions(track.id, null, { nbSamples: 60 });
        mp4.start();
      };

      mp4.onSamples = (_id, _user, samples) => {
        for (let i = 0; i < samples.length; i++) {
          queue.push(samples[i]);
        }
        pump();
      };

      try {
        const res = await fetch(url, { mode: 'cors' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        if (res.body && res.body.getReader) {
          const reader = res.body.getReader();
          let offset = 0;
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const ab = value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength);
            ab.fileStart = offset;
            offset += ab.byteLength;
            mp4.appendBuffer(ab);
          }
        } else {
          const ab = await res.arrayBuffer();
          ab.fileStart = 0;
          mp4.appendBuffer(ab);
        }
        mp4.flush();
        fetchDone = true;
        pump();
        checkFlush();
      } catch (e) {
        if (!aborted) {
          aborted = true;
          self.postMessage({ err: true });
        }
      }
    };
  `;
}

export default function SaltlineLanding() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const onBeforeUnload = () => window.scrollTo(0, 0);
    window.addEventListener('beforeunload', onBeforeUnload);

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    // DOM lookups
    const heroEl = root.querySelector('#hero') as HTMLElement;
    const heroPlate = root.querySelector('#heroPlate') as HTMLImageElement;
    const heroCv = root.querySelector('#heroCv') as HTMLCanvasElement;
    const heroCtx = heroCv.getContext('2d');
    const scrimL = root.querySelector('#hero .scrimL') as HTMLElement;
    const cellsCv = root.querySelector('#cells') as HTMLCanvasElement;
    const cellsCtx = cellsCv.getContext('2d');
    const copyA = root.querySelector('.copyA') as HTMLElement;
    const copyB = root.querySelector('.copyB') as HTMLElement;

    const galleryEl = root.querySelector('#gallery') as HTMLElement;
    const slides = Array.from(
      root.querySelectorAll('#gallery .slide')
    ) as HTMLElement[];
    const cards = slides.map(
      (s) => s.querySelector('.card') as HTMLElement
    );
    const txts = slides.map((s) => s.querySelector('.txt') as HTMLElement);
    const slideTitles = slides.map(
      (s) => s.querySelector('h3') as HTMLElement
    );
    const slideVals = slides.map(
      (s) => s.querySelector('.val') as HTMLElement
    );
    const progBar = root.querySelector('#gallery .prog > i') as HTMLElement;

    const processEl = root.querySelector('#process') as HTMLElement;
    const stageEls = Array.from(
      root.querySelectorAll('#process .stage')
    ) as HTMLElement[];
    const pcardEl = root.querySelector('#process .pcard') as HTMLElement;
    const capEl = root.querySelector('#process .cap') as HTMLElement;

    const bandEl = root.querySelector('#band') as HTMLElement;
    const bandImg = root.querySelector('#band .img') as HTMLElement;
    const bandWash = root.querySelector('#band .wash') as HTMLElement;

    // Set background images on sheets & band
    cards.forEach((card, i) => {
      card.style.backgroundImage = `url("${ASSETS.gallery}")`;
      sizeSheet(card, PROJECTS[i].cell[0], PROJECTS[i].cell[1]);
    });

    const initLay = pcardEl.querySelector('.lay') as HTMLElement;
    if (initLay) {
      initLay.style.backgroundImage = `url("${ASSETS.process}")`;
      initLay.dataset.col = '0';
      initLay.dataset.row = '0';
      sizeSheet(initLay, 0, 0);
    }

    bandImg.style.backgroundImage = `url("${ASSETS.band}")`;

    const onResize = () => {
      cards.forEach((card, i) => {
        sizeSheet(card, PROJECTS[i].cell[0], PROJECTS[i].cell[1]);
      });
      const lays = Array.from(
        pcardEl.querySelectorAll('.lay')
      ) as HTMLElement[];
      lays.forEach((lay) => {
        const col = Number(lay.dataset.col ?? 0);
        const row = Number(lay.dataset.row ?? 0);
        sizeSheet(lay, col, row);
      });
    };
    window.addEventListener('resize', onResize);

    // Character blur-in helper
    const blockTimers = new WeakMap<HTMLElement, number[]>();
    const clearBlockTimers = (block: HTMLElement) => {
      const list = blockTimers.get(block);
      if (list) {
        list.forEach((id) => window.clearTimeout(id));
        blockTimers.set(block, []);
      }
    };

    const charsIn = (block: HTMLElement, on: boolean) => {
      clearBlockTimers(block);
      const lines = Array.from(
        block.querySelectorAll('.split > span')
      ) as HTMLElement[];
      const fades = Array.from(
        block.querySelectorAll('.fadeup')
      ) as HTMLElement[];

      if (!on) {
        lines.forEach((ln) => {
          ln.querySelectorAll('.ch').forEach((ch) => ch.classList.remove('in'));
        });
        fades.forEach((f) => f.classList.remove('in'));
        return;
      }

      if (reducedMotion) {
        lines.forEach((ln) => {
          ln.querySelectorAll('.ch').forEach((ch) => ch.classList.add('in'));
        });
        fades.forEach((f) => f.classList.add('in'));
        return;
      }

      const timers: number[] = [];
      lines.forEach((ln, li) => {
        const chs = Array.from(ln.querySelectorAll('.ch'));
        chs.forEach((ch, i) => {
          const id = window.setTimeout(() => {
            ch.classList.add('in');
          }, li * 30 + i * 8);
          timers.push(id);
        });
      });

      fades.forEach((f, k) => {
        const id = window.setTimeout(() => {
          f.classList.add('in');
        }, 120 + k * 120);
        timers.push(id);
      });

      blockTimers.set(block, timers);
    };

    // IntersectionObserver for Proof, Process, Band reveals
    const allFadeups = Array.from(
      root.querySelectorAll('#proof .fadeup, #process .fadeup, #band .fadeup')
    ) as HTMLElement[];
    allFadeups.forEach((el) => {
      if (el.classList.contains('stat')) {
        const siblings = Array.from(
          el.parentElement?.querySelectorAll('.stat') ?? []
        );
        const k = siblings.indexOf(el);
        el.style.transitionDelay = `${k * 0.08 + 0.15}s`;
      } else {
        el.style.transitionDelay = '0.1s';
      }
    });

    const revealTargets = Array.from(
      root.querySelectorAll(
        '#proof .rv, #proof .fadeup, #process .rv, #process .fadeup, #band .rv, #band .fadeup'
      )
    ) as HTMLElement[];

    let io: IntersectionObserver | null = null;
    if (reducedMotion) {
      revealTargets.forEach((el) => el.classList.add('in'));
    } else {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in');
              io?.unobserve(entry.target);
            }
          });
        },
        {threshold: 0.25}
      );
      revealTargets.forEach((el) => io?.observe(el));
    }

    // Load reveal: staggered vertical bars on #cells
    let introDone = false;
    const smallInit = isSmallScreen();
    const GC = smallInit ? 5 : 10;
    const BAR = 280;
    const STAG = smallInit ? 90 : 52;
    const DUR = (GC - 1) * STAG + BAR;

    const drawCells = (ms: number) => {
      if (!cellsCtx) return;
      const W = window.innerWidth;
      const Hh = window.innerHeight;
      if (cellsCv.width !== W || cellsCv.height !== Hh) {
        cellsCv.width = W;
        cellsCv.height = Hh;
      }
      cellsCtx.clearRect(0, 0, W, Hh);
      cellsCtx.fillStyle = '#F4EDE4';
      for (let c = 0; c < GC; c++) {
        const p = easeIO(clamp((ms - c * STAG) / BAR, 0, 1));
        if (p < 1) {
          const x0 = Math.round((c * W) / GC);
          const x1 = Math.round(((c + 1) * W) / GC);
          const y0 = Math.round(p * Hh);
          cellsCtx.fillRect(x0, y0, x1 - x0, Hh - y0);
        }
      }
    };

    const introTimers: number[] = [];
    let introStarted = false;
    let introRaf = 0;

    const startIntro = () => {
      if (introStarted) return;
      introStarted = true;
      if (reducedMotion) {
        cellsCv.style.display = 'none';
        introDone = true;
        charsIn(copyA, true);
        return;
      }

      introTimers.push(
        window.setTimeout(() => {
          const t0 = performance.now();
          const tick = (now: number) => {
            const ms = now - t0;
            drawCells(ms);
            if (ms < DUR) {
              introRaf = window.requestAnimationFrame(tick);
            }
          };
          introRaf = window.requestAnimationFrame(tick);
        }, 150)
      );

      introTimers.push(
        window.setTimeout(() => {
          introDone = true;
        }, 150 + DUR - 250)
      );

      introTimers.push(
        window.setTimeout(() => {
          cellsCv.style.display = 'none';
        }, 150 + DUR + 100)
      );
    };

    if (reducedMotion) {
      startIntro();
    } else {
      drawCells(0);
      if (heroPlate.complete && heroPlate.naturalWidth > 0) {
        startIntro();
      } else {
        heroPlate.addEventListener('load', startIntro, {once: true});
        heroPlate.addEventListener('error', startIntro, {once: true});
        introTimers.push(window.setTimeout(startIntro, 2500));
      }
    }

    // Build clip worker & ImageBitmap LRU cache
    const build = {
      slots: new Array<Blob | undefined>(TOTAL_FRAMES),
      avail: 0,
      ready: false,
      done: false,
      warmed60: false,
    };

    const cache = new Map<number, ImageBitmap>();
    const inFlight = new Set<number>();
    let onScreenA = -1;
    let onScreenB = -1;
    let currentShownFrame = 0;
    let currentTargetFrame = 0;

    const MAX_CACHE = smallInit ? 48 : 96;
    const MAX_INFLIGHT = 6;

    const evictIfNeeded = () => {
      while (cache.size > MAX_CACHE) {
        let evicted = false;
        for (const k of cache.keys()) {
          if (k !== onScreenA && k !== onScreenB) {
            const bmp = cache.get(k);
            cache.delete(k);
            bmp?.close();
            evicted = true;
            break;
          }
        }
        if (!evicted) break;
      }
    };

    const getWantList = () => {
      const small = isSmallScreen();
      const s = clamp(Math.floor(currentShownFrame), 0, TOTAL_FRAMES - 1);
      const t = clamp(Math.round(currentTargetFrame), 0, TOTAL_FRAMES - 1);
      const dir = t >= s ? 1 : -1;
      const ahead = small ? 16 : 30;
      const seen = new Set<number>();
      const list: number[] = [];

      const push = (idx: number) => {
        if (idx >= 0 && idx < TOTAL_FRAMES && !seen.has(idx)) {
          seen.add(idx);
          list.push(idx);
        }
      };

      push(s);
      push(s + 1);
      for (let i = s; dir > 0 ? i <= t : i >= t; i += dir) {
        push(i);
      }
      for (let k = 1; k <= ahead; k++) {
        push(t + k * dir);
      }
      for (let b = 1; b <= 3; b++) {
        push(s - b);
      }
      if (build.warmed60) {
        for (let w = 0; w < 60; w++) {
          push(w);
        }
      }
      return list;
    };

    let alive = true;
    const pumpBitmaps = () => {
      if (!alive) return;
      if (inFlight.size >= MAX_INFLIGHT) return;
      const want = getWantList();
      for (const idx of want) {
        if (inFlight.size >= MAX_INFLIGHT) break;
        const blob = build.slots[idx];
        if (!blob || cache.has(idx) || inFlight.has(idx)) continue;
        inFlight.add(idx);
        createImageBitmap(blob)
          .then((bmp) => {
            inFlight.delete(idx);
            if (!alive) {
              bmp.close();
              return;
            }
            cache.delete(idx);
            cache.set(idx, bmp);
            evictIfNeeded();
            pumpBitmaps();
          })
          .catch(() => {
            inFlight.delete(idx);
            if (alive) pumpBitmaps();
          });
      }
    };

    const workerUrl = URL.createObjectURL(
      new Blob([createWorkerSource()], {type: 'text/javascript'})
    );
    const worker = new Worker(workerUrl);
    worker.onmessage = (e: MessageEvent) => {
      const data = e.data;
      if (!data) return;
      if (data.done || data.err) {
        build.done = true;
        return;
      }
      const {idx, blob} = data as {idx: number; blob: Blob};
      if (idx >= 0 && idx < TOTAL_FRAMES && blob) {
        build.slots[idx] = blob;
        while (build.avail < TOTAL_FRAMES && build.slots[build.avail]) {
          build.avail++;
        }
        build.ready = build.avail > 4;
        if (!build.warmed60 && build.avail >= 60) {
          build.warmed60 = true;
        }
        pumpBitmaps();
      }
    };
    worker.postMessage({
      url: ASSETS.build,
      w: smallInit ? 1280 : 1600,
      h: smallInit ? 720 : 900,
    });

    // Hero scrub state
    let lastNow = performance.now();
    let tShow = 0;
    let copyAState = false;
    let copyBState = false;
    let lastDrawKey = '';
    let hasDrawnCanvas = false;

    const heroFrame = (now: number) => {
      const dt = clamp((now - lastNow) / 1000, 0, 0.05);
      lastNow = now;

      const rect = heroEl.getBoundingClientRect();
      const maxScroll = heroEl.offsetHeight - window.innerHeight;
      const raw = maxScroll > 0 ? clamp(-rect.top / maxScroll, 0, 1) : 0;
      const heroP = clamp(raw / 0.82, 0, 1);

      const tTarget =
        heroP < 0.42
          ? (6.0 * heroP) / 0.42
          : 6.0 + (2.6 * (heroP - 0.42)) / 0.58;

      const tAvail = build.done ? 99 : Math.max(0, (build.avail - 2) / 25);
      const tGoal = Math.min(tTarget, tAvail);
      const diff = tGoal - tShow;

      if (Math.abs(diff) <= 0.002) {
        tShow = tGoal;
      } else {
        const step = diff * (1 - Math.exp(-9 * dt));
        tShow += clamp(step, -4 * dt, 4 * dt);
      }

      currentShownFrame = tShow * 25;
      currentTargetFrame = tTarget * 25;
      pumpBitmaps();

      const small = isSmallScreen();
      const travel = smoothstep(
        clamp((tShow - 6.0) / (8.6 - 6.0 - 0.6), 0, 1)
      );
      const ax = small ? 0.76 - 0.5 * travel : 0.72;

      // Draw frame onto heroCv
      if (heroCtx && build.ready) {
        const cw = window.innerWidth;
        const ch = window.innerHeight;
        if (heroCv.width !== cw || heroCv.height !== ch) {
          heroCv.width = cw;
          heroCv.height = ch;
          lastDrawKey = '';
        }

        const f = clamp(tShow * 25, 0, TOTAL_FRAMES - 1);
        const f0 = Math.floor(f);
        const f1 = Math.min(TOTAL_FRAMES - 1, f0 + 1);
        const mix = f - f0;

        const bmp0 = cache.get(f0);
        const bmp1 = cache.get(f1);

        if (bmp0) {
          cache.delete(f0);
          cache.set(f0, bmp0);
          if (bmp1) {
            cache.delete(f1);
            cache.set(f1, bmp1);
          }

          onScreenA = f0;
          onScreenB = bmp1 ? f1 : -1;

          const mixBucket = Math.round(mix * 100);
          const axBucket = Math.round(ax * 1000);
          const drawKey = `${cw}x${ch}:${f0}:${bmp1 ? f1 : -1}:${mixBucket}:${axBucket}`;

          if (drawKey !== lastDrawKey) {
            lastDrawKey = drawKey;
            const sw = bmp0.width || (small ? 1280 : 1600);
            const sh = bmp0.height || (small ? 720 : 900);
            const scale = Math.max(cw / sw, ch / sh);
            const dw = sw * scale;
            const dh = sh * scale;
            const dx = (cw - dw) * ax;
            const dy = (ch - dh) * 0.5;

            heroCtx.globalAlpha = 1;
            heroCtx.drawImage(bmp0, dx, dy, dw, dh);
            if (bmp1 && mix > 0.001) {
              heroCtx.globalAlpha = mix;
              heroCtx.drawImage(bmp1, dx, dy, dw, dh);
              heroCtx.globalAlpha = 1;
            }
            hasDrawnCanvas = true;
          }
        }
      }

      if (tShow > 0.02 && hasDrawnCanvas) {
        heroCv.style.opacity = '1';
        heroPlate.style.visibility = 'hidden';
      } else {
        heroCv.style.opacity = '0';
        heroPlate.style.visibility = 'visible';
      }

      // Scrim fade
      const scrimOp = 1 - clamp((tShow - 1.2) / 2, 0, 1);
      scrimL.style.opacity = String(scrimOp);
      scrimL.style.visibility = scrimOp <= 0.001 ? 'hidden' : 'visible';

      // Copy A fade & blur + character reveal
      const aOp = 1 - clamp((heroP - 0.47) / 0.09, 0, 1);
      copyA.style.opacity = String(aOp);
      copyA.style.filter =
        aOp < 1 ? `blur(${((1 - aOp) * 6).toFixed(2)}px)` : '';
      copyA.style.pointerEvents = aOp > 0.05 ? 'auto' : 'none';

      if (introDone && heroP < 0.44 && !copyAState) {
        copyAState = true;
        charsIn(copyA, true);
      } else if (heroP > 0.56 && copyAState) {
        copyAState = false;
        charsIn(copyA, false);
      }

      // Copy B reveal
      if (heroP > 0.58 && !copyBState) {
        copyBState = true;
        copyB.classList.add('on');
        charsIn(copyB, true);
      } else if (heroP <= 0.58 && copyBState) {
        copyBState = false;
        copyB.classList.remove('on');
        charsIn(copyB, false);
      }
    };

    // Gallery glitch scramble & value count
    let activeSlide = -1;
    const titleAnimRafs = new Array<number>(PROJECTS.length).fill(0);
    const valAnimRafs = new Array<number>(PROJECTS.length).fill(0);

    const scrambleTitle = (idx: number) => {
      const el = slideTitles[idx];
      if (!el) return;
      if (titleAnimRafs[idx]) window.cancelAnimationFrame(titleAnimRafs[idx]);

      const [line1, line2] = PROJECTS[idx].title;
      const full = `${line1}\n${line2}`;
      const chars = Array.from(full);
      const total = chars.length;

      if (reducedMotion) {
        el.innerHTML = `${line1}<br>${line2}`;
        return;
      }

      const t0 = performance.now();
      const dur = 340;

      const step = (now: number) => {
        const k = clamp((now - t0) / dur, 0, 1);
        let html = '';
        for (let n = 0; n < total; n++) {
          const c = chars[n];
          if (c === '\n') {
            html += '<br>';
            continue;
          }
          if (c === ' ') {
            html += ' ';
            continue;
          }
          if (n / total < k * 1.15 - 0.1 || k >= 1) {
            html += c;
          } else {
            const g = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            const shadow = ((1 - k) * 3).toFixed(2);
            html += `<span style="opacity:.55;text-shadow:${shadow}px 0 rgba(242,238,232,.35)">${g}</span>`;
          }
        }
        el.innerHTML = html;
        if (k < 1) {
          titleAnimRafs[idx] = window.requestAnimationFrame(step);
        } else {
          el.innerHTML = `${line1}<br>${line2}`;
          titleAnimRafs[idx] = 0;
        }
      };

      titleAnimRafs[idx] = window.requestAnimationFrame(step);
    };

    const countValue = (idx: number) => {
      const el = slideVals[idx];
      if (!el) return;
      if (valAnimRafs[idx]) window.cancelAnimationFrame(valAnimRafs[idx]);

      const targetStr = '€' + PROJECTS[idx].value.toLocaleString('en-US');
      if (reducedMotion) {
        el.textContent = targetStr;
        return;
      }

      const t0 = performance.now();
      const dur = 1000;

      const step = (now: number) => {
        const k = clamp((now - t0) / dur, 0, 1);
        let out = '';
        for (let i = 0; i < targetStr.length; i++) {
          const ch = targetStr[i];
          if (ch >= '0' && ch <= '9') {
            out +=
              i / 12 < k || k >= 1
                ? ch
                : String(Math.floor(Math.random() * 10));
          } else {
            out += ch;
          }
        }
        el.textContent = out;
        if (k < 1) {
          valAnimRafs[idx] = window.requestAnimationFrame(step);
        } else {
          el.textContent = targetStr;
          valAnimRafs[idx] = 0;
        }
      };

      valAnimRafs[idx] = window.requestAnimationFrame(step);
    };

    const galleryFrame = () => {
      const small = isSmallScreen();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const pitch = small ? vw : vw * 0.8;
      const travel = pitch * 3;
      const targetHeight = Math.round(
        small ? (vh + travel) * 1.1 : vh + travel
      );
      if (galleryEl.offsetHeight !== targetHeight) {
        galleryEl.style.height = `${targetHeight}px`;
      }

      const rect = galleryEl.getBoundingClientRect();
      if (rect.bottom < -vh * 0.5 || rect.top > vh * 1.5) return;

      const maxTravel = Math.max(1, targetHeight - vh);
      const p = clamp(-rect.top / maxTravel, 0, 1);
      const x = -p * travel;
      const rest = small ? vw / 2 : vw * 0.63;

      slides.forEach((slide, i) => {
        const sx = i * pitch + x;
        slide.style.transform = `translate3d(${sx}px, 0, 0)`;

        const cl = sx + (small ? vw * 0.5 : vw * 0.63);
        const d = (cl - rest) / vw;
        const rot = clamp(d < 0 ? d * 120 : d * 70, -62, 32);
        const card = cards[i];
        card.style.transformOrigin = d < 0 ? '100% 50%' : '0% 50%';
        card.style.transform = `perspective(${vw * 0.9}px) rotateY(${rot}deg)`;

        txts[i].style.opacity = String(
          clamp(1 - Math.abs(sx / pitch) * 1.1, 0.12, 1)
        );
      });

      progBar.style.width = `${(p * 100).toFixed(3)}%`;

      if (rect.top < vh * 0.5 && rect.bottom > vh * 0.5) {
        const nextActive = Math.round(p * 3);
        if (nextActive !== activeSlide) {
          activeSlide = nextActive;
          scrambleTitle(activeSlide);
          countValue(activeSlide);
        }
      }
    };

    // Process stage wipe
    let activeStage = -1;
    let wipeCleanupTimer = 0;

    const triggerStageWipe = (idx: number) => {
      const stage = STAGES[idx];
      if (!stage) return;

      capEl.innerHTML = `Cliff House<br>${stage.cap}`;

      const lay = document.createElement('div');
      lay.className = 'lay wipe';
      lay.style.backgroundImage = `url("${ASSETS.process}")`;
      lay.dataset.col = String(stage.cell[0]);
      lay.dataset.row = String(stage.cell[1]);
      pcardEl.insertBefore(lay, capEl);
      sizeSheet(lay, stage.cell[0], stage.cell[1]);

      if (reducedMotion) {
        lay.style.clipPath = 'inset(0 0 0 0)';
        const olds = Array.from(pcardEl.querySelectorAll('.lay'));
        olds.forEach((el) => {
          if (el !== lay) el.remove();
        });
        return;
      }

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          lay.classList.add('go');
        });
      });

      if (wipeCleanupTimer) window.clearTimeout(wipeCleanupTimer);
      wipeCleanupTimer = window.setTimeout(() => {
        const all = Array.from(pcardEl.querySelectorAll('.lay'));
        const newest = all[all.length - 1];
        all.forEach((el) => {
          if (el !== newest) el.remove();
        });
      }, 420);
    };

    const processFrame = () => {
      const rect = processEl.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom < 0 || rect.top > vh) return;

      const small = isSmallScreen();
      const mid = vh * 0.5;
      let bestIdx = 0;
      let bestDist = Infinity;

      stageEls.forEach((st, i) => {
        const r = st.getBoundingClientRect();
        const pt = small ? r.top + 0.7 * vh : r.top + r.height / 2;
        const d = Math.abs(pt - mid);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      });

      if (bestIdx !== activeStage) {
        const prev = activeStage;
        activeStage = bestIdx;
        // Skip wipe on very first activation only if it matches starting card (stage 0 -> wait: card starts with Completed 2024 & (0,0), so stage 0 wipes to Site survey 2022!)
        if (prev !== -1 || bestIdx !== 0 || capEl.textContent?.includes('Completed 2024')) {
          triggerStageWipe(bestIdx);
        }
      }
    };

    // Band parallax & wash
    const bandFrame = () => {
      const rect = bandEl.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom < 0 || rect.top > vh) return;

      bandImg.style.transform = `translate3d(0, ${rect.top * 0.05}px, 0)`;
      const washOp = 0.55 * (1 - clamp((vh - rect.top) / (vh * 0.75), 0, 1));
      bandWash.style.opacity = String(washOp);
    };

    // Lenis setup
    let lenis: LenisInstance | null = null;
    let lenisScript: HTMLScriptElement | null = null;

    const initLenis = () => {
      if (reducedMotion || !window.Lenis || lenis) return;
      lenis = new window.Lenis({lerp: 0.09, wheelMultiplier: 1});
    };

    if (!reducedMotion) {
      if (window.Lenis) {
        initLenis();
      } else {
        lenisScript = document.createElement('script');
        lenisScript.src =
          'https://unpkg.com/lenis@1.1.13/dist/lenis.min.js';
        lenisScript.async = true;
        lenisScript.onload = initLenis;
        document.head.appendChild(lenisScript);
      }
    }

    // Smooth anchor navigation & gallery arrow navigation
    const scrollToPos = (y: number, duration = 1.1) => {
      if (lenis) {
        lenis.scrollTo(y, {duration});
      } else {
        window.scrollTo({
          top: y,
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
      }
    };

    const onAnchorClick = (e: Event) => {
      const a = (e.currentTarget as HTMLAnchorElement).getAttribute('href');
      if (!a || !a.startsWith('#')) return;
      const target = root.querySelector(a) as HTMLElement | null;
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, {duration: 1.1});
      } else {
        target.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
      }
    };

    const anchors = Array.from(
      root.querySelectorAll('a[href^="#"]')
    ) as HTMLAnchorElement[];
    anchors.forEach((a) => a.addEventListener('click', onAnchorClick));

    const prevBtn = root.querySelector('.garr.prev') as HTMLButtonElement;
    const nextBtn = root.querySelector('.garr.next') as HTMLButtonElement;

    const stepGallery = (delta: number) => {
      const rect = galleryEl.getBoundingClientRect();
      const vh = window.innerHeight;
      const maxTravel = Math.max(1, galleryEl.offsetHeight - vh);
      const curP = clamp(-rect.top / maxTravel, 0, 1);
      const curIdx = Math.round(curP * 3);
      const targetIdx = clamp(curIdx + delta, 0, 3);
      const galleryTop = window.scrollY + rect.top;
      const y = galleryTop + (targetIdx / 3) * maxTravel;
      scrollToPos(y, 1.1);
    };

    const onPrev = () => stepGallery(-1);
    const onNext = () => stepGallery(1);
    prevBtn?.addEventListener('click', onPrev);
    nextBtn?.addEventListener('click', onNext);

    // Single main rAF loop
    let mainRaf = 0;
    const loop = (now: number) => {
      try {
        lenis?.raf(now);
      } catch {
        // isolate errors
      }
      try {
        heroFrame(now);
      } catch {
        // isolate errors
      }
      try {
        galleryFrame();
      } catch {
        // isolate errors
      }
      try {
        processFrame();
      } catch {
        // isolate errors
      }
      try {
        bandFrame();
      } catch {
        // isolate errors
      }
      if (alive) {
        mainRaf = window.requestAnimationFrame(loop);
      }
    };
    mainRaf = window.requestAnimationFrame(loop);

    return () => {
      alive = false;
      window.cancelAnimationFrame(mainRaf);
      window.cancelAnimationFrame(introRaf);
      introTimers.forEach((id) => window.clearTimeout(id));
      if (wipeCleanupTimer) window.clearTimeout(wipeCleanupTimer);
      titleAnimRafs.forEach((id) => id && window.cancelAnimationFrame(id));
      valAnimRafs.forEach((id) => id && window.cancelAnimationFrame(id));
      clearBlockTimers(copyA);
      clearBlockTimers(copyB);

      window.removeEventListener('beforeunload', onBeforeUnload);
      window.removeEventListener('resize', onResize);
      anchors.forEach((a) => a.removeEventListener('click', onAnchorClick));
      prevBtn?.removeEventListener('click', onPrev);
      nextBtn?.removeEventListener('click', onNext);
      io?.disconnect();

      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      cache.forEach((bmp) => bmp.close());
      cache.clear();
      lenis?.destroy();
    };
  }, []);

  return (
    <div ref={rootRef}>
      <nav className="site-nav" aria-label="Primary">
        <a href="#hero" className="mark" aria-label="Saltline Builders">
          <svg viewBox="0 0 26 14" width="26" height="14" fill="none">
            <path
              d="M1 9c3-5 5-5 8 0s5 5 8 0 5-5 8 0"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </a>
        <a href="#process" className="nav-link">
          Process
        </a>
        <a href="#proof" className="nav-link">
          Services
        </a>
        <a href="#gallery" className="nav-link">
          Projects
        </a>
        <a href="#band" className="nav-link">
          FAQ
        </a>
        <a href="#band" className="nav-pill">
          Get a quote
        </a>
      </nav>

      <section id="hero">
        <div className="stick">
          <div className="media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              id="heroPlate"
              src={ASSETS.plate}
              alt="Architectural sketch of a half-built concrete villa on a sea cliff"
              referrerPolicy="no-referrer"
            />
            <canvas id="heroCv" />
          </div>
          <div className="scrimL" />
          <div className="scrim" />
          <canvas className="cells" id="cells" />

          <div className="copy copyA">
            <p className="s fadeup">
              Custom homes, built for coastal living. Timeless design, natural
              materials, and a commitment to lasting quality.
            </p>
            <h1 className="split">
              <span className="l1">{splitChars('Walls of stone')}</span>
              <span className="l2">{splitChars('and open sea —')}</span>
            </h1>
          </div>

          <div className="copy copyB">
            <p className="s fadeup">
              From first survey to final handover, one team builds your home on
              the cliff edge and stands behind it for decades.
            </p>
            <h1 className="split">
              <span className="l1">{splitChars('— and a home')}</span>
              <span className="l2">{splitChars("that's built to stay.")}</span>
            </h1>
            <div className="cta fadeup">
              <a className="btn" href="#band">
                Request a quote
              </a>
              <a className="link" href="#gallery">
                See our work
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="proof">
        <div className="top">
          <h2 className="rv">
            <span className="ln">
              <span>Built, signed off,</span>
            </span>
            <span className="ln dim">
              <span>
                and standing <em>today.</em>
              </span>
            </span>
          </h2>
          <p className="fadeup">
            A cross-section of recent work on the coast — private villas,
            terraced retreats and restorations. Every project is real, every
            figure is the contract value as signed.
          </p>
        </div>
        <div className="stats">
          {STATS.map((st) => (
            <div className="stat fadeup" key={st.label}>
              <b>{st.val}</b>
              <span>{st.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="gallery">
        <div className="stick">
          <div className="track">
            {PROJECTS.map((proj, i) => (
              <div className="slide" key={proj.title.join('-')}>
                <div className="txt">
                  <div className="eyebrow">Project 0{i + 1} / 04</div>
                  <h3>
                    {proj.title[0]}
                    <br />
                    {proj.title[1]}
                  </h3>
                  <hr />
                  <div className="eyebrow">Project value</div>
                  <div className="val">
                    €{proj.value.toLocaleString('en-US')}
                  </div>
                  <p>{proj.text}</p>
                  <a className="more eyebrow" href="#process">
                    View project →
                  </a>
                </div>
                <div className="card" />
              </div>
            ))}
          </div>
          <button
            className="garr prev"
            type="button"
            aria-label="Previous project"
          >
            <svg viewBox="0 0 20 20" width="20" height="20" fill="none">
              <path
                d="M12.5 4 6.5 10l6 6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button className="garr next" type="button" aria-label="Next project">
            <svg viewBox="0 0 20 20" width="20" height="20" fill="none">
              <path
                d="M7.5 4l6 6-6 6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <div className="prog">
            <i />
          </div>
        </div>
      </section>

      <section id="process">
        <div className="intro">
          <h2 className="rv">
            <span className="ln">
              <span>A skeleton becomes a home,</span>
            </span>
            <span className="ln dim">
              <span>
                one careful <em>stage at a time.</em>
              </span>
            </span>
          </h2>
          <p className="fadeup">
            We plan, build and finish in-house, so every stage is handed to the
            next by the same people who will hand you the keys.
          </p>
        </div>

        <div className="proc">
          <div className="stages">
            {STAGES.map((st) => (
              <div className="stage" key={st.badge}>
                <div className="stHead fadeup">
                  <b>{st.badge}</b>
                  <span className="eyebrow">{st.label}</span>
                </div>
                <h3 className="rv">
                  <span className="ln">
                    <span>{st.heading[0]}</span>
                  </span>
                  <span className="ln">
                    <span>{st.heading[1]}</span>
                  </span>
                </h3>
                <p className="fadeup">{st.text}</p>
                <ul className="fadeup">
                  {st.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="pcol">
            <div className="pcard">
              <div className="lay" />
              <div className="cap">
                Cliff House
                <br />
                Completed 2024
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="strip" />

      <section id="band">
        <div className="img" />
        <div className="shade" />
        <div className="wash" />
        <h2 className="rv">
          <span className="ln">
            <span>Cliff House</span>
          </span>
          <span className="ln">
            <span>Built for a higher life</span>
          </span>
        </h2>
        <div className="st fadeup">
          <b>140+</b>
          <span>HOMES COMPLETED</span>
        </div>
      </section>
    </div>
  );
}
