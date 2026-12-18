import { useLayoutEffect, useRef, useState } from 'react';
import { chamberEngine } from '../../features/audio/chamberEngine';
import { octave } from '../../features/audio/octave';
import { useBlogStore } from '../../features/progress/useBlogStore';
import { useMotion } from '../layout/motion';
import { paintHorizon, playLight } from './horizon';

export type FieldPointer = { x: number; y: number; active: boolean };

interface OvertureProps {
  paused: boolean;
  preview: number | null;
  onOpen: () => void;
  onPlay: () => void;
  onNote: (index: number) => void;
  sounding: number | null;
  playing: boolean;
}

export function Overture({ paused, preview, onOpen, onPlay, onNote, sounding, playing }: OvertureProps) {
  const sky = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const peaks = useRef<HTMLCanvasElement>(null);
  const mist = useRef<HTMLCanvasElement>(null);
  const hand = useRef<{
    id: number;
    x: number;
    y: number;
    start: number;
    last: number;
    gliding: boolean;
  } | null>(null);
  const suppressClick = useRef(false);
  const light = useRef<HTMLCanvasElement>(null);
  const paintedDay = useRef<boolean>(false);
  const scene = useRef<ReturnType<typeof paintHorizon>>(undefined);
  const [hover, setHover] = useState<number | null>(null);
  const day = useBlogStore((s) => s.theme === 'day');
  const [dim, setDim] = useState(chamberEngine.getState().fractalDim);
  const motion = useMotion();
  const hint = hover ?? preview;
  const note = octave[sounding ?? hint ?? -1];

  useLayoutEffect(() => chamberEngine.subscribe((s) => setDim(s.fractalDim)), []);

  useLayoutEffect(() => {
    const field = sky.current!;
    const flash = light.current!;
    let size = '';
    const draw = () => {
      const next = field.clientWidth + '/' + field.clientHeight;
      if (size === next || !field.clientWidth || !field.clientHeight) return;
      size = next;
      flash.getAnimations().forEach((a) => a.cancel());
      scene.current = paintHorizon(field, peaks.current!, front.current!, mist.current!, dim);
      paintedDay.current = document.documentElement.dataset.theme === 'day';
      scene.current.show(paintedDay.current);
    };
    draw();
    const resize = new ResizeObserver(draw);
    resize.observe(field);
    return () => resize.disconnect();
  }, [dim]);

  useLayoutEffect(() => {
    if (paintedDay.current !== day) scene.current?.show(day);
    paintedDay.current = day;
  }, [day]);

  useLayoutEffect(() => {
    const flash = light.current!;
    if (!motion || paused) return;
    let attack = chamberEngine.getState().attackId;
    const unsubscribe = chamberEngine.subscribe((state) => {
      if (attack === state.attackId) return;
      attack = state.attackId;
      const pitch = octave.find((key) => key.label === state.activeRatioLabel);
      if (!scene.current || !pitch || document.hidden || flash.getBoundingClientRect().bottom <= 0)
        return;
      playLight(flash, scene.current, pitch, day);
      flash.getAnimations().forEach((a) => a.cancel());
      flash.animate([{ opacity: 0.25 }, { opacity: 1, offset: 0.1 }, { opacity: 0 }], {
        duration: 1630,
        easing: 'ease-out',
      });
    });
    return () => {
      unsubscribe();
      flash.getAnimations().forEach((a) => a.cancel());
    };
  }, [day, motion, paused]);

  // A title and its note share an interval. Hovering never starts the audio graph.
  useLayoutEffect(() => {
    const flash = light.current!;
    if (hint === null || sounding !== null || !scene.current || !motion || paused || playing) return;
    if (flash.getBoundingClientRect().bottom <= 0) return;
    playLight(flash, scene.current, octave[hint], day);
    const pulse = flash.animate([{ opacity: 0 }, { opacity: 0.56, offset: 0.18 }, { opacity: 0 }], {
      duration: 1400,
    });
    return () => pulse.cancel();
  }, [hint, day, motion, paused, playing, sounding]);

  // Only move the distant sky. Wheel scrolling and touch gestures remain native.
  useLayoutEffect(() => {
    const field = sky.current!;
    if (paused || !motion) return;
    const scroll = () => {
      field.style.transform =
        'translate3d(0,' + Math.min(window.scrollY, field.clientHeight) * 0.095 + 'px,0)';
    };
    scroll();
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', scroll);
      field.style.transform = '';
    };
  }, [motion, paused]);

  return (
    <section data-still={paused} className="overture" aria-label="雪山与纯律">
      <canvas ref={sky} className="firmament" aria-hidden="true" />
      <canvas ref={peaks} className="peaks" aria-hidden="true" />
      <canvas ref={mist} className="valley-mist" aria-hidden="true" />
      <canvas ref={front} className="peaks" aria-hidden="true" />
      <canvas ref={light} className="ridge-light" aria-hidden="true" />
      <div
        className="pitch-field"
        role="group"
        aria-label="轻触或横划山景试奏，从左到右音高渐升"
        onPointerMove={(event) => {
          const touch = hand.current;
          if (!touch || touch.id !== event.pointerId) return;
          const dx = event.clientX - touch.x;
          const dy = event.clientY - touch.y;
          if (!touch.gliding) {
            if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
              hand.current = null;
              suppressClick.current = true;
              return;
            }
            if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
            touch.gliding = true;
            suppressClick.current = true;
            onNote(touch.start);
          }
          const rect = event.currentTarget.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width;
          const next = octave.reduce((a, b) => (Math.abs(x - a.pitch) <= Math.abs(x - b.pitch) ? a : b));
          if (touch.last !== next.index) {
            touch.last = next.index;
            onNote(next.index);
          }
        }}
        onPointerCancel={() => {
          hand.current = null;
          suppressClick.current = true;
        }}
        onPointerUp={() => {
          hand.current = null;
        }}
      >
        {octave.map(({ index, name, label, pitch }) => {
          const left = index ? (octave[index - 1].pitch + pitch) * 50 : 0;
          const right = index === octave.length - 1 ? 100 : (octave[index + 1].pitch + pitch) * 50;
          return (
            <button
              key={label}
              type="button"
              aria-label={name + ' ' + label}
              style={{ left: left + '%', width: right - left + '%' }}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setHover(index);
              }}
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0) return;
                suppressClick.current = false;
                event.currentTarget.setPointerCapture(event.pointerId);
                hand.current = {
                  id: event.pointerId,
                  x: event.clientX,
                  y: event.clientY,
                  start: index,
                  last: index,
                  gliding: false,
                };
              }}
              onPointerLeave={() => setHover(null)}
              onFocus={(e) => {
                if (e.target.matches(':focus-visible')) setHover(index);
              }}
              onBlur={() => setHover(null)}
              onClick={(event) => {
                if (!event.detail || !suppressClick.current) onNote(index);
              }}
            />
          );
        })}
      </div>
      <div className="overture-actions app-container">
        <button type="button" onClick={onPlay} aria-pressed={playing}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path fill="currentColor" d={playing ? 'M3 3h10v10H3z' : 'M4 2v12l10-6z'} />
          </svg>
          {playing ? '停止演奏' : '演奏近作'}
        </button>
        <span className="pitch-readout">
          {note ? (
            <>
              {note.name} <i>{note.label}</i>
            </>
          ) : (
            '轻触或横划试奏'
          )}
        </span>
        <button type="button" onClick={onOpen} aria-haspopup="dialog">
          分形画室
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path stroke="currentColor" fill="none" d="M3 13 13 3M4 3h9v9" />
          </svg>
        </button>
      </div>
    </section>
  );
}
