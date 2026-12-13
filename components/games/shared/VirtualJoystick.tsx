"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";

import type {
  AnalogInput,
} from "@/types/game-input";

interface VirtualJoystickProps {
  disabled?: boolean;

  size?: number;

  deadZone?: number;

  onChange: (input: AnalogInput) => void;

  className?: string;
}

export default function VirtualJoystick({
  disabled = false,
  size = 120,
  deadZone = 0.12,
  onChange,
  className = "",
}: VirtualJoystickProps) {
  const baseRef =
    useRef<HTMLDivElement>(null);

  const activePointer =
    useRef<number | null>(null);

  const [position, setPosition] = useState({
    x: 0,
    y: 0,
  });

  const [isActive, setIsActive] =
    useState(false);

  const resetJoystick = useCallback(() => {
    const pointerId = activePointer.current;

    activePointer.current = null;

    const base = baseRef.current;

    if (
      pointerId !== null &&
      base?.hasPointerCapture(pointerId)
    ) {
      base.releasePointerCapture(pointerId);
    }

    setPosition({
      x: 0,
      y: 0,
    });

    setIsActive(false);

    onChange({
      x: 0,
      y: 0,
    });
  }, [onChange]);

  const updateJoystick = (
    clientX: number,
    clientY: number
  ) => {
    const base = baseRef.current;

    if (!base || disabled) {
      return;
    }

    const rect =
      base.getBoundingClientRect();

    const centerX =
      rect.left + rect.width / 2;

    const centerY =
      rect.top + rect.height / 2;

    const deltaX =
      clientX - centerX;

    const deltaY =
      clientY - centerY;

    const distance = Math.hypot(
      deltaX,
      deltaY
    );

    const maxDistance =
      rect.width * 0.30;

    if (
      maxDistance <= 0 ||
      distance === 0
    ) {
      setPosition({
        x: 0,
        y: 0,
      });

      onChange({
        x: 0,
        y: 0,
      });

      return;
    }

    const directionX =
      deltaX / distance;

    const directionY =
      deltaY / distance;

    const limitedDistance = Math.min(
      distance,
      maxDistance
    );

    setPosition({
      x: directionX * limitedDistance,
      y: directionY * limitedDistance,
    });

    const normalizedDistance =
      limitedDistance / maxDistance;

    const safeDeadZone = Math.max(
      0,
      Math.min(deadZone, 0.95)
    );

    const strength =
      normalizedDistance <= safeDeadZone
        ? 0
        : (
            normalizedDistance -
            safeDeadZone
          ) /
          (1 - safeDeadZone);

    onChange({
      x: directionX * strength,
      y: directionY * strength,
    });
  };

  const handlePointerDown = (
    event: PointerEvent<HTMLDivElement>
  ) => {
    if (
      disabled ||
      activePointer.current !== null
    ) {
      return;
    }

    if (
      event.pointerType === "mouse" &&
      event.button !== 0
    ) {
      return;
    }

    event.preventDefault();

    event.stopPropagation();

    activePointer.current =
      event.pointerId;

    event.currentTarget.setPointerCapture(
      event.pointerId
    );

    setIsActive(true);

    updateJoystick(
      event.clientX,
      event.clientY
    );
  };

  const handlePointerMove = (
    event: PointerEvent<HTMLDivElement>
  ) => {
    if (
      activePointer.current !==
      event.pointerId
    ) {
      return;
    }

    event.preventDefault();

    event.stopPropagation();

    updateJoystick(
      event.clientX,
      event.clientY
    );
  };

  const handlePointerEnd = (
    event: PointerEvent<HTMLDivElement>
  ) => {
    if (
      activePointer.current !==
      event.pointerId
    ) {
      return;
    }

    resetJoystick();
  };

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        resetJoystick();
      }
    };

    window.addEventListener(
      "blur",
      resetJoystick
    );

    window.addEventListener(
      "resize",
      resetJoystick
    );

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      window.removeEventListener(
        "blur",
        resetJoystick
      );

      window.removeEventListener(
        "resize",
        resetJoystick
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );

      onChange({
        x: 0,
        y: 0,
      });
    };
  }, [resetJoystick, onChange]);

  useEffect(() => {
    if (!disabled) {
      return;
    }

    // Reset after the disabled state changes.
    const frame = requestAnimationFrame(
      resetJoystick
    );

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [disabled, resetJoystick]);

  return (
    <div
      ref={baseRef}
      role="group"
      aria-label="Movement joystick"
      aria-disabled={disabled}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onLostPointerCapture={handlePointerEnd}
      onContextMenu={(event) => {
        event.preventDefault();
      }}
      className={`
        relative
        shrink-0
        touch-none
        select-none
        rounded-full
        border-2
        border-white/25
        bg-slate-400/15
        backdrop-blur-sm
        ${
          disabled
            ? "pointer-events-none opacity-30"
            : "cursor-grab"
        }
        ${className}
      `}
      style={{
        width: size,
        height: size,
      }}
    >
      {/* Inner Circle */}

      <div
        className="
          pointer-events-none
          absolute
          inset-[16%]
          rounded-full
          border
          border-white/10
        "
      />

      {/* Direction Indicators */}

      <span
        className="
          pointer-events-none
          absolute left-1/2 top-1
          -translate-x-1/2
          text-xs text-white/40
        "
      >
        ▲
      </span>

      <span
        className="
          pointer-events-none
          absolute bottom-1 left-1/2
          -translate-x-1/2
          text-xs text-white/40
        "
      >
        ▼
      </span>

      <span
        className="
          pointer-events-none
          absolute left-1 top-1/2
          -translate-y-1/2
          text-xs text-white/40
        "
      >
        ◀
      </span>

      <span
        className="
          pointer-events-none
          absolute right-1 top-1/2
          -translate-y-1/2
          text-xs text-white/40
        "
      >
        ▶
      </span>

      {/* Movable Joystick Knob */}

      <div
        className={`
          pointer-events-none
          absolute
          left-1/2
          top-1/2
          rounded-full
          border-2
          border-white/40
          shadow-lg
          ${
            isActive
              ? "bg-violet-500/80"
              : "bg-slate-400/40"
          }
        `}
        style={{
          width: size * 0.4,

          height: size * 0.4,

          transform: `
            translate(-50%, -50%)
            translate(
              ${position.x}px,
              ${position.y}px
            )
          `,
        }}
      >
        <div
          className="
            absolute
            inset-[20%]
            rounded-full
            border
            border-white/20
          "
        />
      </div>
    </div>
  );
}