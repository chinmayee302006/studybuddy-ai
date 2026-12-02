import React, { useRef, useEffect, useState } from 'react';
import { Volume2, VolumeX, Heart, Trophy } from 'lucide-react';
import {
  playJumpSound,
  playDamageSound,
  playVictorySound,
  playWoundedSound,
  isSoundEnabled,
  setSoundEnabled,
} from '../../utils/quizSounds';

/**
 * DinoRunTrack
 * Ultra-refined, classic Google Chrome T-Rex runner with butter-smooth 60FPS physics,
 * continuous parallax scrolling, authentic silhouette curves, and zero-glitch transitions.
 */
const DinoRunTrack = ({
  totalQuestions = 10,
  currentQuestionIndex = 0,
  actionState = 'idle', // 'idle' | 'running' | 'jumping' | 'crashing' | 'victory' | 'wounded'
  score = 0,
  questionResults = [],
  isDarkMode = true,
  onActionComplete,
}) => {
  const canvasRef = useRef(null);
  const [soundOn, setSoundOn] = useState(isSoundEnabled());

  const stateRef = useRef({
    actionState,
    currentQuestionIndex,
    questionResults,
    score,
    totalQuestions,
    isDarkMode,
  });

  useEffect(() => {
    stateRef.current = {
      actionState,
      currentQuestionIndex,
      questionResults,
      score,
      totalQuestions,
      isDarkMode,
    };
  }, [actionState, currentQuestionIndex, questionResults, score, totalQuestions, isDarkMode]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  };

  // Play audio on action state change
  useEffect(() => {
    if (actionState === 'jumping') {
      playJumpSound();
    } else if (actionState === 'crashing') {
      playDamageSound();
    } else if (actionState === 'victory') {
      playVictorySound();
    } else if (actionState === 'wounded') {
      playWoundedSound();
    }
  }, [actionState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let tick = 0;

    // Kinematic Simulation State
    let dinoWorldX = 0; // Current smooth horizontal position
    let targetWorldX = 0;
    let dinoWorldY = 0; // Vertical offset from ground (0 = on ground, >0 = airborne)
    let jumpProgress = 0; // 0 to 1 during jump
    let isJumping = false;
    let crashProgress = 0; // 0 to 1 during crash
    let isCrashing = false;
    let screenShake = 0;
    let hurtFlash = 0;
    let blinkTimer = 0;
    let eyeBlinking = false;

    // Parallax clouds
    const clouds = [
      { x: 40, y: 28, speed: 0.3, width: 54, height: 18 },
      { x: 260, y: 18, speed: 0.2, width: 68, height: 22 },
      { x: 500, y: 36, speed: 0.35, width: 48, height: 16 },
      { x: 760, y: 24, speed: 0.25, width: 62, height: 20 },
      { x: 1020, y: 32, speed: 0.3, width: 56, height: 18 },
    ];

    // Particle pool
    const particles = [];
    const spawnParticles = (x, y, count, type) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 3.2;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (type === 'dust' ? 0.8 : 2.2),
          life: 1.0,
          decay: 0.02 + Math.random() * 0.025,
          type,
          color:
            type === 'confetti'
              ? ['#FFD166', '#06D6A0', '#118AB2', '#EF476F', '#7F5AF0'][Math.floor(Math.random() * 5)]
              : type === 'damage'
              ? ['#EF4444', '#F87171', '#FCA5A5'][Math.floor(Math.random() * 3)]
              : type === 'jump'
              ? ['#10B981', '#34D399', '#6EE7B7'][Math.floor(Math.random() * 3)]
              : '#94A3B8',
          size: type === 'confetti' ? 4 + Math.random() * 4 : 2.5 + Math.random() * 2.5,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 0.2,
        });
      }
    };

    // Auto-resize
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Track layout metrics calculation
    const getTrackLayout = (width) => {
      const padLeft = 90;
      const padRight = 110;
      const usable = Math.max(200, width - padLeft - padRight);
      const totalQ = stateRef.current.totalQuestions;
      const step = totalQ > 1 ? usable / (totalQ - 1) : usable;
      return { padLeft, step, totalQ };
    };

    // =========================================================================
    // MAIN 60FPS GAME LOOP
    // =========================================================================
    const render = () => {
      tick++;
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      const groundY = height - 44;

      const {
        actionState: currentAction,
        currentQuestionIndex: qIdx,
        questionResults: qResults,
        score: currScore,
        totalQuestions: totalQ,
        isDarkMode: dark,
      } = stateRef.current;

      const { padLeft, step } = getTrackLayout(width);

      // Natural eye blinking every ~180 ticks
      blinkTimer++;
      if (blinkTimer > 180 && Math.random() < 0.08) {
        eyeBlinking = true;
        if (blinkTimer > 195) {
          eyeBlinking = false;
          blinkTimer = 0;
        }
      }

      // Calculate Target Position for Current Question
      // Cactus i is at: X_cactus = padLeft + i * step
      const currentCactusX = padLeft + qIdx * step;
      const finishX = padLeft + (totalQ - 1) * step + 50;

      // Handle transitions and target position
      if (currentAction === 'victory') {
        targetWorldX = finishX + 16;
      } else if (currentAction === 'jumping') {
        if (!isJumping) {
          isJumping = true;
          jumpProgress = 0;
          spawnParticles(dinoWorldX + 14, groundY, 8, 'jump');
        }
      } else if (currentAction === 'crashing') {
        if (!isCrashing) {
          isCrashing = true;
          crashProgress = 0;
          screenShake = 1.0;
          hurtFlash = 1.0;
          spawnParticles(currentCactusX, groundY - 24, 16, 'damage');
        }
      } else {
        // Idle / Running: Position Dino nicely in front of the active hurdle
        // If question already answered (e.g. jumped or crashed), Dino rests on the other side
        if (qResults[qIdx] !== null && qResults[qIdx] !== undefined) {
          targetWorldX = currentCactusX + 32;
        } else {
          targetWorldX = currentCactusX - 48;
        }
      }

      // Initialize Dino World X if at 0
      if (dinoWorldX === 0) {
        dinoWorldX = targetWorldX;
      }

      // Physics Interpolation:
      if (isJumping) {
        // Smooth Quadratic Jump Curve: reaches peak height right over the cactus!
        jumpProgress += 0.038; // ~26 frames for a buttery, responsive leap
        const t = Math.min(1.0, jumpProgress);

        // Horizontal trajectory: launches from cactus-45, peaks at cactus, lands at cactus+38
        const jumpStartX = currentCactusX - 45;
        const jumpEndX = currentCactusX + 38;
        dinoWorldX = jumpStartX + (jumpEndX - jumpStartX) * t;

        // Smooth parabolic elevation: Y = 4 * H * t * (1 - t)
        const maxJumpHeight = 64;
        dinoWorldY = maxJumpHeight * (4 * t * (1 - t));

        if (t >= 1.0) {
          isJumping = false;
          jumpProgress = 0;
          dinoWorldY = 0;
          dinoWorldX = jumpEndX;
          spawnParticles(dinoWorldX + 14, groundY, 10, 'dust');
          if (onActionComplete) onActionComplete();
        }
      } else if (isCrashing) {
        crashProgress += 0.045;
        const t = Math.min(1.0, crashProgress);

        // Crash trajectory: hits cactus-14, recoils with gentle bounce back to cactus-28
        const impactX = currentCactusX - 14;
        const recoilX = currentCactusX - 28;
        dinoWorldX = impactX - (impactX - recoilX) * Math.sin(t * Math.PI * 0.5);
        dinoWorldY = Math.max(0, 14 * Math.sin(t * Math.PI));

        if (t >= 1.0) {
          isCrashing = false;
          crashProgress = 0;
          dinoWorldY = 0;
          dinoWorldX = recoilX;
          if (onActionComplete) onActionComplete();
        }
      } else {
        // Smooth horizontal lerp with organic damping
        const dx = targetWorldX - dinoWorldX;
        dinoWorldX += dx * 0.12;
        dinoWorldY = 0;
      }

      ctx.save();

      // Screen Shake
      if (screenShake > 0) {
        const sx = (Math.random() - 0.5) * screenShake * 4;
        const sy = (Math.random() - 0.5) * screenShake * 4;
        ctx.translate(sx, sy);
        screenShake = Math.max(0, screenShake - 0.06);
      }

      // =======================================================================
      // BACKGROUND RENDERING (Classic Minimalist Atmosphere)
      // =======================================================================
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      if (dark) {
        skyGrad.addColorStop(0, '#090D16');
        skyGrad.addColorStop(0.65, '#131B2E');
        skyGrad.addColorStop(1, '#0B0F19');
      } else {
        skyGrad.addColorStop(0, '#F1F5F9');
        skyGrad.addColorStop(0.65, '#E2E8F0');
        skyGrad.addColorStop(1, '#CBD5E1');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Hurt Flash
      if (hurtFlash > 0) {
        ctx.fillStyle = `rgba(239, 68, 68, ${hurtFlash * 0.22})`;
        ctx.fillRect(0, 0, width, height);
        hurtFlash = Math.max(0, hurtFlash - 0.04);
      }

      // Celestial Sun / Moon
      if (dark) {
        // Soft glowing Crescent Moon
        ctx.save();
        ctx.fillStyle = '#FDE68A';
        ctx.shadowColor = 'rgba(253, 230, 138, 0.45)';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(width - 50, 36, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0F1626';
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(width - 55, 32, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Twinkling stars
        for (let s = 0; s < 14; s++) {
          const starX = (s * 67 + 29) % width;
          const starY = (s * 17 + 10) % (groundY - 55);
          const alpha = 0.25 + 0.45 * Math.sin(tick * 0.05 + s * 2.1);
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.1, alpha)})`;
          ctx.fillRect(starX, starY, 1.5, 1.5);
        }
      } else {
        // Warm classic Sun
        ctx.save();
        ctx.fillStyle = '#FBBF24';
        ctx.shadowColor = 'rgba(251, 191, 36, 0.4)';
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(width - 52, 38, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Parallax Clouds with rounded lobes
      ctx.fillStyle = dark ? 'rgba(51, 65, 85, 0.4)' : 'rgba(255, 255, 255, 0.85)';
      clouds.forEach((c) => {
        c.x -= c.speed;
        if (c.x + c.width < -20) c.x = width + 30;

        ctx.beginPath();
        ctx.roundRect(c.x, c.y, c.width, c.height, 9);
        ctx.roundRect(c.x + 10, c.y - 7, c.width * 0.55, c.height, 8);
        ctx.fill();
      });

      // Distant desert ridges with soft gradient
      ctx.fillStyle = dark ? 'rgba(30, 41, 59, 0.45)' : 'rgba(203, 213, 225, 0.5)';
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(60, groundY - 36);
      ctx.lineTo(160, groundY - 14);
      ctx.lineTo(290, groundY - 48);
      ctx.lineTo(420, groundY - 18);
      ctx.lineTo(580, groundY - 42);
      ctx.lineTo(740, groundY - 16);
      ctx.lineTo(890, groundY - 34);
      ctx.lineTo(width, groundY - 20);
      ctx.lineTo(width, groundY);
      ctx.closePath();
      ctx.fill();

      // =======================================================================
      // CLASSIC GROUND & RUNWAY
      // =======================================================================
      const groundGrad = ctx.createLinearGradient(0, groundY, 0, height);
      if (dark) {
        groundGrad.addColorStop(0, '#1E293B');
        groundGrad.addColorStop(1, '#0B0F19');
      } else {
        groundGrad.addColorStop(0, '#CBD5E1');
        groundGrad.addColorStop(1, '#94A3B8');
      }
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, groundY, width, height - groundY);

      // Crisp Ground Top Line
      ctx.strokeStyle = dark ? '#475569' : '#64748B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(width, groundY);
      ctx.stroke();

      // Dashed Ground Motion Sand Pattern (Smooth Continuous Scrolling)
      const scrollOffset = (tick * 3.5) % 24;
      ctx.fillStyle = dark ? 'rgba(100, 116, 139, 0.45)' : 'rgba(148, 163, 184, 0.65)';
      for (let gx = -scrollOffset; gx < width; gx += 24) {
        ctx.fillRect(gx, groundY + 5, 8, 2);
        ctx.fillRect(gx + 12, groundY + 12, 4, 1.5);
        ctx.fillRect(gx + 4, groundY + 20, 6, 1.5);
      }

      // =======================================================================
      // OBSTACLES: CLASSIC SAGUARO CACTI
      // =======================================================================
      for (let i = 0; i < totalQ; i++) {
        const cactusX = padLeft + i * step;
        const result = qResults[i];
        const isCurrent = i === qIdx;
        drawClassicCactus(ctx, cactusX, groundY, i + 1, result, isCurrent, dark, i % 2 === 0);
      }

      // Finish Line Banner
      drawClassicFinishLine(ctx, finishX, groundY, dark);

      // =======================================================================
      // DINO CHARACTER RENDERING (Iconic Silhouette, Smooth Anatomy)
      // =======================================================================
      drawRefinedDino(
        ctx,
        dinoWorldX,
        groundY - dinoWorldY,
        currentAction,
        tick,
        dark,
        isJumping,
        isCrashing,
        eyeBlinking,
        currScore
      );

      // Victory Confetti Rain
      if (currentAction === 'victory') {
        if (tick % 3 === 0) {
          spawnParticles(Math.random() * width, -10, 2, 'confetti');
        }
      }

      // Render Dynamic Particles
      for (let pIdx = particles.length - 1; pIdx >= 0; pIdx--) {
        const p = particles[pIdx];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12;
        p.life -= p.decay;
        p.rot += p.vrot;

        if (p.life <= 0 || p.y > groundY + 18) {
          particles.splice(pIdx, 1);
          continue;
        }

        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.life);
        if (p.type === 'confetti') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.55);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1.0;
      }

      // Floating Feedback Badges
      if (isJumping && dinoWorldY > 25) {
        ctx.save();
        ctx.fillStyle = '#10B981';
        ctx.font = '700 12px var(--font-sans, -apple-system, sans-serif)';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(16, 185, 129, 0.4)';
        ctx.shadowBlur = 8;
        ctx.fillText('+100 PTS! CLEAN JUMP ✦', dinoWorldX + 16, groundY - dinoWorldY - 26);
        ctx.restore();
      } else if (isCrashing && dinoWorldY > 4) {
        ctx.save();
        ctx.fillStyle = '#EF4444';
        ctx.font = '700 12px var(--font-sans, -apple-system, sans-serif)';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(239, 68, 68, 0.4)';
        ctx.shadowBlur = 8;
        ctx.fillText('OUCH! -1 DAMAGE 💥', dinoWorldX + 16, groundY - dinoWorldY - 26);
        ctx.restore();
      }

      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [totalQuestions, currentQuestionIndex, actionState, score, questionResults, isDarkMode, onActionComplete]);

  // ===========================================================================
  // REFINED CLASSIC DINO DRAWING ROUTINE (Smooth Anatomical Silhouette)
  // ===========================================================================
  const drawRefinedDino = (
    ctx,
    x,
    y,
    action,
    tick,
    dark,
    isAirborne,
    isStumbling,
    eyeBlinking,
    currScore
  ) => {
    ctx.save();
    ctx.translate(x, y - 48);

    const dinoColor = dark ? '#F8FAFC' : '#1E293B';
    ctx.fillStyle = dinoColor;

    // =========================================================================
    // 1. VICTORY STANCE: Standing Proud on Podium with Crown & Gold Trophy
    // =========================================================================
    if (action === 'victory') {
      // Golden Halo Sunburst
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
      ctx.lineWidth = 2;
      for (let a = 0; a < 8; a++) {
        const angle = tick * 0.025 + (a * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(22 + Math.cos(angle) * 24, 18 + Math.sin(angle) * 24);
        ctx.lineTo(22 + Math.cos(angle) * 38, 18 + Math.sin(angle) * 38);
        ctx.stroke();
      }
      ctx.restore();

      // Main Torso & Tapered Tail
      ctx.beginPath();
      ctx.roundRect(10, 12, 22, 24, [0, 8, 10, 4]); // Torso
      ctx.fill();

      // Head & Snout
      ctx.beginPath();
      ctx.roundRect(18, 0, 24, 16, [4, 6, 2, 0]);
      ctx.fill();

      // Open Mouth notch
      ctx.clearRect(36, 11, 7, 5);

      // Proud Tail (Upright curve)
      ctx.beginPath();
      ctx.moveTo(10, 22);
      ctx.quadraticCurveTo(2, 20, 0, 10);
      ctx.lineTo(4, 10);
      ctx.quadraticCurveTo(6, 22, 10, 28);
      ctx.closePath();
      ctx.fill();

      // Happy Eye
      ctx.fillStyle = dark ? '#0F172A' : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(28, 5, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Arms holding Trophy
      ctx.fillStyle = dinoColor;
      ctx.fillRect(28, 20, 10, 4);

      // Gold Trophy
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.roundRect(36, 12, 12, 13, [2, 2, 6, 6]); // cup
      ctx.fillRect(39, 25, 6, 4); // stem
      ctx.fillRect(36, 29, 12, 3); // base
      ctx.fill();

      // Trophy handles
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(33, 14, 18, 8);

      // Crown on Dino's head
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(22, -8);
      ctx.lineTo(26, -3);
      ctx.lineTo(30, -9);
      ctx.lineTo(34, -3);
      ctx.lineTo(38, -8);
      ctx.lineTo(38, 0);
      ctx.closePath();
      ctx.fill();

      // Crown jewels
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(29, -4, 2, 2);

      // Legs (Solid Champion Stance)
      ctx.fillStyle = dinoColor;
      ctx.fillRect(14, 36, 5, 12);
      ctx.fillRect(14, 46, 9, 2);
      ctx.fillRect(24, 36, 5, 12);
      ctx.fillRect(24, 46, 9, 2);

      // Champion Banner
      ctx.fillStyle = '#10B981';
      ctx.font = '700 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🏆 CHAMPION DINO!', 26, -15);

      ctx.restore();
      return;
    }

    // =========================================================================
    // 2. WOUNDED STANCE: Sitting Down, Bandages, Orbiting Stars
    // =========================================================================
    if (action === 'wounded') {
      // Slumped Low Torso
      ctx.beginPath();
      ctx.roundRect(8, 18, 24, 18, [0, 8, 8, 4]);
      ctx.fill();

      // Slouched Head
      ctx.beginPath();
      ctx.roundRect(18, 12, 22, 14, [4, 6, 2, 0]);
      ctx.fill();

      // Drooped Tail
      ctx.beginPath();
      ctx.moveTo(8, 28);
      ctx.quadraticCurveTo(2, 32, 0, 36);
      ctx.lineTo(0, 39);
      ctx.quadraticCurveTo(4, 36, 8, 33);
      ctx.closePath();
      ctx.fill();

      // Dizzy 'x' Eye
      ctx.strokeStyle = dark ? '#0F172A' : '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(25, 16);
      ctx.lineTo(29, 20);
      ctx.moveTo(29, 16);
      ctx.lineTo(25, 20);
      ctx.stroke();

      // Bandage Wrap on Forehead
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(20, 11, 16, 3.5);
      // Red Cross on Bandage
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(27, 10.5, 2, 4.5);
      ctx.fillRect(25.8, 11.8, 4.4, 2);

      // Slumped Legs
      ctx.fillStyle = dinoColor;
      ctx.fillRect(12, 36, 16, 6);
      ctx.fillRect(26, 38, 10, 4);

      // Orbiting Dizzy Stars above head
      for (let s = 0; s < 3; s++) {
        const starAngle = tick * 0.08 + (s * Math.PI * 2) / 3;
        const sx = 28 + Math.cos(starAngle) * 16;
        const sy = 4 + Math.sin(starAngle) * 6;
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Encouraging Text
      ctx.fillStyle = '#EF4444';
      ctx.font = '700 10.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('❤️ KEEP TRAINING!', 28, -5);

      ctx.restore();
      return;
    }

    // =========================================================================
    // 3. STUMBLING / CRASHING STANCE
    // =========================================================================
    if (isStumbling) {
      // Flash red/dark during impact
      ctx.fillStyle = tick % 4 < 2 ? '#EF4444' : dinoColor;

      // Recoiling Torso
      ctx.beginPath();
      ctx.roundRect(6, 12, 22, 24, [0, 8, 10, 4]);
      ctx.fill();

      // Recoiling Head (tilted back)
      ctx.beginPath();
      ctx.roundRect(14, 2, 24, 16, [4, 6, 2, 0]);
      ctx.fill();

      // Startled Open Mouth
      ctx.clearRect(32, 13, 8, 6);

      // Startled Eye
      ctx.fillStyle = dark ? '#0F172A' : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(24, 7, 3, 0, Math.PI * 2);
      ctx.fill();

      // Flailing Arm
      ctx.fillStyle = tick % 4 < 2 ? '#EF4444' : dinoColor;
      ctx.fillRect(22, 18, 7, 4);

      // Stumbling Legs
      ctx.fillRect(8, 36, 5, 8);
      ctx.fillRect(18, 34, 5, 10);

      ctx.restore();
      return;
    }

    // =========================================================================
    // 4. CLASSIC ICONIC T-REX RUNNING / JUMPING / IDLE SILHOUETTE
    // =========================================================================
    // Aerodynamic Torso
    ctx.beginPath();
    ctx.roundRect(12, 12, 22, 24, [0, 8, 10, 4]);
    ctx.fill();

    // Head with Classic Flat Top & Distinct Snout
    ctx.beginPath();
    ctx.roundRect(20, 0, 24, 16, [4, 6, 2, 0]);
    ctx.fill();

    // Classic Chrome Dino Mouth Notch
    ctx.clearRect(38, 11, 7, 5);

    // Tail: Elegant curve tapering to the left
    ctx.beginPath();
    const tailBob = isAirborne ? -4 : Math.sin(tick * 0.15) * 2;
    ctx.moveTo(12, 18);
    ctx.quadraticCurveTo(4, 20 + tailBob, 0, 24 + tailBob);
    ctx.lineTo(0, 27 + tailBob);
    ctx.quadraticCurveTo(6, 26 + tailBob, 12, 28);
    ctx.closePath();
    ctx.fill();

    // Defined Eye with Blinking Pupil
    if (!eyeBlinking) {
      ctx.fillStyle = dark ? '#0F172A' : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(30, 5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Closed Eye Slit
      ctx.fillStyle = dark ? '#0F172A' : '#FFFFFF';
      ctx.fillRect(28, 5, 4, 1.5);
    }

    // Classic Tiny T-Rex Arm with 2 Claws
    ctx.fillStyle = dinoColor;
    const armBob = isAirborne ? -2 : Math.sin(tick * 0.2) * 1.5;
    ctx.fillRect(30, 20 + armBob, 7, 3.5);
    ctx.fillRect(35, 23 + armBob, 3, 2.5); // claw notch

    // Legs & Feet
    if (isAirborne) {
      // Aerodynamic tucked legs during leap
      ctx.fillRect(16, 36, 5, 7);
      ctx.fillRect(16, 42, 8, 2.5);
      ctx.fillRect(24, 34, 5, 7);
      ctx.fillRect(24, 40, 8, 2.5);
    } else {
      // Natural leg running stride (alternates every 7 ticks)
      const legPhase = Math.floor(tick / 6) % 2;
      if (legPhase === 0) {
        // Left Leg Down
        ctx.fillRect(16, 36, 4.5, 12);
        ctx.fillRect(16, 46, 8, 2);
        // Right Leg Bent Backward
        ctx.fillRect(25, 36, 4.5, 7);
        ctx.fillRect(27, 41, 6, 2);
      } else {
        // Left Leg Bent Backward
        ctx.fillRect(16, 36, 4.5, 7);
        ctx.fillRect(14, 41, 6, 2);
        // Right Leg Down
        ctx.fillRect(25, 36, 4.5, 12);
        ctx.fillRect(25, 46, 8, 2);
      }
    }

    ctx.restore();
  };

  // ===========================================================================
  // CLASSIC SAGUARO CACTUS DRAWING ROUTINE (Smooth Curves & Caps)
  // ===========================================================================
  const drawClassicCactus = (ctx, x, groundY, qNum, result, isCurrent, dark, isTall) => {
    ctx.save();
    const cactusHeight = isTall ? 38 : 32;
    ctx.translate(x, groundY - cactusHeight);

    let cactusColor = dark ? '#10B981' : '#059669'; // Classic Lush Green
    if (result === true) {
      cactusColor = '#10B981'; // Jumped
    } else if (result === false) {
      cactusColor = '#EF4444'; // Crashed
    } else if (isCurrent) {
      cactusColor = '#F59E0B'; // Approaching
    }

    ctx.fillStyle = cactusColor;

    // Main Trunk (Smooth Rounded Cap)
    ctx.beginPath();
    ctx.roundRect(8, 0, 8, cactusHeight, [4, 4, 0, 0]);
    ctx.fill();

    // Left Arm (Smooth Round Branch)
    ctx.beginPath();
    ctx.roundRect(0, 10, 9, 6, [0, 0, 3, 3]); // horizontal
    ctx.roundRect(0, 4, 5, 10, [3, 3, 0, 0]);  // vertical tip
    ctx.fill();

    // Right Arm (Smooth Round Branch)
    ctx.beginPath();
    ctx.roundRect(15, 14, 9, 6, [0, 0, 3, 3]); // horizontal
    ctx.roundRect(19, 8, 5, 10, [3, 3, 0, 0]);  // vertical tip
    ctx.fill();

    // Subtle Internal Rib Texture
    ctx.fillStyle = dark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(11, 4, 2, cactusHeight - 8);

    // Milestone Badge Pill above Cactus
    const badgeY = -14;
    ctx.font = '700 10.5px monospace';
    ctx.textAlign = 'center';

    if (result === true) {
      // Cleared: Emerald Circle with Checkmark
      ctx.fillStyle = '#10B981';
      ctx.beginPath();
      ctx.arc(12, badgeY, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('✓', 12, badgeY + 3.5);
    } else if (result === false) {
      // Damaged: Crimson Circle with X
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(12, badgeY, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('✕', 12, badgeY + 3.5);
    } else if (isCurrent) {
      // Active: Amber Glowing Pill
      ctx.fillStyle = '#F59E0B';
      ctx.shadowColor = 'rgba(245, 158, 11, 0.5)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(12, badgeY, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#0F172A';
      ctx.fillText(`Q${qNum}`, 12, badgeY + 3.5);
    } else {
      // Upcoming: Neutral Clean Badge
      ctx.fillStyle = dark ? '#334155' : '#94A3B8';
      ctx.beginPath();
      ctx.arc(12, badgeY, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = dark ? '#CBD5E1' : '#FFFFFF';
      ctx.fillText(`Q${qNum}`, 12, badgeY + 3.5);
    }

    ctx.restore();
  };

  // ===========================================================================
  // FINISH LINE BANNER
  // ===========================================================================
  const drawClassicFinishLine = (ctx, x, groundY, dark) => {
    ctx.save();
    ctx.translate(x, groundY - 62);

    // Left and Right Poles
    ctx.fillStyle = dark ? '#94A3B8' : '#475569';
    ctx.fillRect(0, 0, 3.5, 62);
    ctx.fillRect(26, 0, 3.5, 62);

    // Chequered Flag Banner
    const cellW = 6.5;
    const cellH = 6;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#FFFFFF' : '#0F172A';
        ctx.fillRect(2 + c * cellW, 6 + r * cellH, cellW, cellH);
      }
    }

    // Top Golden Arch
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(0, 0, 30, 4);

    // Text Label
    ctx.fillStyle = '#F59E0B';
    ctx.font = '700 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FINISH', 15, -4);

    ctx.restore();
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        borderRadius: '16px',
        overflow: 'hidden',
        border: '1px solid var(--border)',
        boxShadow: 'var(--card-shadow)',
        background: 'var(--surface)',
      }}
    >
      {/* Top HUD Overlay */}
      <div
        style={{
          position: 'absolute',
          top: '12px',
          left: '16px',
          right: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pointerEvents: 'none',
          zIndex: 10,
        }}
      >
        {/* Left: Health Hearts */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            background: 'rgba(15, 23, 42, 0.7)',
            backdropFilter: 'blur(10px)',
            padding: '6px 12px',
            borderRadius: '20px',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            color: '#FFFFFF',
          }}
        >
          <span style={{ fontSize: '11px', fontWeight: 700, color: '#94A3B8', marginRight: '4px' }}>
            DINO HP:
          </span>
          {Array.from({ length: 5 }).map((_, i) => {
            const damagedCount = questionResults.filter((r) => r === false).length;
            const fullHeartsLeft = Math.max(0, 5 - Math.floor(damagedCount / 2));
            const isFilled = i < fullHeartsLeft;

            return (
              <Heart
                key={i}
                size={14}
                fill={isFilled ? '#EF4444' : 'transparent'}
                color={isFilled ? '#EF4444' : '#64748B'}
                style={{
                  transition: 'all 0.3s ease',
                  transform: !isFilled ? 'scale(0.85)' : 'scale(1)',
                }}
              />
            );
          })}
        </div>

        {/* Right: Score Counter & Audio Control */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', pointerEvents: 'auto' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(15, 23, 42, 0.7)',
              backdropFilter: 'blur(10px)',
              padding: '6px 14px',
              borderRadius: '20px',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#FFFFFF',
              fontFamily: 'monospace',
              fontSize: '13px',
              fontWeight: 700,
            }}
          >
            <Trophy size={14} color="#FBBF24" />
            <span>SCORE: {score}/{totalQuestions}</span>
          </div>

          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundOn ? 'Mute Sound' : 'Unmute Sound'}
            style={{
              background: 'rgba(15, 23, 42, 0.7)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: soundOn ? '#10B981' : '#94A3B8',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            title={soundOn ? 'Sound is ON (Click to mute)' : 'Sound is MUTED (Click to enable)'}
          >
            {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
        </div>
      </div>

      {/* 60FPS High-DPI Canvas */}
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '185px',
          display: 'block',
          cursor: 'default',
        }}
      />
    </div>
  );
};

export default DinoRunTrack;
